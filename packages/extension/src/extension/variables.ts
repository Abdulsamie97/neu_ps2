/**
 * @file variables.ts
 * @brief Zeigt Pseudo2-Deklarationen und beobachtete Laufzeitwerte in VS Code.
 * @author Abdul
 */

import * as vscode from 'vscode';
import * as path from 'node:path';
import { EmptyFileSystem, URI } from 'langium';
import {
    collectStructFieldNames,
    collectVariableDefinitions,
    analyzeWorkspace,
    createPseudo2Services,
    generateProgram,
    Pseudo2GeneratorContext,
    Pseudo2Workspace,
    type ObservedExecutionResult,
    type VariableDefinition,
    type VariableValue
} from 'pseudo2-language';
import { createObservedWorker } from './observed-worker.js';
import { loadProgram } from './load-program.js';

const services = createPseudo2Services(EmptyFileSystem);
const RUN_TIMEOUT_MS = 5_000;
let documentCounter = 0;

/** Nutzt fuer gespeicherte Dateien denselben Importpfad wie der Debugger. */
async function loadDocument(document: vscode.TextDocument) {
    if (document.uri.scheme === 'file') return loadProgram(services, document.uri.fsPath,
        async file => (await vscode.workspace.openTextDocument(vscode.Uri.file(file))).getText());
    const source = new Pseudo2Workspace(document.getText()).compile();
    return { ...await analyzeWorkspace(services, source, URI.parse(`memory:/vscode-run-${documentCounter++}.pseudo2`)), root: '' };
}
type ProgramLocation = Pick<Awaited<ReturnType<typeof loadDocument>>, 'source' | 'root'>;

/** Fuehrt das generierte Programm nur nach einer expliziten VS-Code-Aktion aus. */
function runInWorker(
    source: string,
    fieldNames: Record<string, string>,
    onVariable: (value: VariableValue) => void
): Promise<ObservedExecutionResult> {
    return new Promise(resolve => {
        const worker = createObservedWorker();
        const lastValues = new Map<string, VariableValue>();
        let settled = false;
        const finish = (result: ObservedExecutionResult) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            void worker.terminate();
            resolve(result);
        };
        const timer = setTimeout(() => finish({
            output: [],
            error: `Zeitlimit von ${RUN_TIMEOUT_MS / 1000} Sekunden \u00fcberschritten.`,
            variables: [...lastValues.values()]
        }), RUN_TIMEOUT_MS);
        worker.on('message', (message: ObservedExecutionResult & { type?: string; variable?: VariableValue }) => {
            if (message.type === 'variable' && message.variable) {
                lastValues.set(message.variable.id, message.variable);
                onVariable(message.variable);
            } else {
                finish({
                    output: Array.isArray(message.output) ? message.output.map(String) : [],
                    error: typeof message.error === 'string' ? message.error : undefined,
                    variables: Array.isArray(message.variables) ? message.variables : [...lastValues.values()]
                });
            }
        });
        worker.on('error', error => finish({
            output: [], error: `${error.name}: ${error.message}`, variables: [...lastValues.values()]
        }));
        worker.on('exit', code => {
            if (!settled) finish({
                output: [], error: `Ausf\u00fchrungsprozess beendet (Code ${code}).`, variables: [...lastValues.values()]
            });
        });
        worker.postMessage({ source, fieldNames });
    });
}

/** Ein Eintrag der Explorer-Ansicht, der zur Deklaration springen kann. */
class VariableItem extends vscode.TreeItem {
    constructor(definition: VariableDefinition, observed: VariableValue | undefined, document: vscode.TextDocument, program?: ProgramLocation) {
        super(definition.name, vscode.TreeItemCollapsibleState.None);
        const location = program?.source.location(definition.line);
        const line = location?.line ?? definition.line;
        const target = location && program?.root ? vscode.Uri.file(path.join(program.root, location.path)) : document.uri;
        const changed = observed && program?.source.label(observed.changedLine);
        this.description = `${observed?.value ?? 'Noch nicht ausgef\u00fchrt'}  (${definition.scope}, Z. ${line})`;
        this.tooltip = `${definition.name}: ${observed?.value ?? 'Noch nicht ausgef\u00fchrt'}\n`
            + `${definition.scope}, definiert ${location ? `${location.path}:${line}` : `Zeile ${line}`}`
            + (observed && observed.changedLine !== definition.line ? `, zuletzt gesetzt ${changed ?? `Zeile ${observed.changedLine}`}` : '')
            + (observed && !definition.global ? ' (letzter Wert)' : '');
        this.command = {
            command: 'pseudo2.revealVariable',
            title: 'Zur Deklaration springen',
            arguments: [target, line]
        };
    }
}

/** Haelt die Deklarationen und die zuletzt beobachteten Werte des aktiven Editors. */
class VariableProvider implements vscode.TreeDataProvider<vscode.TreeItem> {
    private readonly changed = new vscode.EventEmitter<vscode.TreeItem | undefined>();
    readonly onDidChangeTreeData = this.changed.event;
    private document: vscode.TextDocument | undefined;
    private definitions: VariableDefinition[] = [];
    private program: ProgramLocation | undefined;
    private readonly values = new Map<string, VariableValue>();
    private message = 'Pseudo2-Datei \u00f6ffnen';
    private revision = 0;
    private analysisTimer: ReturnType<typeof setTimeout> | undefined;
    private refreshTimer: ReturnType<typeof setTimeout> | undefined;

    getTreeItem(element: vscode.TreeItem): vscode.TreeItem { return element; }

    getChildren(element?: vscode.TreeItem): vscode.TreeItem[] {
        if (!this.document) return [new vscode.TreeItem(this.message)];
        if (element?.id === 'global' || element?.id === 'local') {
            const global = element.id === 'global';
            return this.definitions.filter(definition => definition.global === global)
                .map(definition => new VariableItem(definition, this.values.get(definition.id), this.document!, this.program));
        }
        if (element || this.definitions.length === 0) return [new vscode.TreeItem(this.message)];
        return ([true, false] as const).filter(global => this.definitions.some(definition => definition.global === global))
            .map(global => {
                const group = new vscode.TreeItem(global ? 'Global' : 'Lokal', vscode.TreeItemCollapsibleState.Expanded);
                group.id = global ? 'global' : 'local';
                return group;
            });
    }

    /** Verwirft alte Werte und liest Deklarationen des aktiven Pseudo2-Dokuments. */
    setDocument(document: vscode.TextDocument | undefined): void {
        this.document = document?.languageId === 'pseudo2' ? document : undefined;
        this.values.clear();
        this.definitions = [];
        this.program = undefined;
        this.message = this.document ? 'Deklarationen werden gelesen ...' : 'Pseudo2-Datei \u00f6ffnen';
        const revision = ++this.revision;
        if (this.analysisTimer) clearTimeout(this.analysisTimer);
        if (this.refreshTimer) clearTimeout(this.refreshTimer);
        this.changed.fire(undefined);
        if (!this.document) return;
        this.analysisTimer = setTimeout(async () => {
            if (revision !== this.revision || !this.document) return;
            try {
                const analysis = await loadDocument(this.document);
                if (revision !== this.revision) return;
                this.program = analysis;
                this.definitions = collectVariableDefinitions(analysis.document.parseResult.value);
                this.message = this.definitions.length ? '' : 'Keine Variablen';
            } catch {
                if (revision !== this.revision) return;
                this.message = 'Variablen k\u00f6nnen erst nach g\u00fcltiger Syntax angezeigt werden';
            }
            this.changed.fire(undefined);
        }, 350);
    }

    /** Setzt die Werte eines gestarteten Laufs; lokale Werte sind zuletzt beobachtet. */
    setExecution(document: vscode.TextDocument, definitions: VariableDefinition[], program: ProgramLocation): number {
        this.document = document;
        this.definitions = definitions;
        this.program = program;
        this.values.clear();
        if (this.analysisTimer) clearTimeout(this.analysisTimer);
        if (this.refreshTimer) clearTimeout(this.refreshTimer);
        const revision = ++this.revision;
        this.changed.fire(undefined);
        return revision;
    }

    updateValue(value: VariableValue, revision: number): void {
        if (revision !== this.revision) return;
        this.values.set(value.id, value);
        if (!this.refreshTimer) {
            this.refreshTimer = setTimeout(() => {
                this.refreshTimer = undefined;
                this.changed.fire(undefined);
            }, 50);
        }
    }

    isCurrent(revision: number): boolean { return revision === this.revision; }

    dispose(): void {
        if (this.analysisTimer) clearTimeout(this.analysisTimer);
        if (this.refreshTimer) clearTimeout(this.refreshTimer);
        this.changed.dispose();
    }
}

/** Registriert die Ansicht, Quellnavigation und den expliziten Ausfuehrungsbefehl. */
export function registerVariableInspector(context: vscode.ExtensionContext): void {
    const provider = new VariableProvider();
    const output = vscode.window.createOutputChannel('Pseudo2-Ausgabe');
    const view = vscode.window.createTreeView('pseudo2.variables', { treeDataProvider: provider });
    context.subscriptions.push(provider, output, view);
    context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(editor => provider.setDocument(editor?.document)));
    context.subscriptions.push(vscode.workspace.onDidChangeTextDocument(event => {
        if (event.document === vscode.window.activeTextEditor?.document) provider.setDocument(event.document);
    }));
    provider.setDocument(vscode.window.activeTextEditor?.document);

    context.subscriptions.push(vscode.commands.registerCommand('pseudo2.revealVariable', async (uri: vscode.Uri, line: number) => {
        const editor = await vscode.window.showTextDocument(uri);
        const position = new vscode.Position(Math.max(0, line - 1), 0);
        editor.selection = new vscode.Selection(position, position);
        editor.revealRange(new vscode.Range(position, position), vscode.TextEditorRevealType.InCenter);
    }));

    context.subscriptions.push(vscode.commands.registerCommand('pseudo2.inspectVariables', async () => {
        const document = vscode.window.activeTextEditor?.document;
        if (!document || document.languageId !== 'pseudo2') {
            void vscode.window.showWarningMessage('Bitte zuerst eine Pseudo2-Datei \u00f6ffnen.');
            return;
        }
        if (!vscode.workspace.isTrusted) {
            void vscode.window.showWarningMessage('Die Pseudo2-Ausf\u00fchrung ist nur in einem vertrauensw\u00fcrdigen Workspace m\u00f6glich.');
            return;
        }
        const source = document.getText();
        try {
            const analysis = await loadDocument(document);
            const errors = analysis.diagnostics.filter(diagnostic => diagnostic.severity === 1);
            if (errors.length) {
                output.clear();
                for (const error of errors) {
                    output.appendLine(`${error.path}:${error.range.start.line + 1}: ${error.message}`);
                }
                output.show(true);
                return;
            }
            const program = analysis.document.parseResult.value;
            const generatorContext = Pseudo2GeneratorContext.fromProgram(program, true);
            const definitions = collectVariableDefinitions(program, generatorContext);
            const fieldNames = collectStructFieldNames(program, generatorContext);
            const javascript = generateProgram(program, generatorContext);
            const revision = provider.setExecution(document, definitions, analysis);
            output.clear();
            output.appendLine('Programm wird ausgef\u00fchrt ...');
            const result = await runInWorker(javascript, fieldNames, variable => provider.updateValue(variable, revision));
            if (!provider.isCurrent(revision) || document.getText() !== source) return;
            for (const variable of result.variables) provider.updateValue(variable, revision);
            output.clear();
            output.append(result.output.join('') || '(keine Ausgabe)\n');
            if (result.error) output.appendLine(`\nLaufzeitfehler: ${result.error}`);
            output.show(true);
        } catch (error) {
            output.clear();
            output.appendLine(error instanceof Error ? `${error.name}: ${error.message}` : String(error));
            output.show(true);
        }
    }));
}
