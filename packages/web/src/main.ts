/* --------------------------------------------------------------------------------------------
 * Copyright (c) 2024 TypeFox and others.
 * Licensed under the MIT License. See LICENSE in the package root for license information.
 * ------------------------------------------------------------------------------------------ */

/**
 * @file main.ts
 * @brief Steuert Lebenszyklus, Generatoren, Programmausführung, VeriFast, Graphviz und Layout der Pseudo2-Workbench.
 */

import { EditorApp } from 'monaco-languageclient/editorApp';
import text from '../resources/default.input?raw';
import { installLineCommentShortcut } from './common/client/line-comments.js';
import { executeMonacoEdit } from './common/client/editor-menu-actions.js';
import { EMPTY_WORKSPACE_EDITOR_URI, registerWorkspaceFileSystem } from './common/client/workspace-filesystem.js';
import { disableElement } from './common/client/utils.js';
import { createLangiumGlobalConfig } from './config/dslConfig.js';
import workerUrl from './worker/dsl-server?worker&url';
import { MonacoVscodeApiWrapper } from 'monaco-languageclient/vscodeApiWrapper';
import { LanguageClientWrapper } from 'monaco-languageclient/lcwrapper';
import * as monaco from '@codingame/monaco-vscode-editor-api';
import { EmptyFileSystem, URI } from 'langium';

import {
    analyzeWorkspace,
    collectStructFieldNames,
    collectVariableDefinitions,
    createDebugBreakpointBinder,
    createPseudo2Services,
    getDiagnosticMessage,
    executeObservedJavaScript,
    generateCProgram,
    generateCProgramWithSourceMap,
    generateDirectCProgram, directCFileName,
    generateDirectCProgramWithSourceMap,
    generateGraphvizArtifacts,
    generateProgram,
    getSummaryFromProgram,
    PSEUDO2_VERSION,
    Pseudo2GeneratorContext,
    Pseudo2Workspace,
    startObservedDebug,
    type BrowserDebugSession,
    type CSourceMapEntry,
    type DebugFrame,
    type GeneratedArtifact,
    type PausedExecutionStep,
    type Program,
    type VariableDefinition,
    type VariableValue
} from 'pseudo2-language'; //TBC
import { mountWorkspaceView } from 'pseudo2-language/browser/workspace-view';
import { installCompactEditorHeader } from 'pseudo2-language/browser/editor-header';
import { getEditorTheme, onEditorThemeChange } from 'pseudo2-language/browser/editor-theme';
import { getEditorSettings, subscribeEditorSettings } from 'pseudo2-language/browser/editor-settings';
import { installPaneLayout, installSectionResizers } from 'pseudo2-language/browser/pane-layout';
import { createDebugValueElement } from 'pseudo2-language/browser/debug-value-view';
import { createDebugWatchPanel } from 'pseudo2-language/browser/debug-watch-panel';
import { createDebugBreakpointDialog } from 'pseudo2-language/browser/debug-breakpoint-dialog';
import { installDebugShortcuts } from 'pseudo2-language/browser/debug-shortcuts';
import {
    createBreakpointPanel, loadBreakpointDraft, saveBreakpointDraft, type BreakpointSettings, type EditorBreakpoint
} from 'pseudo2-language/browser/debug-breakpoints';
import { instance, type Viz } from '@viz-js/viz';
import {
    buildVeriFastExecutionTreeDot,
    decodeVeriFastExecutionForest,
    type VeriFastExecutionNode,
    type VeriFastExecutionTree
} from './verification/verifast-execution-tree.js';


/** @brief Aktive Editor-Anwendung; vor dem Start und nach dem Dispose ist sie nicht gesetzt. */
let editorApp: EditorApp | undefined;
/** @brief Aktiver Language-Client-Wrapper für die Kommunikation mit dem Pseudo2-Worker. */
let lcWrapper: LanguageClientWrapper | undefined;
/** @brief Liefert eindeutige In-Memory-URIs für unabhängig gebaute Ausführungsdokumente. */
let executionDocCounter = 0;
/** @brief Wiederverwendete, dateisystemunabhängige Langium-Dienste für Generierung und Ausführung. */
let executionServices: ReturnType<typeof createPseudo2Services> | undefined;
/** @brief Zuletzt erzeugter C-Code mit abstrakten Runtime-Verträgen für VeriFast. */
let lastGeneratedCCode = '';
/** @brief Zuletzt erzeugter C-Code mit konkreter Runtime zur nativen Ausführung. */
let lastGeneratedCExecutableCode = '';
/** @brief Zeilenabbildung des zuletzt erzeugten VeriFast-C-Codes auf den Pseudo2-Editor. */
let lastGeneratedCSourceMap: CSourceMapEntry[] = [];
/** @brief Editorstand, aus dem der zuletzt gespeicherte C-Code generiert wurde. */
let lastGeneratedCSourceText = '';
/** Datei, fuer die der C-Cache erzeugt wurde; Ergebnisnavigation kann den Reiter wechseln. */
let lastGeneratedCFile = '';
let lastGeneratedCVerificationFile = '';
let lastGeneratedCExecutableFile = '';
/** @brief Ausgewaehlte C-Ausgabeform; beide Varianten koennen mit VeriFast geprueft werden. */
let cGeneratorMode: 'verifast' | 'direct' = 'verifast';
/** @brief Aktuell verfügbare AST-, Abhängigkeits- und Kontrollflussgraphen. */
let graphArtifacts: GeneratedArtifact[] = [];
/** @brief Zwischengespeicherte asynchrone Initialisierung der Viz.js-Instanz. */
let vizPromise: Promise<Viz> | undefined;
/** @brief Aus der letzten VeriFast-Antwort dekodierte, einzeln auswählbare Ausführungsbäume. */
let lastVeriFastExecutionTrees: VeriFastExecutionTree[] = [];
/** @brief Letztes VeriFast-Ergebnis für Diagnosesprünge aus fehlgeschlagenen Baumknoten. */
let lastVeriFastResult: VeriFastApiResult | undefined;
/** @brief Gemeinsamer Dispose-Handler der zusätzlich installierten Monaco-Dekorationen. */
let keywordDecorationDisposable: monaco.IDisposable | undefined;
let editorThemeDispose: (() => void) | undefined;
/** Aktualisiert die Variablenliste bei Quelltextaenderungen. */
let variableChangeDisposable: monaco.IDisposable | undefined;
/** @brief Monaco-Handler fuer Haltepunkte und die aktuelle Debug-Zeile. */
let debugEditorDisposable: monaco.IDisposable | undefined;
/** @brief Von Monaco verwaltete Haltepunkte, deren Zeilen bei Edits mitwandern. */
const breakpointDecorations = new Map<string, BreakpointSettings>();
let renderBreakpointList: ReturnType<typeof createBreakpointPanel> | undefined;
let bindBreakpoint: ReturnType<typeof createDebugBreakpointBinder> | undefined;
let editBreakpoint: ReturnType<typeof createDebugBreakpointDialog> | undefined;
/** @brief Dekoration der aktuell angehaltenen Pseudo2-Zeile. */
let activeDebugLineDecorationIds: string[] = [];
/** @brief Aktueller Worker-Debug-Lauf und dessen angehaltener Zustand. */
let debugSession: BrowserDebugSession | undefined;
/** Urspruengliches Startprogramm fuer Neustarts nach einem Sprung in eine Bibliothek. */
let debugEntryFile = '';
let debugPaused: PausedExecutionStep | undefined;
let debugPauseRequested = false;
let debugPreparing = false;
const expandedDebugValues = new Set<string>();
let debugWatches: ReturnType<typeof createDebugWatchPanel> | undefined;
/** @brief Invalidiert Ergebnisse bereits ersetzter oder abgebrochener Debug-Läufe. */
let debugEpoch = 0;
/** Verwirft veraltete Analyse- und Ausfuehrungsergebnisse. */
let variableRevision = 0;
/** Noch nicht gestartete Analyse der Variablendeklarationen. */
let variableAnalysisTimer: ReturnType<typeof setTimeout> | undefined;
/** @brief Local-Storage-Schlüssel für das Größenverhältnis des Ergebnisbereichs. */
const RESULT_PANE_RATIO_KEY = 'pseudo2.resultPaneRatio';
/** @brief Standardbreite des rechten Ergebnisbereichs in Pixeln. */
const DEFAULT_RESULT_PANE_WIDTH = 430;
/** @brief Kleinste erlaubte Breite sowohl des Editors als auch des Ergebnisbereichs. */
const MIN_WORKSPACE_PANE_WIDTH = 320;
/** Gemeinsames Projekt fuer Startseite und Workbench, mit getrennten lokalen Entwuerfen. */
let webWorkspace: Pseudo2Workspace;
let programSource: ReturnType<Pseudo2Workspace['compile']>;
const projectModels = new Map<string, monaco.editor.ITextModel>();
const projectViews = new Map<string, monaco.editor.ICodeEditorViewState | null>();
const projectBreakpoints = new Map<string, EditorBreakpoint[]>();
let workspaceDispose: (() => void) | undefined;
/** Globale VS-Code-Dienste ueberdauern Stop/Start; ihre virtuellen Dateien bleiben verfuegbar. */
let workspaceFileSystemDispose: (() => void) | undefined;
let switchingProjectFile = false;
/** Ergebnisnavigation darf die zugehoerigen Laufzeitwerte nicht zuruecksetzen. */
let navigatingProgramSource = false;
/** Der zuletzt geladene Monaco-Inhalt darf ohne offenen Reiter nicht gestartet werden. */
let editorTabOpen = true;

/** @brief Typisiert die optional verfügbare File-System-Access-API des Browsers. */
type SaveFilePicker = (options: {
    /** @brief Dateiname, den der Speicherdialog anfänglich vorschlägt. */
    suggestedName?: string;
    /** @brief Im Dialog angebotene Dateitypen und deren akzeptierte Erweiterungen. */
    types?: Array<{
        /** @brief Lesbare Beschreibung des angebotenen Dateityps. */
        description: string;
        /** @brief Ordnet MIME-Typen den erlaubten Dateiendungen zu. */
        accept: Record<string, string[]>;
    }>;
}) => Promise<{
    /** @brief Tatsächlich ausgewählter Dateiname. */
    name: string;
    /** @brief Öffnet einen schreibbaren Stream für die ausgewählte Datei. */
    createWritable: () => Promise<{
        /** @brief Schreibt Binär- oder Textdaten in den geöffneten Dateistream. */
        write: (data: BlobPart) => Promise<void>;
        /** @brief Schließt den Stream und bestätigt damit den Schreibvorgang. */
        close: () => Promise<void>;
    }>;
}>;

/** @brief Beschreibt die JSON-Antwort des lokalen `/api/verifast`-Endpunkts. */
type VeriFastApiResult = {
    /** @brief Gibt an, ob Runtime-Kerne und Programm erfolgreich verifiziert wurden. */
    ok: boolean;
    /** @brief Enthält den VeriFast-Exitcode oder einen synthetischen Server-Exitcode. */
    exitCode: number;
    /** @brief Enthält die unveränderte VeriFast-Standardausgabe. */
    stdout: string;
    /** @brief Enthält die VeriFast-Fehlerausgabe oder Serverfehlermeldungen. */
    stderr: string;
    /** @brief Enthält strukturierte C-Diagnosen mit optionaler Pseudo2-Zuordnung. */
    errors?: Array<{
        /** @brief Von VeriFast gemeldete C-Datei. */
        file: string;
        /** @brief Einsbasierte Zeile in der generierten C-Datei. */
        line: number;
        /** @brief Erste betroffene C-Spalte. */
        colFrom: number;
        /** @brief Letzte betroffene C-Spalte. */
        colTo: number;
        /** @brief Unterscheidet Fehler von ergänzenden Hinweisen. */
        kind: 'error' | 'note';
        /** @brief Lesbarer Diagnoseinhalt. */
        message: string;
        /** @brief Ursprüngliche Pseudo2-Datei nach erfolgreichem Source-Mapping. */
        sourceFile?: string;
        /** @brief Einsbasierte Pseudo2-Zeile nach erfolgreichem Source-Mapping. */
        sourceLine?: number;
    }>;
    /** @brief Ergebnisse der vor dem Programm geprüften konkreten Runtime-Kerne. */
    runtimeChecks?: Array<{
        /** @brief Dateiname der geprüften Runtime-Komponente. */
        component: string;
        /** @brief Erfolg dieser einzelnen Runtime-Verifikation. */
        ok: boolean;
        /** @brief Exitcode der Runtime-Verifikation. */
        exitCode: number;
    }>;
    /** @brief Optionaler serverseitig verwendeter temporärer C-Dateiname. */
    file?: string;
    /** @brief Optionaler vollständiger VeriFast-Befehlsaufruf. */
    command?: string;
    /** @brief Optionaler serverseitig verwendeter VeriFast-Pfad. */
    verifastExe?: string;
    /** @brief Kompakte echte Baumstruktur aus VeriFasts JSON-Protokoll. */
    executionForest?: {
        /** @brief Von den Baumknoten referenzierte deduplizierte Schritttexte. */
        messages: string[];
        /** @brief VeriFast-Kodierung von Wurzeln, Verzweigungen und Endzuständen. */
        forest: string;
    };
    /** @brief Bereits serverseitig auf Pseudo2-Zeilen reduzierte Bäume ohne Runtime-Wrapper. */
    verificationTrees?: VeriFastExecutionTree[];
};

/** @brief Beschreibt die JSON-Antwort des lokalen `/api/run-c`-Endpunkts. */
type CExecutionApiResult = {
    /** @brief Gibt an, ob Compiler und Programm erfolgreich endeten. */
    ok: boolean;
    /** @brief Kennzeichnet Compilererkennung, Kompilierung oder Programmlauf als Ergebnisphase. */
    stage: 'compiler' | 'compile' | 'run';
    /** @brief Lesbarer Name des tatsächlich eingesetzten Compilers. */
    compiler?: string;
    /** @brief Exitcode der fehlgeschlagenen oder zuletzt ausgeführten Phase. */
    exitCode: number;
    /** @brief Standardausgabe des C-Programms. */
    stdout: string;
    /** @brief Fehlerausgabe des Compilers oder C-Programms. */
    stderr: string;
    /** @brief Optionale Standardausgabe der Kompilierungsphase. */
    compileStdout?: string;
    /** @brief Optionale Fehlerausgabe der Kompilierungsphase. */
    compileStderr?: string;
    /** @brief Gibt an, ob Kompilierung oder Ausführung wegen Zeitüberschreitung beendet wurde. */
    timedOut?: boolean;
    /** @brief Optionaler Fehlertext des HTTP-Endpunkts vor dem eigentlichen Prozessstart. */
    error?: string;
};

/**
 * @brief Initialisiert Monaco, VS-Code-Dienste, Language Client und den Pseudo2-Editor.
 *
 * Erstellt den Language-Server-Worker samt direkten Browsertransporten, baut daraus
 * die gemeinsame Anwendungskonfiguration und startet die Komponenten in notwendiger
 * Reihenfolge: VS-Code-API, Language Client und EditorApp. Nach dem Editorstart wird
 * das zusätzliche Pseudo2-Highlighting installiert. Fehler stellen den Buttonzustand
 * wieder her und erscheinen im JavaScript-Ausgabefeld.
 */
const startEditor = async () => {
    disableElement('button-start', true);
    disableElement('button-dispose', false);

    try {
        const draft = loadBreakpointDraft(breakpointDraftKey(), () => getExecutionServices().Pseudo2.parser.LangiumParser);
        webWorkspace ??= new Pseudo2Workspace(draft?.source ?? text, `pseudo2.workspace.web.${window.location.pathname}.v1`);
        workspaceFileSystemDispose ??= registerWorkspaceFileSystem(webWorkspace);
        programSource = webWorkspace.compile();
        const htmlContainer = document.getElementById('monaco-editor-root')!;
        // the configuration does not contain any text content
        const appConfig = createLangiumGlobalConfig({
            languageServerId: 'first',
            codeContent: {
                text: webWorkspace.source,
                uri: (webWorkspace.activeFile ? monaco.Uri.from({ scheme: 'file', path: `/workspace/${webWorkspace.activeFile}` }) : EMPTY_WORKSPACE_EDITOR_URI).toString(),
                enforceLanguageId: 'pseudo2'
            },
            workerUrl: new URL(workerUrl, window.location.href),
            htmlContainer
        });

        // appConfig.languageClientConfig.enforceDispose = disposeLcState;

        editorApp = new EditorApp(appConfig.editorAppConfig);

        // perform global monaco-vscode-api init
        const apiWrapper = new MonacoVscodeApiWrapper(appConfig.vscodeApiConfig);
        await apiWrapper.start();

        // init language client
        lcWrapper = new LanguageClientWrapper(appConfig.languageClientConfig);
        await lcWrapper.start();

        // run editorApp
        await editorApp.start(htmlContainer);
        const applyTheme = () => monaco.editor.setTheme(getEditorTheme() === 'dark' ? 'Dark Modern' : 'Light Modern');
        editorThemeDispose?.();
        editorThemeDispose = onEditorThemeChange(applyTheme);
        applyTheme();
        const editor = editorApp.getEditor();
        if (editor) installLineCommentShortcut(editor);
        installPseudo2KeywordDecorations(editor);
        const modelSource = editor?.getModel()?.getValue().replace(/\r\n/g, '\n');
        for (const [path, source] of Object.entries(webWorkspace.files)) {
            const saved = loadBreakpointDraft(`${breakpointDraftKey()}:${path}`, () => getExecutionServices().Pseudo2.parser.LangiumParser);
            if (saved && saved.source === source && !projectBreakpoints.has(path)) projectBreakpoints.set(path, saved.breakpoints);
        }
        const restored = webWorkspace.activeFile ? projectBreakpoints.get(webWorkspace.activeFile)
            ?? (draft && modelSource === draft.source.replace(/\r\n/g, '\n') ? draft.breakpoints : []) : [];
        if (webWorkspace.activeFile) saveBreakpointDraft(`${breakpointDraftKey()}:${webWorkspace.activeFile}`, webWorkspace.source, restored);
        debugEditorDisposable = installDebugEditor(editor, restored);
        if (editor) workspaceDispose = installWorkspaceEditor(editor);
        variableChangeDisposable = editor?.onDidChangeModelContent(() => {
            if (switchingProjectFile) return;
            webWorkspace.update(editor?.getValue() ?? '');
            const wasDebugging = debugPreparing || !!debugSession;
            cancelDebugSession();
            if (editor && breakpointDecorations.size) syncBreakpoints(editor);
            if (wasDebugging) setTextContent('#debug-status', 'Quelltext geändert. Debug-Lauf beendet.');
            scheduleVariableDefinitions();
        });
        scheduleVariableDefinitions();
        updateDebugControls();
    } catch (error) {
        disableElement('button-start', false);
        disableElement('button-dispose', true);
        setTextContent('#exespan', `Editor start failed:\n${formatError(error)}`);
        updateDebugControls();
        console.error(error);
    }


};



/**
 * @brief Beendet Language Client, Syntaxdekorationen und Editor-Anwendung geordnet.
 *
 * Setzt zuerst die Bedienelemente auf den nicht gestarteten Zustand, entfernt alle
 * zusätzlich verwalteten Monaco-Dekorationen und gibt anschließend die EditorApp
 * asynchron frei. Der abschließende Komponentenstatus wird zur Diagnose protokolliert.
 */
const disposeEditor = async () => {
    cancelDebugSession();
    editorThemeDispose?.(); editorThemeDispose = undefined;
    disableElement('button-start', true);
    disableElement('button-dispose', true);

    await lcWrapper?.dispose();
    lcWrapper = undefined;
    keywordDecorationDisposable?.dispose();
    keywordDecorationDisposable = undefined;
    if (webWorkspace.activeFile) projectBreakpoints.set(webWorkspace.activeFile, getBreakpointRows());
    debugEditorDisposable?.dispose();
    debugEditorDisposable = undefined;
    variableChangeDisposable?.dispose();
    variableChangeDisposable = undefined;
    workspaceDispose?.();
    workspaceDispose = undefined;
    variableRevision++;
    if (variableAnalysisTimer) clearTimeout(variableAnalysisTimer);
    setTextContent('#variable-list', 'Editor gestoppt.');
    setTextContent('#debug-status', 'Editor gestoppt.');

    editorApp?.reportStatus();
    await editorApp?.dispose();
    console.log(editorApp?.reportStatus().join('\n'));
    editorApp = undefined;
    disableElement('button-start', false);
    updateDebugControls();

};

/**
 * @brief Berechnet eine strukturelle Zusammenfassung des aktuellen Pseudo2-Programms.
 *
 * Wechselt in die JavaScript-Ansicht und schreibt die vom Sprachpaket asynchron
 * erzeugte Zusammenfassung in den dafür vorgesehenen Detailbereich.
 */
const updateSummary = async () => {
    await showResultView('javascript');
    //TODO: make it nicer
    const sumelem = document.querySelector("#summaryspan");
    if (sumelem != null) {
        const { program, errors } = await parsePseudo2();
        sumelem.textContent = program ? getSummaryFromProgram(program) : errors.join('\n');
    }
};

/**
 * @brief Spiegelt den unveränderten Inhalt des Monaco-Modells in der Quelltextausgabe.
 *
 * Die Funktion dient der expliziten Source-Echo-Ansicht und verändert weder das
 * Editor-Modell noch das Pseudo2-Programm.
 */
const updateCode = async () => {
    await showResultView('javascript');
    //TODO: make it nicer
    const codeelem = document.querySelector("#codespan");
    if (codeelem != null) {
        // const currentCode = (editorApp?.getEditor()?.getModel()?.getValue() ?? "Default code");
        const currentCode = getCurrentCode();
        codeelem.textContent = currentCode;
    }
};

/**
 * @brief Speichert den aktuellen Pseudo2-Editorinhalt über die bestmögliche Browser-API.
 *
 * Bei verfügbarer File-System-Access-API wird ein Speicherdialog mit `.pseudo2`-
 * Filter geöffnet und der Stream korrekt geschlossen. Andernfalls erzeugt die
 * Funktion einen klassischen Blob-Download. Abbruch und Fehler werden getrennt
 * im Statusfeld angezeigt; ohne gestarteten Editor findet kein Speicherversuch statt.
 */
const saveCurrentCode = async () => {
    if (!editorTabOpen || !editorApp?.getEditor()) {
        setSaveStatus('Start the editor before saving.');
        return;
    }

    const currentCode = webWorkspace.source;
    const suggestedName = getSuggestedFileName();

    try {
        const saveFilePicker = (window as Window & {
            /** @brief Optional vom Browser bereitgestellte File-System-Access-Speicherfunktion. */
            showSaveFilePicker?: SaveFilePicker
        }).showSaveFilePicker;
        if (saveFilePicker) {
            const fileHandle = await saveFilePicker({
                suggestedName,
                types: [
                    {
                        description: 'Pseudo2 file',
                        accept: {
                            'text/plain': ['.pseudo2']
                        }
                    }
                ]
            });
            const writable = await fileHandle.createWritable();
            await writable.write(currentCode);
            await writable.close();
            setSaveStatus(`Saved: ${fileHandle.name}`);
            return;
        }

        downloadCode(currentCode, suggestedName);
        setSaveStatus(`Downloaded: ${suggestedName}`);
    } catch (error) {
        if (isAbortError(error)) {
            setSaveStatus('Save canceled.');
            return;
        }
        setSaveStatus(`Save failed: ${formatError(error)}`);
    }
};

/**
 * @brief Generiert JavaScript aus dem Editorinhalt und führt es im Browser aus.
 *
 * Leere oder noch nicht gestartete Editoren werden früh abgewiesen. Der Pseudo2-
 * Quelltext wird in einem temporären Langium-Dokument vollständig validiert. Nur
 * ein fehlerfreier AST gelangt zum JavaScript-Generator. Generierter Code und
 * abgefangene Konsolenausgabe werden getrennt dargestellt; Laufzeitfehler bleiben
 * zusammen mit bereits erzeugter Ausgabe sichtbar.
 */
const updateExecution = async () => {
    cancelDebugSession();
    const revision = ++variableRevision;
    if (variableAnalysisTimer) clearTimeout(variableAnalysisTimer);
    setTextContent('#debug-status', 'Kein Debug-Lauf.');
    await showResultView('javascript');
    setTextContent('#exespan', 'Running...');
    setTextContent('#generatedspan', '');

    if (!editorApp?.getEditor()) {
        setTextContent('#exespan', 'Editor is not started yet.');
        return;
    }

    const currentCode = getCurrentCode();
    if (currentCode.trim().length === 0) {
        setTextContent('#exespan', 'No Pseudo2 code to execute.');
        return;
    }

    try {
        const { program, errors } = await parsePseudo2();
        if (revision !== variableRevision || currentCode !== getCurrentCode()) return;
        if (errors.length > 0 || !program) {
            setTextContent('#exespan', `Validation failed:\n${errors.join('\n')}`);
            return;
        }

        const generatedCode = generateProgram(program);
        setTextContent('#generatedspan', generatedCode);
        const context = Pseudo2GeneratorContext.fromProgram(program, true);
        const definitions = collectVariableDefinitions(program, context);
        const fieldNames = collectStructFieldNames(program, context);
        const values = new Map<string, VariableValue>();
        renderVariables(definitions, values, 'Programm wird ausgeführt ...');
        let running = true;
        let refreshPending = false;
        const result = await executeObservedJavaScript(generateProgram(program, context), fieldNames, variable => {
            if (revision !== variableRevision || currentCode !== getCurrentCode()) return;
            values.set(variable.id, variable);
            if (!refreshPending) {
                refreshPending = true;
                requestAnimationFrame(() => {
                    refreshPending = false;
                    if (running && revision === variableRevision) {
                        renderVariables(definitions, values, 'Programm wird ausgeführt ...');
                    }
                });
            }
        });
        running = false;
        if (revision !== variableRevision || currentCode !== getCurrentCode()) return;
        for (const variable of result.variables) values.set(variable.id, variable);
        renderVariables(definitions, values, result.error ? 'Nicht erreicht.' : 'Nicht ausgeführt.');
        const output = result.output.length > 0 ? result.output.join('') : '(no output)';
        const runtimeError = result.error
            ? `${output.endsWith('\n') ? '' : '\n'}Runtime error:\n${result.error}`
            : '';
        setTextContent('#exespan', `${output}${runtimeError}`);
    } catch (error) {
        setTextContent('#exespan', `Execution failed:\n${formatError(error)}`);
    }
};

/** @brief Beendet einen Debug-Lauf und invalidiert seine noch ausstehenden Worker-Antworten. */
function cancelDebugSession(): void {
    debugEpoch++;
    expandedDebugValues.clear();
    const session = debugSession;
    debugSession = undefined;
    bindBreakpoint = undefined;
    debugPaused = undefined;
    debugPauseRequested = false;
    debugPreparing = false;
    debugWatches?.setContext();
    session?.stop();
    if (session) setTextContent('#variable-list', 'Debug-Lauf beendet.');
    setDebugLine(undefined);
    updateDebugControls();
}

/** @brief Aktiviert Debug-Buttons passend zum Worker- und Aufrufstapelzustand. */
function updateDebugControls(): void {
    const setDisabled = (selector: string, disabled: boolean) => {
        const button = document.querySelector<HTMLButtonElement>(selector);
        if (button) button.disabled = disabled;
    };
    const editorReady = editorTabOpen && !!editorApp?.getEditor();
    const canStep = !!debugPaused && debugPaused.reason !== 'error';
    setDisabled('#button-debug', !editorReady);
    setDisabled('#debug-condition', !editorReady);
    setDisabled('#debug-start', !editorReady || debugPreparing || !!debugSession);
    setDisabled('#debug-restart', !editorReady || !debugSession);
    setDisabled('#debug-pause', !debugSession || !!debugPaused || debugPauseRequested);
    setDisabled('#debug-continue', !canStep);
    setDisabled('#debug-step', !canStep);
    setDisabled('#debug-over', !canStep);
    setDisabled('#debug-out', !canStep || (debugPaused?.frames.length ?? 0) <= 1);
    setDisabled('#debug-stop', !debugPreparing && !debugSession);
}

/** @brief Oeffnet den Debugger in der JavaScript-Ansicht, ohne einen Lauf zu starten. */
const openDebugPanel = (focusStart = true) => {
    void showResultView('javascript');
    const panel = document.querySelector<HTMLDetailsElement>('#debug-panel');
    if (!panel) return;
    panel.open = true;
    if (focusStart) {
        (panel.querySelector<HTMLButtonElement>('#debug-start:not(:disabled)') ?? panel.querySelector('summary'))?.focus();
    }
};

/**
 * @brief Generiert asynchrones, beobachtbares JavaScript und startet es in einem Worker.
 *
 * Der Lauf pausiert vor der ersten Anweisung. Jede Pause zeigt die Quellzeile,
 * bisherige Ausgabe sowie globale und aufruflokale Variablen. Nur Antworten des
 * unveraenderten Quelltexts und der aktuellen Sitzung duerfen die UI aktualisieren.
 */
const startDebugExecution = async () => {
    cancelDebugSession();
    debugEntryFile = webWorkspace.activeFile;
    const epoch = debugEpoch;
    debugPreparing = true;
    updateDebugControls();
    setTextContent('#debug-status', 'Debug-Lauf wird vorbereitet ...');
    setTextContent('#exespan', '');

    const source = getCurrentCode();
    if (!editorApp?.getEditor() || source.trim().length === 0) {
        setTextContent('#debug-status', 'Kein Pseudo2-Quelltext zum Debuggen.');
        debugPreparing = false;
        updateDebugControls();
        return;
    }

    try {
        const { program, errors } = await parsePseudo2();
        if (epoch !== debugEpoch || source !== getCurrentCode()) return;
        if (errors.length > 0 || !program) {
            setTextContent('#debug-status', 'Validierung fehlgeschlagen.');
            setTextContent('#exespan', `Validation failed:\n${errors.join('\n')}`);
            return;
        }

        const context = Pseudo2GeneratorContext.fromProgram(program, true, false, true);
        bindBreakpoint = createDebugBreakpointBinder(program, context, getExecutionServices().Pseudo2.references.ScopeProvider);
        const executable = generateProgram(program, context);
        const definitions = collectVariableDefinitions(program, context);
        const fieldNames = collectStructFieldNames(program, context);
        const revision = ++variableRevision;
        if (variableAnalysisTimer) clearTimeout(variableAnalysisTimer);
        renderVariables(definitions, new Map(), 'Noch nicht erreicht.');
        const output: string[] = [];
        const session = startObservedDebug(
            executable,
            fieldNames,
            getDebugBreakpoints(),
            step => {
                if (epoch !== debugEpoch || session !== debugSession || revision !== variableRevision) return;
                debugPaused = step;
                debugPauseRequested = false;
                setDebugLine(step.line, step.reason === 'error');
                renderDebugVariables(step);
                const reason = step.reason === 'breakpoint'
                    ? step.conditionError ? 'Bedingungsfehler' : step.conditionalBreakpoint ? 'Bedingter Haltepunkt' : 'Haltepunkt'
                    : step.reason === 'error' ? 'Laufzeitfehler'
                    : step.reason === 'entry' ? 'Start'
                    : step.reason === 'pause' ? 'Pause'
                    : step.reason === 'over' ? 'Darüber'
                    : step.reason === 'out' ? 'Heraus' : 'Hinein';
                setTextContent('#debug-status', `${programSource.label(step.line)} (${reason})${step.conditionError ? `: ${step.conditionError}` : ''}`);
                const programOutput = output.join('') || '(no output)';
                setTextContent('#exespan', step.runtimeError ? `${programOutput}\n\n${step.runtimeError}` : programOutput);
                updateDebugControls();
            },
            () => {},
            text => {
                if (epoch !== debugEpoch || session !== debugSession) return;
                output.push(text);
                setTextContent('#exespan', output.join(''));
            }
        );
        debugSession = session;
        debugWatches?.setContext(session);
        debugPreparing = false;
        setTextContent('#debug-status', 'Programm läuft ...');
        updateDebugControls();

        const execution = await session.completion;
        if (epoch !== debugEpoch || session !== debugSession || revision !== variableRevision) return;
        const failed = debugPaused?.reason === 'error';
        debugSession = undefined;
        bindBreakpoint = undefined;
        debugPaused = undefined;
        debugPauseRequested = false;
        debugWatches?.setContext();
        setDebugLine(undefined);
        const stopped = !failed && execution.error === 'Ausführung gestoppt.';
        setTextContent('#debug-status', stopped ? 'Debug-Lauf gestoppt.'
            : execution.error ? 'Laufzeitfehler.' : 'Debug-Lauf abgeschlossen.');
        const finalOutput = execution.output.join('') || '(no output)';
        setTextContent('#exespan', stopped ? finalOutput
            : execution.error ? `${finalOutput}\nRuntime error:\n${execution.error}` : finalOutput);
        renderVariables(definitions, new Map(execution.variables.map(value => [value.id, value])),
            execution.error ? 'Nicht erreicht.' : 'Nicht ausgeführt.');
    } catch (error) {
        if (epoch === debugEpoch) {
            setTextContent('#debug-status', 'Debug-Lauf fehlgeschlagen.');
            setTextContent('#exespan', `Execution failed:\n${formatError(error)}`);
        }
    } finally {
        if (epoch === debugEpoch) {
            debugPreparing = false;
            updateDebugControls();
        }
    }
};

/** @brief Setzt einen pausierten Lauf mit der gewaehlten Schrittstrategie fort. */
function resumeDebug(mode: 'continue' | 'step' | 'over' | 'out'): void {
    if (!debugSession || !debugPaused || debugPaused.reason === 'error') return;
    debugPaused = undefined;
    debugWatches?.setContext(debugSession);
    setDebugLine(undefined);
    setTextContent('#variable-list', 'Programm läuft ...');
    setTextContent('#debug-status', 'Programm läuft ...');
    updateDebugControls();
    debugSession.resume(mode);
}

/**
 * @brief Erzeugt C-Code aus dem aktuellen Editorinhalt und startet danach VeriFast.
 *
 * Die C-/VeriFast-Ansicht wird zuerst aktiviert. Eine Verifikation erfolgt nur,
 * wenn Parsing, Validierung und die aktuell ausgewaehlte C-Generierung erfolgreich waren.
 */
const updateCGeneration = async () => {
    await showResultView('c');
    const generated = await generateCCodeFromEditor();
    if (generated) {
        await verifyLastGeneratedCCode();
    }
};

/** Schaltet C-Ausgabe und den nur im Runtime-Modus benoetigten Implementierungsbereich um. */
const changeCGeneratorMode = async () => {
    cGeneratorMode = document.querySelector<HTMLSelectElement>('#c-mode-select')?.value === 'direct'
        ? 'direct' : 'verifast';
    const direct = cGeneratorMode === 'direct';
    const runtimeSection = document.getElementById('c-runtime-section');
    if (runtimeSection) runtimeSection.hidden = direct;
    const generateButton = document.querySelector<HTMLButtonElement>('#button-generate-c');
    if (generateButton) generateButton.textContent = 'Generate & Verify C';
    setTextContent('#c-source-title', direct ? 'Generated Direct C' : 'Generated C for VeriFast');
    lastGeneratedCCode = '';
    lastGeneratedCExecutableCode = '';
    lastGeneratedCSourceMap = [];
    lastGeneratedCSourceText = '';
    setTextContent('#c-outputspan', '');
    await updateCGeneration();
};

/**
 * @brief Aktiviert genau eine der Ergebnisansichten JavaScript, C/VeriFast oder Graphen.
 *
 * Aktualisiert sowohl die `hidden`-Zustände der Panels als auch CSS- und ARIA-
 * Zustände ihrer Tabs. Beim ersten Öffnen der Graphansicht werden die Graphviz-
 * Artefakte automatisch erzeugt.
 *
 * @param view Kennung der anzuzeigenden Ergebnisansicht.
 */
const showResultView = async (view: 'javascript' | 'c' | 'graphs') => {
    document.querySelector<HTMLButtonElement>('[data-pane-restore="result"]:not([hidden])')?.click();
    const javascriptView = document.querySelector<HTMLElement>('#javascript-view');
    const cView = document.querySelector<HTMLElement>('#c-view');
    const graphView = document.querySelector<HTMLElement>('#graph-view');
    const javascriptButton = document.querySelector<HTMLButtonElement>('#button-view-javascript');
    const cButton = document.querySelector<HTMLButtonElement>('#button-view-c');
    const graphButton = document.querySelector<HTMLButtonElement>('#button-view-graphs');

    if (javascriptView) javascriptView.hidden = view !== 'javascript';
    if (cView) cView.hidden = view !== 'c';
    if (graphView) graphView.hidden = view !== 'graphs';
    setActiveResultTab(javascriptButton, view === 'javascript');
    setActiveResultTab(cButton, view === 'c');
    setActiveResultTab(graphButton, view === 'graphs');

    if (view === 'graphs' && graphArtifacts.length === 0) {
        await updateGraphvizArtifacts();
    }
};

/**
 * @brief Synchronisiert sichtbare und barrierefreie Aktivzustände eines Ergebnis-Tabs.
 * @param button Zu aktualisierender Tab oder `null`, falls er im DOM fehlt.
 * @param active Neuer Aktivzustand für CSS-Klasse und `aria-selected`.
 */
function setActiveResultTab(button: HTMLButtonElement | null, active: boolean): void {
    button?.classList.toggle('is-active', active);
    button?.setAttribute('aria-selected', String(active));
}

/**
 * @brief Validiert das aktuelle Programm und erzeugt sämtliche verfügbaren Graphviz-Artefakte neu.
 *
 * Setzt zunächst Status und bisherige Darstellung zurück. Bei erfolgreicher
 * Langium-Validierung entstehen AST-, Abhängigkeits- und CFG-DOT-Artefakte über den
 * gemeinsamen Generator. Auswahlliste und SVG-Ansicht werden konsistent aktualisiert;
 * Validierungs- und Renderfehler löschen veraltete Artefakte und erscheinen im Status.
 */
const updateGraphvizArtifacts = async () => {
    setGraphStatus('Generating graphs...');
    clearRenderedGraph();

    if (!editorApp?.getEditor()) {
        setGraphStatus('Start the editor before generating graphs.', true);
        return;
    }

    const currentCode = getCurrentCode();
    if (currentCode.trim().length === 0) {
        setGraphStatus('No Pseudo2 code to analyze.', true);
        return;
    }

    try {
        const { program, errors } = await parsePseudo2();
        if (errors.length > 0 || !program) {
            graphArtifacts = [];
            updateGraphSelect();
            setGraphStatus(`Validation failed:\n${errors.join('\n')}`, true);
            return;
        }

        graphArtifacts = generateGraphvizArtifacts(program);
        updateGraphSelect();
        if (graphArtifacts.length === 0) {
            setGraphStatus('No graphs are available for this program.');
            return;
        }
        await renderSelectedGraph();
    } catch (error) {
        graphArtifacts = [];
        updateGraphSelect();
        setGraphStatus(`Graph generation failed: ${formatError(error)}`, true);
    }
};

/**
 * @brief Baut die Graphauswahlliste aus den aktuell erzeugten Artefakten neu auf.
 *
 * Der zuvor gewählte Dateiname bleibt ausgewählt, sofern das Artefakt weiterhin
 * existiert. Ohne Artefakte wird das Select deaktiviert.
 */
function updateGraphSelect(): void {
    const select = document.querySelector<HTMLSelectElement>('#graph-select');
    if (!select) return;

    const previous = select.value;
    select.replaceChildren(...graphArtifacts.map(artifact => {
        const option = document.createElement('option');
        option.value = artifact.fileName;
        option.textContent = graphArtifactLabel(artifact.fileName);
        return option;
    }));
    select.disabled = graphArtifacts.length === 0;
    if (graphArtifacts.some(artifact => artifact.fileName === previous)) {
        select.value = previous;
    }
}

/**
 * @brief Übersetzt technische Graphviz-Dateinamen in lesbare Bezeichnungen.
 * @param fileName Vom Artefaktgenerator gelieferter DOT-Dateiname.
 * @return Feste AST-/Abhängigkeitsbezeichnung, funktionsbezogenes CFG-Label oder der Originalname.
 */
function graphArtifactLabel(fileName: string): string {
    if (fileName === 'graphvizAST.dot') return 'Abstract Syntax Tree (AST)';
    if (fileName === 'graphvizDep.dot') return 'Dependency graph';
    const cfg = fileName.match(/^graphvizCfg_(.+)\.dot$/);
    return cfg ? `Control Flow Graph: ${cfg[1]}` : fileName;
}

/**
 * @brief Rendert das ausgewählte DOT-Artefakt mit Viz.js als SVG.
 *
 * Verwendet bei fehlender Auswahl das erste Artefakt, zeigt parallel den DOT-
 * Quelltext und initialisiert Viz.js höchstens einmal. Das erzeugte SVG ersetzt
 * den bisherigen Canvas-Inhalt. Bei einem Renderfehler bleibt der DOT-Text erhalten,
 * während die fehlerhafte grafische Darstellung entfernt wird.
 */
const renderSelectedGraph = async () => {
    const select = document.querySelector<HTMLSelectElement>('#graph-select');
    const artifact = graphArtifacts.find(candidate => candidate.fileName === select?.value) ?? graphArtifacts[0];
    if (!artifact) {
        clearRenderedGraph();
        return;
    }

    setGraphStatus(`Rendering ${graphArtifactLabel(artifact.fileName)}...`);
    setTextContent('#graph-dot-source', artifact.code);
    try {
        vizPromise ??= instance();
        const viz = await vizPromise;
        if (!graphArtifacts.includes(artifact)) return;
        const svg = viz.renderSVGElement(artifact.code, { engine: 'dot' });
        const canvas = document.querySelector<HTMLElement>('#graph-canvas');
        canvas?.replaceChildren(svg);
        setGraphStatus(`${graphArtifactLabel(artifact.fileName)} rendered.`);
    } catch (error) {
        clearRenderedGraph(false);
        setGraphStatus(`Graph rendering failed: ${formatError(error)}`, true);
    }
};

/**
 * @brief Entfernt die gerenderte SVG-Grafik und optional den angezeigten DOT-Quelltext.
 * @param clearDot Bestimmt, ob neben dem Canvas auch die DOT-Ausgabe geleert wird.
 */
function clearRenderedGraph(clearDot = true): void {
    document.querySelector('#graph-canvas')?.replaceChildren();
    if (clearDot) setTextContent('#graph-dot-source', '');
}

/**
 * @brief Setzt Meldung und Fehlerdarstellung des Graphbereichs.
 * @param message Anzuzeigender Status- oder Fehlertext.
 * @param error Aktiviert die CSS-Fehlerklasse für die Meldung.
 */
function setGraphStatus(message: string, error = false): void {
    const status = document.querySelector<HTMLElement>('#graph-status');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-error', error);
}

/**
 * @brief Erzeugt aus dem Editorinhalt getrennten VeriFast- und ausführbaren C-Code.
 *
 * Löscht zuerst alle vorherigen C-Ergebnisse und VeriFast-Marker. Nach erfolgreicher
 * Pseudo2-Validierung erzeugt der Runtime-Modus eine Vertragsvariante samt Source-Map
 * sowie eine zweite Variante mit konkreter Runtime. Direct C verwendet ebenfalls
 * getrennte Texte: abstrakte Hilfsvertraege fuer VeriFast und konkrete native
 * Hilfsimplementierungen fuer die Ausfuehrung. Texte und Map werden fuer Speichern,
 * native Ausfuehrung und Verifikation zwischengespeichert.
 *
 * Mit `verification` wird nur die abstrakte VeriFast-Variante, mit `execution` nur
 * die konkret kompilierbare Runtime erzeugt. Dadurch bleibt der ausfuehrbare Direct-C-
 * Modus auch fuer Gleitkommaausdruecke nutzbar, deren Vertragsmodell noch nicht existiert.
 *
 * @param target Gewuenschte Kombination aus Verifikations- und Ausfuehrungscode.
 * @return `true`, wenn alle fuer den ausgewaehlten Modus benoetigten Varianten erzeugt wurden, sonst `false`.
 */
const generateCCodeFromEditor = async (
    target: 'both' | 'verification' | 'execution' = 'both'
): Promise<boolean> => {
    const needsVerificationCode = target !== 'execution';
    const needsExecutableCode = target !== 'verification';
    setTextContent('#c-outputspan', '');
    setTextContent('#cspan', needsVerificationCode ? 'Generating C...' : 'Generating runnable C...');
    setTextContent('#c-runtimespan', needsExecutableCode ? 'Generating runnable C...' : '');
    setTextContent('#verifastspan', '');
    clearVeriFastEditorDiagnostics();
    clearVeriFastExecutionTree('Verify the generated C code to display its execution tree.');
    lastGeneratedCCode = '';
    lastGeneratedCExecutableCode = '';
    lastGeneratedCSourceMap = [];
    lastGeneratedCSourceText = '';

    if (!editorApp?.getEditor()) {
        setTextContent('#cspan', 'Editor is not started yet.');
        return false;
    }

    const currentCode = getCurrentCode();
    if (currentCode.trim().length === 0) {
        setTextContent('#cspan', 'No Pseudo2 code to generate.');
        return false;
    }

    try {
        const { program, errors } = await parsePseudo2();
        if (errors.length > 0 || !program) {
            setTextContent('#cspan', `Validation failed:\n${errors.join('\n')}`);
            return false;
        }

        const moduleName = getSuggestedCFileName();
        lastGeneratedCVerificationFile = moduleName;
        lastGeneratedCExecutableFile = moduleName;
        if (cGeneratorMode === 'direct') {
            lastGeneratedCVerificationFile = directCFileName(program, moduleName);
            lastGeneratedCExecutableFile = directCFileName(program, moduleName.replace(/\.c$/, '.direct.c'));
            if (needsVerificationCode) {
                const generated = generateDirectCProgramWithSourceMap(program, { runtime: 'contracts', moduleName: lastGeneratedCVerificationFile });
                lastGeneratedCCode = generated.code;
                lastGeneratedCSourceMap = generated.sourceMap;
            }
            if (needsExecutableCode) {
                lastGeneratedCExecutableCode = generateDirectCProgram(program, {
                    runtime: 'implementation', moduleName: lastGeneratedCExecutableFile
                });
            }
            lastGeneratedCSourceText = currentCode;
            lastGeneratedCFile = webWorkspace.activeFile;
            setTextContent('#cspan', lastGeneratedCCode || lastGeneratedCExecutableCode);
            setTextContent('#c-runtimespan', lastGeneratedCExecutableCode);
            return true;
        }
        if (needsVerificationCode) {
            const generated = generateCProgramWithSourceMap(program, undefined, {
                moduleName,
                checkIntegerOverflow: true
            });
            lastGeneratedCCode = generated.code;
            lastGeneratedCSourceMap = generated.sourceMap;
        }
        if (needsExecutableCode) {
            lastGeneratedCExecutableCode = generateCProgram(program, undefined, {
                moduleName,
                runtime: 'implementation'
            });
        }
        lastGeneratedCSourceText = currentCode;
        lastGeneratedCFile = webWorkspace.activeFile;
        setTextContent('#cspan', lastGeneratedCCode || lastGeneratedCExecutableCode);
        setTextContent('#c-runtimespan', lastGeneratedCExecutableCode);
        return true;
    } catch (error) {
        setTextContent('#cspan', `C generation failed:\n${formatError(error)}`);
        setTextContent('#c-runtimespan', '');
        return false;
    }
};

/**
 * @brief Kompiliert und startet die ausführbare C-Variante über den lokalen Vite-Endpunkt.
 *
 * Erzeugt ausschliesslich die ausfuehrbare C-Variante frisch aus dem Editor, deaktiviert waehrend der Anfrage
 * den Run-Button und sendet Code, Dateiname und Zeitlimit als JSON an `/api/run-c`.
 * HTTP-Fehler, ungültige Antworten und nicht verfügbare lokale Endpunkte werden im
 * C-Ausgabebereich angezeigt. Der Button wird in einem `finally`-Block stets reaktiviert.
 */
const runCFromWeb = async () => {
    await showResultView('c');
    const requestedFile = webWorkspace.activeFile;
    const requestedSource = webWorkspace.compile();
    setTextContent('#c-outputspan', 'Generating and compiling C...');
    disableElement('button-run-c', true);

    try {
        const generated = await generateCCodeFromEditor('execution');
        if (!generated || !lastGeneratedCExecutableCode) {
            setTextContent('#c-outputspan', document.querySelector('#cspan')?.textContent || 'No runnable C code generated.');
            return;
        }

        setTextContent('#c-outputspan', 'Compiling and running C...');
        const response = await fetch('/api/run-c', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                code: lastGeneratedCExecutableCode,
                fileName: lastGeneratedCExecutableFile,
                timeoutMs: 10_000
            })
        });
        const responseText = await response.text();
        const result = JSON.parse(responseText) as CExecutionApiResult;
        if (requestedFile !== webWorkspace.activeFile || requestedSource !== webWorkspace.compile()) return;
        if (!response.ok) {
            setTextContent('#c-outputspan', `C execution request failed (${response.status}):\n${result.error ?? formatValue(result)}`);
            return;
        }
        setTextContent('#c-outputspan', formatCExecutionResult(result));
    } catch (error) {
        setTextContent(
            '#c-outputspan',
            `C execution request failed: ${formatError(error)}\n` +
            'Open the app through the local Vite server so /api/run-c is available.'
        );
    } finally {
        disableElement('button-run-c', false);
    }
};

/**
 * @brief Stellt VeriFast-C-Code sicher und delegiert dessen Prüfung an die zentrale Verifikationsfunktion.
 *
 * Bereits erzeugter Vertragscode wird wiederverwendet. Fehlt er, versucht die
 * Funktion zuerst gezielt die Vertragsvariante und beendet sich bei deren Fehler.
 */
const runVeriFastFromWeb = async () => {
    await showResultView('c');
    if (!lastGeneratedCCode || lastGeneratedCSourceText !== getCurrentCode() || lastGeneratedCFile !== webWorkspace.activeFile) {
        const generated = await generateCCodeFromEditor('verification');
        if (!generated) {
            return;
        }
    }

    if (!lastGeneratedCCode) {
        setTextContent('#verifastspan', 'No C code generated.');
        return;
    }

    await verifyLastGeneratedCCode();
};

/**
 * @brief Sendet den zuletzt erzeugten Vertragscode samt Source-Map an `/api/verifast`.
 *
 * Die Anfrage enthält C-Code, C-/Pseudo2-Dateinamen und die Zeilenabbildung. Eine
 * erfolgreiche Antwort wird in Monaco-Marker umgesetzt, springt zur ersten auf
 * Pseudo2 abgebildeten Diagnose und wird ohne lokale Dateipfade formatiert. Netzwerk-
 * oder JSON-Fehler erklären, dass der lokale Vite-Endpunkt benötigt wird.
 */
const verifyLastGeneratedCCode = async () => {
    await showResultView('c');
    const requestedCode = lastGeneratedCCode;
    const requestedMode = cGeneratorMode;
    const requestedSource = webWorkspace.compile();
    const requestedFile = webWorkspace.activeFile;
    setTextContent('#verifastspan', 'Running VeriFast...');
    clearVeriFastExecutionTree('Running VeriFast...');

    try {
        const response = await fetch('/api/verifast', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                code: lastGeneratedCCode,
                direct: cGeneratorMode === 'direct',
                sourceCode: getCurrentCode(),
                checkOverflow: document.querySelector<HTMLInputElement>('#verifast-check-overflow')?.checked !== false,
                fileName: lastGeneratedCVerificationFile,
                sourceFile: getSuggestedFileName(),
                sourceMap: lastGeneratedCSourceMap
            })
        });
        const text = await response.text();
        const result = JSON.parse(text) as VeriFastApiResult;
        if (cGeneratorMode !== requestedMode || lastGeneratedCCode !== requestedCode || requestedSource !== webWorkspace.compile()
            || requestedFile !== webWorkspace.activeFile) return;

        if (!response.ok) {
            setTextContent('#verifastspan', `VeriFast request failed (${response.status}):\n${formatValue(result)}`);
            clearVeriFastExecutionTree('VeriFast did not return an execution tree.', true);
            return;
        }

        updateVeriFastEditorDiagnostics(result);
        focusFirstVeriFastDiagnostic(result);
        setTextContent('#verifastspan', formatVeriFastResult(result));
        await updateVeriFastExecutionTree(result);
    } catch (error) {
        setTextContent(
            '#verifastspan',
            `VeriFast request failed: ${formatError(error)}\n` +
            'Open the app through the local Vite server so /api/verifast is available.'
        );
        clearVeriFastExecutionTree(`Execution tree unavailable: ${formatError(error)}`, true);
    }
};

/**
 * @brief Speichert den zum ausgewaehlten Generator passenden C-Code ueber Dateidialog oder Download.
 *
 * Direct C speichert die konkret kompilierbare Implementierungsvariante, waehrend
 * der Runtime-Generator seinen VeriFast-Vertragscode speichert. Falls die passende
 * Variante fehlt, wird nur diese aus dem aktuellen Editorinhalt erzeugt. Die
 * File-System-Access-API erhaelt einen `.c`-Filter; als Fallback dient
 * ein Blob-Download. Abbruch, Erfolg und Fehler erscheinen im gemeinsamen Speicherstatus.
 */
const saveCurrentCCode = async () => {
    await showResultView('c');
    const direct = cGeneratorMode === 'direct';
    let codeToSave = direct ? lastGeneratedCExecutableCode : lastGeneratedCCode;
    if (!codeToSave || lastGeneratedCSourceText !== getCurrentCode() || lastGeneratedCFile !== webWorkspace.activeFile) {
        await generateCCodeFromEditor(direct ? 'execution' : 'verification');
        codeToSave = direct ? lastGeneratedCExecutableCode : lastGeneratedCCode;
    }

    if (!codeToSave) {
        setSaveStatus('No C code generated.');
        return;
    }

    const suggestedName = direct ? lastGeneratedCExecutableFile : lastGeneratedCVerificationFile;

    try {
        const saveFilePicker = (window as Window & {
            /** @brief Optional vom Browser bereitgestellte File-System-Access-Speicherfunktion. */
            showSaveFilePicker?: SaveFilePicker
        }).showSaveFilePicker;
        if (saveFilePicker) {
            const fileHandle = await saveFilePicker({
                suggestedName,
                types: [
                    {
                        description: 'C file',
                        accept: {
                            'text/plain': ['.c']
                        }
                    }
                ]
            });
            const writable = await fileHandle.createWritable();
            await writable.write(codeToSave);
            await writable.close();
            setSaveStatus(`Saved: ${fileHandle.name}`);
            return;
        }

        downloadCode(codeToSave, suggestedName);
        setSaveStatus(`Downloaded: ${suggestedName}`);
    } catch (error) {
        if (isAbortError(error)) {
            setSaveStatus('Save canceled.');
            return;
        }
        setSaveStatus(`Save failed: ${formatError(error)}`);
    }
};

/**
 * @brief Liest den vollständigen Text des aktiven Monaco-Modells.
 * @return Aktueller Pseudo2-Quelltext oder ein leerer String ohne gestarteten Editor.
 */
function getCurrentCode(): string {
    return editorTabOpen ? webWorkspace?.compile().text ?? '' : '';
}

/** Oeffnet eine Debug-/Verifikationsposition, ohne ihre Ergebnisse zu verwerfen. */
function openProgramFile(path: string): void {
    navigatingProgramSource = true;
    try { webWorkspace.open(path); }
    finally { navigatingProgramSource = false; }
}

/**
 * Verbindet den gemeinsamen Explorer mit getrennten Monaco-Modellen. Pro Datei
 * bleiben Undo-Verlauf, Auswahl, Scrollposition und Haltepunkte erhalten.
 * Reiterwechsel veraendern weder Programmrevision noch einen laufenden Debugger.
 */
function installWorkspaceEditor(editor: monaco.editor.IStandaloneCodeEditor): () => void {
    const original = editor.getModel()!;
    if (webWorkspace.activeFile) projectModels.set(webWorkspace.activeFile, original);
    let displayed = webWorkspace.activeFile;
    const ensureModels = () => {
        for (const [path, source] of Object.entries(webWorkspace.files)) {
            let model = projectModels.get(path);
            const existing = model !== undefined;
            if (!model) {
                const uri = monaco.Uri.from({ scheme: 'file', path: `/workspace/${path}` });
                // Das vom EditorApp besessene Erstmodell wird beim Zurueckverschieben wiederverwendet.
                model = uri.toString() === original.uri.toString() ? original : monaco.editor.createModel(source, 'pseudo2', uri);
                projectModels.set(path, model);
                const settings = getEditorSettings();
                model.updateOptions({ tabSize: settings.tabSize, indentSize: settings.tabSize });
            }
            if (model.getValue() !== source) {
                if (existing) { projectBreakpoints.delete(path); projectViews.delete(path); }
                model.setValue(source);
            }
        }
    };
    ensureModels();
    const stopSettings = subscribeEditorSettings(settings => {
        editor.updateOptions({ fontSize: settings.fontSize, wordWrap: settings.wordWrap ? 'on' : 'off' });
        for (const model of projectModels.values()) model.updateOptions({ tabSize: settings.tabSize, indentSize: settings.tabSize });
    });
    const unmount = mountWorkspaceView(document.querySelector<HTMLElement>('.editor-pane')!, webWorkspace, {
        editorName: location.pathname.includes('pseudo2-workbench') ? 'Pseudo2 Workbench' : 'Pseudo2 JavaScript-Runner',
        isEditorFocused: () => editor.hasTextFocus(),
        focusEditor: () => editor.focus(),
        selection: () => {
            const model = editor.getModel(), range = editor.getSelection();
            return { from: model && range ? model.getOffsetAt(range.getStartPosition()) : 0, to: model && range ? model.getOffsetAt(range.getEndPosition()) : 0 };
        },
        selectRange(from, to) {
            const model = editor.getModel(); if (!model) return;
            const start = model.getPositionAt(from), end = model.getPositionAt(to);
            editor.setSelection(new monaco.Range(start.lineNumber, start.column, end.lineNumber, end.column)); editor.revealPositionInCenter(start); editor.focus();
        },
        fold: command => { void editor.getAction(({ fold: 'editor.fold', unfold: 'editor.unfold', foldAll: 'editor.foldAll', unfoldAll: 'editor.unfoldAll' })[command])?.run(); },
        edit: command => executeMonacoEdit(editor, command),
        lineCount: () => editor.getModel()?.getLineCount() ?? 1,
        goToLine(line) { editor.setPosition({ lineNumber: line, column: 1 }); editor.revealLineInCenter(line); editor.focus(); },
        onEditorVisibilityChange(open) {
            editorTabOpen = open;
            document.querySelectorAll<HTMLButtonElement>('.toolbar-actions button:not(#button-start):not(#button-dispose)')
                .forEach(button => { button.disabled = !open; });
            if (!open) {
                cancelDebugSession(); variableRevision++;
                if (variableAnalysisTimer) clearTimeout(variableAnalysisTimer);
                renderVariables([]);
            } else scheduleVariableDefinitions();
            updateDebugControls();
        }
    });
    const unsubscribe = webWorkspace.subscribe((kind, change) => {
        if (kind === 'content') return;
        const move = change?.type === 'move' ? change : undefined;
        switchingProjectFile = true;
        try {
            if (displayed) {
                projectViews.set(displayed, editor.saveViewState());
                projectBreakpoints.set(displayed, getBreakpointRows(editor));
            }
            editor.deltaDecorations([...breakpointDecorations.keys(), ...activeDebugLineDecorationIds], []);
            breakpointDecorations.clear(); activeDebugLineDecorationIds = [];
            if (move) {
                const view = projectViews.get(move.from); if (view) projectViews.set(move.to, view);
                projectViews.delete(move.from);
                const points = projectBreakpoints.get(move.from);
                if (points) projectBreakpoints.set(move.to, points);
                projectBreakpoints.delete(move.from);
                saveBreakpointDraft(`${breakpointDraftKey()}:${move.to}`, webWorkspace.files[move.to], points ?? []);
                saveBreakpointDraft(`${breakpointDraftKey()}:${move.from}`, '', []);
                saveBreakpointDraft(breakpointDraftKey(), '', []);
            }
            if (change?.type === 'delete') {
                projectViews.delete(change.path); projectBreakpoints.delete(change.path);
                saveBreakpointDraft(`${breakpointDraftKey()}:${change.path}`, '', []);
                saveBreakpointDraft(breakpointDraftKey(), '', []);
            }
            ensureModels();
            displayed = webWorkspace.activeFile;
            editor.setModel(projectModels.get(displayed) ?? null);
            editor.restoreViewState(projectViews.get(displayed) ?? null);
            const points = projectBreakpoints.get(displayed) ?? [];
            const ids = editor.deltaDecorations([], points.map(point => breakpointDecoration(point.line, point)));
            ids.forEach((id, index) => { const { line: _line, ...settings } = points[index]; breakpointDecorations.set(id, settings); });
            renderBreakpointList?.(getBreakpointRows(editor));
            for (const [path, model] of projectModels) {
                if (!Object.hasOwn(webWorkspace.files, path)) {
                    projectModels.delete(path); projectViews.delete(path); projectBreakpoints.delete(path);
                    if (model !== original) model.dispose();
                }
            }
        } finally { switchingProjectFile = false; }
        if (kind === 'structure' && !change) {
            cancelDebugSession();
            programSource = webWorkspace.compile();
            scheduleVariableDefinitions();
        } else if (change || !navigatingProgramSource) {
            cancelDebugSession();
            programSource = webWorkspace.compile();
            renderVariables([]);
            setTextContent('#exespan', 'Noch nicht ausgeführt.');
            setTextContent('#generatedspan', '');
            setTextContent('#codespan', '');
            setTextContent('#summaryspan', '');
            setTextContent('#c-outputspan', '');
            setTextContent('#cspan', '');
            setTextContent('#c-runtimespan', '');
            setTextContent('#verifastspan', '');
            lastGeneratedCCode = '';
            lastGeneratedCExecutableCode = '';
            lastGeneratedCSourceText = '';
            lastGeneratedCSourceMap = [];
            clearVeriFastEditorDiagnostics();
            clearVeriFastExecutionTree('Verify the active file to display its execution tree.');
            graphArtifacts = [];
            updateGraphSelect();
            clearRenderedGraph();
            scheduleVariableDefinitions();
        }
    });
    const completions = monaco.languages.registerCompletionItemProvider('pseudo2', {
        triggerCharacters: ['.'],
        async provideCompletionItems(model, position, _context, token) {
            const path = [...projectModels].find(([, candidate]) => candidate === model)?.[0];
            if (!path) return { suggestions: [] };
            const snapshot = webWorkspace.compile();
            const version = model.getVersionId();
            const stale = () => token.isCancellationRequested || model.isDisposed()
                || editor.getModel() !== model || model.getVersionId() !== version || snapshot !== webWorkspace.compile();
            const uri = URI.parse(`memory:/web-completion-${executionDocCounter++}.pseudo2`);
            const { document } = await analyzeWorkspace(getExecutionServices(), snapshot, uri, false);
            if (stale()) return { suggestions: [] };
            const result = await getExecutionServices().Pseudo2.lsp.CompletionProvider?.getCompletion(document, {
                textDocument: { uri: uri.toString() },
                position: { line: snapshot.programLine(path, position.lineNumber) - 1, character: position.column - 1 }
            });
            if (stale()) return { suggestions: [] };
            const word = model.getWordUntilPosition(position);
            return { suggestions: (result?.items ?? []).map(item => {
                const edit = item.textEdit;
                const range = edit && 'range' in edit ? edit.range : undefined;
                const start = range ? snapshot.location(range.start.line + 1) : undefined;
                const end = range ? snapshot.location(range.end.line + 1) : undefined;
                return {
                    label: item.label,
                    kind: Math.max(0, (item.kind ?? 1) - 1) as monaco.languages.CompletionItemKind,
                    detail: item.detail,
                    insertText: item.insertTextFormat === 2 ? item.label : edit?.newText ?? item.insertText ?? item.label,
                    range: start?.path === path && end?.path === path && range
                        ? new monaco.Range(start.line, range.start.character + 1, end.line, range.end.character + 1)
                        : new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn)
                };
            }) };
        }
    });
    return () => {
        stopSettings(); unsubscribe(); unmount(); completions.dispose();
        for (const model of projectModels.values()) if (model !== original) model.dispose();
        projectModels.clear(); projectViews.clear();
    };
}

/** Aktualisiert die Deklarationsliste nach einer kurzen Eingabepause. */
function scheduleVariableDefinitions(): void {
    const source = getCurrentCode();
    const revision = ++variableRevision;
    if (variableAnalysisTimer) clearTimeout(variableAnalysisTimer);
    if (!editorTabOpen) return;
    variableAnalysisTimer = setTimeout(async () => {
        variableAnalysisTimer = undefined;
        if (revision !== variableRevision || source !== getCurrentCode()) return;
        try {
            const { program } = await parsePseudo2();
            if (revision !== variableRevision || source !== getCurrentCode()) return;
            if (program) renderVariables(collectVariableDefinitions(program));
        } catch {
            setTextContent('#variable-list', 'Variablen können erst nach gültiger Syntax angezeigt werden.');
        }
    }, 350);
}

/** Zeigt globale und lokale Deklarationen mit zuletzt beobachtetem Wert. */
function renderVariables(
    definitions: VariableDefinition[],
    values: Map<string, VariableValue> = new Map(),
    pending = 'Noch nicht ausgeführt.'
): void {
    const list = document.querySelector<HTMLElement>('#variable-list');
    if (!list) return;
    list.replaceChildren();
    if (definitions.length === 0) {
        list.textContent = 'Keine Variablen.';
        return;
    }
    for (const global of [true, false]) {
        const group = definitions.filter(definition => definition.global === global);
        if (group.length === 0) continue;
        const heading = document.createElement('div');
        heading.className = 'variable-group';
        heading.textContent = global ? 'Global' : 'Lokal';
        list.append(heading);
        for (const definition of group) {
            const observed = values.get(definition.id);
            const row = document.createElement('div');
            row.className = 'variable-row';
            const label = document.createElement('span');
            label.className = 'variable-name';
            label.textContent = definition.name;
            const value = document.createElement('span');
            value.className = 'variable-value';
            value.textContent = observed?.value ?? pending;
            value.classList.toggle('pending', !observed);
            const location = document.createElement('button');
            location.type = 'button';
            location.className = 'variable-location';
            location.textContent = `${definition.scope}, definiert ${programSource.label(definition.line)}`
                + (observed && observed.changedLine !== definition.line ? `, zuletzt gesetzt ${programSource.label(observed.changedLine)}` : '')
                + (observed && !global && pending !== 'Programm wird ausgeführt ...' ? ' (letzter Wert)' : '');
            location.title = 'Zur Deklaration springen';
            location.addEventListener('click', () => focusPseudo2SourceLine(definition.line));
            row.append(label, value, location);
            list.append(row);
        }
    }
}

/** @brief Zeigt globale Werte und die lokalen Werte des im Aufrufstapel ausgewaehlten Aufrufs. */
function renderDebugVariables(step: PausedExecutionStep): void {
    const list = document.querySelector<HTMLElement>('#variable-list');
    if (!list) return;
    list.replaceChildren();
    const heading = (label: string) => {
        const element = document.createElement('div');
        element.className = 'variable-group';
        element.textContent = label;
        list.append(element);
    };
    const valueRow = (parent: HTMLElement, observed: VariableValue, frameId?: number) => {
        const row = document.createElement('div');
        row.className = 'variable-row';
        const name = document.createElement('span');
        name.className = 'variable-name';
        name.textContent = observed.name;
        const value = createDebugValueElement(observed, expandedDebugValues, frameId);
        const location = document.createElement('button');
        location.type = 'button';
        location.className = 'variable-location';
        location.textContent = `Definiert ${programSource.label(observed.line)}, zuletzt gesetzt ${programSource.label(observed.changedLine)}`;
        location.title = 'Zur Deklaration springen';
        location.addEventListener('click', () => focusPseudo2SourceLine(observed.line));
        row.append(name, value, location);
        parent.append(row);
    };
    const empty = (parent: HTMLElement, label: string) => {
        const element = document.createElement('p');
        element.className = 'debug-frame-empty';
        element.textContent = label;
        parent.append(element);
    };

    heading('Global');
    for (const value of step.globals) valueRow(list, value);
    if (step.globals.length === 0) empty(list, 'Noch keine globalen Werte.');
    heading('Aufrufstapel');
    const stack = document.createElement('div');
    stack.className = 'debug-frame-list';
    stack.setAttribute('role', 'group');
    stack.setAttribute('aria-label', 'Aufrufstapel');
    list.append(stack);
    heading('Lokal');
    const locals = document.createElement('div');
    locals.className = 'debug-local-values';
    list.append(locals);

    const showLocals = (frame: DebugFrame | undefined) => {
        debugWatches?.setContext(debugSession, frame?.id);
        const values = frame?.variables ?? [];
        locals.replaceChildren();
        for (const value of values) valueRow(locals, value, frame?.id);
        if (values.length === 0) empty(locals, 'Noch keine lokalen Werte.');
    };

    const frames = [...step.frames].reverse();
    let selected: HTMLButtonElement | undefined;
    for (const [index, frame] of frames.entries()) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'debug-frame-heading';
        button.textContent = `${index + 1}. ${frame.name} - ${programSource.label(frame.line)}${index === 0 ? ' (aktuell)' : ''}`;
        button.title = 'Lokale Werte und Quellzeile dieses Aufrufs anzeigen';
        button.setAttribute('aria-pressed', String(index === 0));
        if (index === 0) selected = button;
        button.addEventListener('click', () => {
            if (debugPaused !== step) return;
            selected?.setAttribute('aria-pressed', 'false');
            button.setAttribute('aria-pressed', 'true');
            selected = button;
            showLocals(frame);
            focusPseudo2SourceLine(frame.line, false);
        });
        stack.append(button);
    }
    showLocals(frames[0]);
}

/** @brief Trennt die lokalen Entwuerfe der Root-Seite und der Workbench. */
function breakpointDraftKey(): string {
    return document.getElementById('c-view') ? 'pseudo2.debug.breakpoints.workbench' : 'pseudo2.debug.breakpoints.runner';
}

/** @brief Liest sichtbare Zeilen aus den von Monaco mitgefuehrten Dekorationen. */
function getBreakpointRows(editor = editorApp?.getEditor()): EditorBreakpoint[] {
    const model = editor?.getModel();
    if (!model) return [];
    const byLine = new Map<number, EditorBreakpoint>();
    for (const [id, point] of breakpointDecorations) {
        const line = model.getDecorationRange(id)?.startLineNumber;
        if (line === undefined) {
            breakpointDecorations.delete(id);
            continue;
        }
        const previous = byLine.get(line);
        if (!previous || (!previous.enabled && point.enabled) || (previous.enabled === point.enabled && !previous.condition && point.condition)) {
            byLine.set(line, { line, ...point });
        }
    }
    return [...byLine.values()];
}

/** @brief Bindet nur aktivierte Haltepunkte an den aktuellen Quelltext. */
function getDebugBreakpoints(points = getBreakpointRows()) {
    projectBreakpoints.set(webWorkspace.activeFile, points);
    return programSource.files.flatMap(file => (projectBreakpoints.get(file.path) ?? []).filter(point => point.enabled).map(point => {
        const line = programSource.programLine(file.path, point.line);
        return bindBreakpoint?.(line, point.condition) ?? line;
    }));
}

/** @brief Uebernimmt die aktuelle Liste in den Worker und den lokalen Entwurf. */
function syncBreakpoints(editor: monaco.editor.IStandaloneCodeEditor): void {
    const model = editor.getModel();
    if (!model) return;
    const points = getBreakpointRows(editor);
    projectBreakpoints.set(webWorkspace.activeFile, points);
    renderBreakpointList?.(points);
    saveBreakpointDraft(breakpointDraftKey(), model.getValue(), points);
    saveBreakpointDraft(`${breakpointDraftKey()}:${webWorkspace.activeFile}`, model.getValue(), points);
    debugSession?.setBreakpoints(getDebugBreakpoints(points));
}

/** @brief Findet alle Dekorationen eines Haltepunkts, auch nach zusammengefuehrten Zeilen. */
function breakpointIdsOnLine(model: monaco.editor.ITextModel, line: number): string[] {
    return [...breakpointDecorations.keys()].filter(id => model.getDecorationRange(id)?.startLineNumber === line);
}

/** @brief Gestaltet aktive, bedingte und deaktivierte Haltepunkte am Zeilenrand. */
function breakpointDecoration(line: number, point: BreakpointSettings): monaco.editor.IModelDeltaDecoration {
    const marker = point.condition ? 'Bedingter Haltepunkt' : 'Haltepunkt';
    return {
        range: new monaco.Range(line!, 1, line!, 1),
        options: {
            stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
            glyphMarginClassName: 'pseudo2-breakpoint-glyph' + (point.condition ? ' pseudo2-breakpoint-conditional' : '')
                + (point.enabled ? '' : ' pseudo2-breakpoint-disabled'),
            glyphMarginHoverMessage: { value: `${point.enabled ? '' : 'Deaktiviert: '}${marker}. Umschalt+Klick: Bedingung` }
        }
    };
}

/** @brief Ersetzt einen Marker und aktualisiert seine neue Konfiguration. */
function setBreakpoint(editor: monaco.editor.IStandaloneCodeEditor, line: number, point?: BreakpointSettings): void {
    const model = editor.getModel();
    if (!model || line < 1 || line > model.getLineCount()) return;
    const existing = breakpointIdsOnLine(model, line);
    const ids = editor.deltaDecorations(existing, point ? [breakpointDecoration(line, point)] : []);
    for (const id of existing) breakpointDecorations.delete(id);
    if (point) for (const id of ids) breakpointDecorations.set(id, point);
    syncBreakpoints(editor);
}

/** @brief Oeffnet die Bedingung fuer eine Quellzeile im aktuellen Modell. */
function openBreakpointCondition(editor: monaco.editor.IStandaloneCodeEditor, line: number): void {
    const model = editor.getModel();
    if (!model) return;
    const previous = getBreakpointRows(editor).find(point => point.line === line);
    const version = model.getVersionId();
    editBreakpoint?.(line, previous?.condition, condition => {
        if (editor.getModel() === model && model.getVersionId() === version) {
            setBreakpoint(editor, line, { enabled: previous?.enabled ?? true, condition });
        }
    });
}

/** @brief Markiert die vor der Ausfuehrung angehaltene Pseudo2-Zeile in Monaco. */
function setDebugLine(line: number | undefined, error = false): void {
    if (line !== undefined) {
        const location = programSource.location(line);
        openProgramFile(location.path);
        line = location.line;
    }
    const editor = editorApp?.getEditor();
    const model = editor?.getModel();
    if (!editor || !model) {
        activeDebugLineDecorationIds = [];
        return;
    }
    const valid = line !== undefined && line >= 1 && line <= model.getLineCount();
    activeDebugLineDecorationIds = editor.deltaDecorations(activeDebugLineDecorationIds, valid ? [{
        range: new monaco.Range(line!, 1, line!, 1),
        options: {
            isWholeLine: true,
            className: error ? 'pseudo2-debug-error-line' : 'pseudo2-debug-active-line',
            linesDecorationsClassName: error ? 'pseudo2-debug-error-marker' : 'pseudo2-debug-line-marker'
        }
    }] : []);
    if (valid) editor.revealLineInCenter(line!);
}

/** @brief Bindet Haltepunkte an den Monaco-Zeilenrand und verwaltet deren Dekorationen. */
function installDebugEditor(editor: monaco.editor.IStandaloneCodeEditor | undefined, restored: EditorBreakpoint[]): monaco.IDisposable | undefined {
    if (!editor) return undefined;
    editor.updateOptions({ glyphMargin: true });
    const ids = editor.deltaDecorations([...breakpointDecorations.keys()], restored.map(point => breakpointDecoration(point.line, point)));
    breakpointDecorations.clear();
    ids.forEach((id, index) => {
        const { enabled, condition } = restored[index];
        breakpointDecorations.set(id, { enabled, condition });
    });
    renderBreakpointList?.(getBreakpointRows(editor));
    const mouse = editor.onMouseDown(event => {
        if (!event.event.leftButton) return;
        if (event.target.type !== monaco.editor.MouseTargetType.GUTTER_LINE_NUMBERS
            && event.target.type !== monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN) return;
        const line = event.target.position?.lineNumber;
        const model = editor.getModel();
        if (!line || !model) return;
        if (event.event.shiftKey) {
            event.event.preventDefault();
            openBreakpointCondition(editor, line);
            return;
        }
        setBreakpoint(editor, line, breakpointIdsOnLine(model, line).length ? undefined : { enabled: true });
    });
    const modelChange = editor.onDidChangeModel(() => {
        if (switchingProjectFile) return;
        cancelDebugSession();
        breakpointDecorations.clear();
        renderBreakpointList?.([]);
        activeDebugLineDecorationIds = [];
    });
    return {
        dispose() {
            mouse.dispose();
            modelChange.dispose();
            editor.deltaDecorations([...breakpointDecorations.keys(), ...activeDebugLineDecorationIds], []);
            breakpointDecorations.clear();
            renderBreakpointList?.([]);
            activeDebugLineDecorationIds = [];
        }
    };
}

/**
 * @brief Leitet einen sicheren Pseudo2-Dateivorschlag aus der URI des Editor-Modells ab.
 * @return Vorhandener `.pseudo2`-Dateiname oder `program.pseudo2` als Fallback.
 */
function getSuggestedFileName(): string {
    const path = editorApp?.getEditor()?.getModel()?.uri?.path ?? '';
    const parts = path.split('/').filter(Boolean);
    const fileName = parts[parts.length - 1] ?? '';
    return fileName.endsWith('.pseudo2') ? fileName : 'program.pseudo2';
}

/**
 * @brief Ersetzt die Pseudo2-Endung des aktuellen Dateivorschlags durch `.c`.
 * @return Zum Editorinhalt passender C-Dateiname.
 */
function getSuggestedCFileName(): string {
    return (webWorkspace.activeFile.split('/').pop() ?? 'program.pseudo2').replace(/\.pseudo2$/i, '.c');
}

/**
 * @brief Erzeugt die kompakte Benutzeranzeige eines vollständigen VeriFast-Ergebnisses.
 *
 * Kombiniert Gesamtstatus, Exitcode, optionalen Erfolg der Runtime-Kerne und die
 * auf Pseudo2-Zeilen konzentrierte Diagnoseliste. Serverpfade und Befehlszeilen
 * werden bewusst nicht in die Benutzeroberfläche übernommen.
 *
 * @param result Strukturierte Antwort des VeriFast-Endpunkts.
 * @return Mehrzeiliger Text für das VeriFast-Ausgabefeld.
 */
function formatVeriFastResult(result: VeriFastApiResult): string {
    const diagnostics = formatVeriFastDiagnostics(result);
    const runtimeChecks = result.runtimeChecks ?? [];
    const runtimeSummary = runtimeChecks.length > 0
        ? `Runtime kernels: ${runtimeChecks.filter(check => check.ok).length}/${runtimeChecks.length} verified`
        : undefined;

    return [
        result.ok ? 'VeriFast OK' : 'VeriFast failed',
        `Exit code: ${result.exitCode}`,
        runtimeSummary,
        '',
        'Diagnostics:',
        diagnostics
    ].filter((line): line is string => line !== undefined).join('\n');
}

/**
 * @brief Rendert bevorzugt den serverseitig auf Pseudo2 reduzierten Verifikationsbaum.
 *
 * Der lokale Node-Endpunkt projiziert VeriFasts Fehlertrace über die Source Map
 * auf Pseudo2-Kontrollschritte. Ältere Antworten mit rohem
 * `executionForest` bleiben als Kompatibilitätsfallback dekodierbar.
 *
 * @param result Strukturierte VeriFast-Antwort mit optionalem `executionForest`.
 */
async function updateVeriFastExecutionTree(result: VeriFastApiResult): Promise<void> {
    lastVeriFastResult = result;
    const sourceTrees = result.verificationTrees;
    const payload = result.executionForest;
    if ((!sourceTrees || sourceTrees.length === 0) && !payload) {
        clearVeriFastExecutionTree('VeriFast returned no execution tree.');
        return;
    }

    try {
        lastVeriFastExecutionTrees = sourceTrees && sourceTrees.length > 0
            ? sourceTrees
            : decodeVeriFastExecutionForest(payload?.messages ?? [], payload?.forest ?? '');
        // Interne Programmzeilen bleiben fuer Spruenge erhalten; sichtbar sind Originaldateien.
        const localize = (node: VeriFastExecutionNode): void => {
            if (node.sourceLine !== undefined) {
                const prefix = `Line ${node.sourceLine}`;
                if (node.message.startsWith(prefix)) node.message = programSource.label(node.sourceLine) + node.message.slice(prefix.length);
            }
            node.children.forEach(localize);
        };
        lastVeriFastExecutionTrees.forEach(tree => localize(tree.root));
        if (lastVeriFastExecutionTrees.length === 0) {
            clearVeriFastExecutionTree('VeriFast returned an empty execution tree.');
            return;
        }

        const select = document.querySelector<HTMLSelectElement>('#verifast-tree-select');
        if (select) {
            select.replaceChildren(...lastVeriFastExecutionTrees.map((tree, index) => {
                const option = document.createElement('option');
                option.value = String(index);
                option.textContent = tree.label;
                return option;
            }));
            select.disabled = false;
        }

        await renderSelectedVeriFastExecutionTree();
    } catch (error) {
        clearVeriFastExecutionTree(`Execution tree could not be decoded: ${formatError(error)}`, true);
    }
}

/**
 * @brief Rendert den im Auswahlmenü aktiven VeriFast-Baum als interaktives SVG.
 *
 * Viz.js übernimmt das hierarchische Layout. Erfolgsblätter sind grün, Fehlerblätter
 * rot, Einstiegsschritte schwarz und interne Schritte grau. Nach dem Rendern werden
 * die SVG-Knotengruppen mit Maus- und Tastaturereignissen ergänzt; quellbezogene
 * Knoten springen beim Aktivieren direkt in die zugehörige Pseudo2-Editorzeile.
 */
async function renderSelectedVeriFastExecutionTree(): Promise<void> {
    const select = document.querySelector<HTMLSelectElement>('#verifast-tree-select');
    const selectedIndex = Number(select?.value ?? 0);
    const tree = lastVeriFastExecutionTrees[
        Number.isInteger(selectedIndex) ? selectedIndex : 0
    ] ?? lastVeriFastExecutionTrees[0];
    if (!tree) {
        clearVeriFastExecutionTree('No execution tree selected.');
        return;
    }

    const { dot, nodesByGraphId, nodeCount, successCount, failureCount, pendingCount } =
        buildVeriFastExecutionTreeDot(tree.root);
    setVeriFastTreeStatus(`Rendering ${tree.label}...`);

    try {
        vizPromise ??= instance();
        const viz = await vizPromise;
        const svg = viz.renderSVGElement(dot, { engine: 'dot' });
        svg.classList.add('verifast-execution-svg');

        const canvas = document.querySelector<HTMLElement>('#verifast-tree-canvas');
        canvas?.replaceChildren(svg);
        installVeriFastTreeInteraction(svg, nodesByGraphId);
        setTextContent('#verifast-tree-detail', tree.root.message);
        const successfulPaths = `${successCount} successful ${successCount === 1 ? 'path' : 'paths'}`;
        const failedPaths = `${failureCount} failed ${failureCount === 1 ? 'path' : 'paths'}`;
        const openPaths = `${pendingCount} open ${pendingCount === 1 ? 'path' : 'paths'}`;
        setVeriFastTreeStatus(
            `${tree.label}: ${nodeCount} nodes, ${successfulPaths}, ${failedPaths}, ${openPaths}.`
        );
    } catch (error) {
        document.querySelector('#verifast-tree-canvas')?.replaceChildren();
        setVeriFastTreeStatus(`Execution tree rendering failed: ${formatError(error)}`, true);
    }
}

/**
 * @brief Ergänzt die gerenderten Graphviz-Knoten um Auswahl, Detailanzeige und Diagnosesprung.
 * @param svg Von Viz.js erzeugtes SVG-Element.
 * @param nodesByGraphId Zuordnung zwischen SVG-Titeln und VeriFast-Knoten.
 */
function installVeriFastTreeInteraction(
    svg: SVGSVGElement,
    nodesByGraphId: Map<string, VeriFastExecutionNode>
): void {
    const groups = Array.from(svg.querySelectorAll<SVGGElement>('g.node'));

    /**
     * @brief Aktiviert einen Baumknoten und zeigt dessen vollständigen VeriFast-Schritt.
     * @param group Angeklickte oder per Tastatur aktivierte SVG-Knotengruppe.
     * @param node Zugehöriger dekodierter VeriFast-Knoten.
     */
    const activate = (group: SVGGElement, node: VeriFastExecutionNode): void => {
        for (const candidate of groups) {
            candidate.classList.toggle('is-selected', candidate === group);
        }
        setTextContent('#verifast-tree-detail', node.message);
        if (typeof node.sourceLine === 'number') {
            focusPseudo2SourceLine(node.sourceLine);
        } else if (node.kind === 'failure' && lastVeriFastResult) {
            focusFirstVeriFastDiagnostic(lastVeriFastResult);
        }
    };

    for (const group of groups) {
        const graphId = group.querySelector(':scope > title')?.textContent;
        const node = graphId ? nodesByGraphId.get(graphId) : undefined;
        if (!node) continue;

        group.setAttribute('role', 'button');
        group.setAttribute('tabindex', '0');
        group.setAttribute('aria-label', node.message);
        group.addEventListener('click', () => activate(group, node));
        group.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                activate(group, node);
            }
        });
    }
}

/**
 * @brief Zeigt eine Pseudo2-Zeile zur aktuell betrachteten Stelle im Editor.
 * @param sourceLine Einsbasierte Zeile des aktiven Monaco-Modells.
 * @param focusEditor Ob der Editor den Tastaturfokus uebernehmen soll.
 */
function focusPseudo2SourceLine(sourceLine: number, focusEditor = true): void {
    const location = programSource.location(sourceLine);
    openProgramFile(location.path);
    sourceLine = location.line;
    const editor = editorApp?.getEditor();
    const model = editor?.getModel();
    if (!editor || !model || sourceLine < 1 || sourceLine > model.getLineCount()) {
        return;
    }
    editor.setPosition({ lineNumber: sourceLine, column: 1 });
    editor.revealLineInCenter(sourceLine);
    if (focusEditor) editor.focus();
}

/**
 * @brief Setzt Auswahl, SVG, Details und gespeicherte Baumdaten auf einen definierten Leerzustand.
 * @param message Im Statusbereich anzuzeigender Grund.
 * @param error Aktiviert die Fehlerfarbe des Statusbereichs.
 */
function clearVeriFastExecutionTree(message: string, error = false): void {
    lastVeriFastExecutionTrees = [];
    lastVeriFastResult = undefined;
    const select = document.querySelector<HTMLSelectElement>('#verifast-tree-select');
    if (select) {
        const option = document.createElement('option');
        option.textContent = 'No execution tree';
        select.replaceChildren(option);
        select.disabled = true;
    }
    document.querySelector('#verifast-tree-canvas')?.replaceChildren();
    setTextContent('#verifast-tree-detail', '');
    setVeriFastTreeStatus(message, error);
}

/**
 * @brief Aktualisiert Text und Fehlerklasse des VeriFast-Baumstatus.
 * @param message Anzuzeigender Lade-, Erfolgs- oder Fehlertext.
 * @param error Aktiviert die visuelle Fehlerkennzeichnung.
 */
function setVeriFastTreeStatus(message: string, error = false): void {
    const status = document.querySelector<HTMLElement>('#verifast-tree-status');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-error', error);
}

/**
 * @brief Formatiert Compilererkennung, Kompilierung oder C-Programmlauf phasengerecht.
 *
 * Fehlende Compiler und Kompilierungsfehler erhalten eigene Überschriften. Bei
 * erfolgreichem Programmlauf wird ausschließlich die eigentliche Programmausgabe
 * samt `stderr` gezeigt; technische Erfolgszeilen werden unterdrückt. Nur Fehlerfälle
 * ergänzen Exitcode, Compilername und Timeoutstatus.
 *
 * @param result Strukturierte Antwort des C-Ausführungsendpunkts.
 * @return Für die C-Ausgabe geeigneter mehrzeiliger Text.
 */
function formatCExecutionResult(result: CExecutionApiResult): string {
    if (result.stage === 'compiler') {
        return `C compiler unavailable\n\n${result.stderr || result.error || 'No compiler was found.'}`;
    }

    if (result.stage === 'compile') {
        return [
            result.timedOut ? 'C compilation timed out' : 'C compilation failed',
            `Exit code: ${result.exitCode}`,
            '',
            result.stderr || result.stdout || 'No compiler diagnostic was produced.'
        ].join('\n');
    }

    const output = result.stdout.trim().length > 0 ? result.stdout.trimEnd() : '(no output)';
    const runtimeError = result.stderr.trim().length > 0 ? `\n\nstderr:\n${result.stderr.trimEnd()}` : '';
    if (result.ok) {
        return output + runtimeError;
    }

    return [
        result.timedOut ? 'C execution timed out' : 'C execution failed',
        `Exit code: ${result.exitCode}`,
        result.compiler ? `Compiler: ${result.compiler}` : undefined,
        '',
        output + runtimeError
    ].filter((line): line is string => line !== undefined).join('\n');
}

/**
 * @brief Wählt die für Pseudo2-Benutzer relevanten VeriFast-Diagnosen aus.
 *
 * Sobald abgebildete Pseudo2-Zeilen existieren, werden ausschließlich diese
 * Meldungen gezeigt. Andernfalls bleiben echte Fehler erhalten, reine Hinweise
 * werden zu einer verständlichen Statusmeldung zusammengefasst.
 *
 * @param result Strukturierte VeriFast-Antwort.
 * @return Formatierte Diagnosen oder eine eindeutige Meldung ohne Diagnose.
 */
function formatVeriFastDiagnostics(result: VeriFastApiResult): string {
    const errors = result.errors ?? [];
    if (errors.length === 0) {
        return result.ok
            ? 'No errors found.'
            : 'VeriFast failed, but no Pseudo2 diagnostic could be mapped.';
    }

    const mappedDiagnostics = errors.filter(error => typeof error.sourceLine === 'number');
    const diagnostics = mappedDiagnostics.length > 0
        ? mappedDiagnostics
        : errors.filter(error => error.kind === 'error');

    if (diagnostics.length === 0) {
        return 'VeriFast reported notes only. No Pseudo2 error line was mapped.';
    }

    return diagnostics.map(formatVeriFastDiagnostic).join('\n');
}

/**
 * @brief Formatiert genau eine VeriFast-Diagnose mit bevorzugter Pseudo2-Zeilennummer.
 * @param error Zu formatierender Fehler oder Hinweis.
 * @return Meldung mit Pseudo2-Zeile, sofern sie durch die Source-Map bekannt ist.
 */
function formatVeriFastDiagnostic(error: NonNullable<VeriFastApiResult['errors']>[number]): string {
    if (typeof error.sourceLine === 'number') {
        return `${error.kind}: ${programSource.label(error.sourceLine)}: ${error.message}`;
    }

    return `${error.kind}: ${error.message}`;
}

/**
 * @brief Positioniert und fokussiert Monaco auf der ersten abgebildeten VeriFast-Diagnose.
 * @param result VeriFast-Ergebnis mit optionalen Pseudo2-Quellzeilen.
 */
function focusFirstVeriFastDiagnostic(result: VeriFastApiResult): void {
    const line = result.errors?.find(error => typeof error.sourceLine === 'number')?.sourceLine;
    if (!line) {
        return;
    }

    focusPseudo2SourceLine(line);
}

/**
 * @brief Überträgt abgebildete VeriFast-Fehler als Monaco-Marker in das Pseudo2-Modell.
 *
 * Hinweise und nicht auf Pseudo2 abgebildete C-Meldungen werden nicht markiert.
 * Jede betroffene Pseudo2-Zeile erhält einen Fehlerbereich über ihre gesamte Länge.
 *
 * @param result VeriFast-Ergebnis mit strukturierter Source-Map-Zuordnung.
 */
function updateVeriFastEditorDiagnostics(result: VeriFastApiResult): void {
    for (const [path, model] of projectModels) {
      const markers = (result.errors ?? [])
        .filter(error => error.kind === 'error' && typeof error.sourceLine === 'number')
        .filter(error => programSource.location(error.sourceLine!).path === path)
        .map(error => {
            const lineNumber = programSource.location(error.sourceLine!).line;
            return {
                severity: monaco.MarkerSeverity.Error,
                message: error.message,
                startLineNumber: lineNumber,
                startColumn: 1,
                endLineNumber: lineNumber,
                endColumn: model.getLineMaxColumn(lineNumber)
            };
        });

      monaco.editor.setModelMarkers(model, 'verifast', markers);
    }
}

/** @brief Entfernt alle von VeriFast gesetzten Marker aus dem aktiven Monaco-Modell. */
function clearVeriFastEditorDiagnostics(): void {
    for (const model of projectModels.values()) {
        monaco.editor.setModelMarkers(model, 'verifast', []);
    }
}

/**
 * @brief Installiert und verwaltet zusätzliche Monaco-Dekorationen für Pseudo2-Tokens.
 *
 * Eine vorhandene Installation wird zuerst vollständig freigegeben. Für das aktive
 * Modell werden Schlüsselwörter, Zahlen, Strings, Zeichen und Kommentare zeilenweise
 * klassifiziert. Änderungen am Inhalt oder Modell berechnen die Dekorationen neu;
 * der gemeinsame Disposable entfernt Dekorationen und beide Ereignisabonnements.
 *
 * @param editor Zu erweiternde Monaco-Instanz oder `undefined` während des Lebenszykluswechsels.
 */
function installPseudo2KeywordDecorations(editor: monaco.editor.IStandaloneCodeEditor | undefined): void {
    keywordDecorationDisposable?.dispose();
    keywordDecorationDisposable = undefined;

    if (!editor) {
        return;
    }

    let decorationIds: string[] = [];
    const keywords = new Set([
        'as',
        'assert',
        'assume',
        'bool',
        'by',
        'close',
        'decreases',
        'do',
        'downto',
        'else',
        'ensures',
        'false',
        'for',
        'func',
        'if',
        'invariant',
        'leak',
        'MAX_Number',
        'Min_Number',
        'mod',
        'new',
        'null',
        'num',
        'open',
        'print',
        'requires',
        'result',
        'return',
        'string',
        'struct',
        'terminates',
        'this',
        'throw',
        'to',
        'true',
        'var',
        'length',
        'vf_array',
        'vf_bool',
        'vf_elem',
        'vf_field',
        'vf_in_bounds',
        'vf_integer',
        'vf_int',
        'vf_len',
        'vf_null',
        'vf_number',
        'vf_real',
        'vf_ratio',
        'vf_same',
        'vf_string',
        'vf_truthy',
        'vf_struct',
        'vf_undefined',
        'vf_value',
        'while'
    ]);

    /**
     * @brief Berechnet alle Pseudo2-Dekorationen des aktuellen Modells vollständig neu.
     *
     * Bei einem Modellwechsel ohne neues Modell werden bestehende Dekorationen
     * entfernt. Andernfalls sammelt die Funktion die Tokenbereiche jeder Zeile und
     * ersetzt sie atomar über `deltaDecorations`.
     */
    const updateDecorations = () => {
        const model = editor.getModel();
        if (!model) {
            decorationIds = editor.deltaDecorations(decorationIds, []);
            return;
        }

        const decorations: monaco.editor.IModelDeltaDecoration[] = [];
        let inBlockComment = false;
        for (let lineNumber = 1; lineNumber <= model.getLineCount(); lineNumber++) {
            const line = model.getLineContent(lineNumber);
            inBlockComment = collectPseudo2Decorations(line, lineNumber, keywords, decorations, inBlockComment);
        }

        decorationIds = editor.deltaDecorations(decorationIds, decorations);
    };

    updateDecorations();

    const contentDisposable = editor.onDidChangeModelContent(updateDecorations);
    const modelDisposable = editor.onDidChangeModel(updateDecorations);
    keywordDecorationDisposable = {
        dispose: () => {
            decorationIds = editor.deltaDecorations(decorationIds, []);
            contentDisposable.dispose();
            modelDisposable.dispose();
        }
    };
}

/**
 * @brief Erkennt hervorzuhebende Pseudo2-Tokens in genau einer Quelltextzeile.
 *
 * Der Scanner arbeitet von links nach rechts. Einzeilige Kommentare beenden die
 * Analyse der Zeile; Blockkommentare behalten ihren Zustand über Zeilengrenzen.
 * Strings und Zeichen berücksichtigen Escape-Sequenzen, Zahlen erlauben Dezimalpunkte
 * und Bezeichner werden nur bei einem Eintrag in der Schlüsselwortmenge markiert.
 * Alle Monaco-Spalten werden von null- auf einsbasiert umgerechnet.
 *
 * @param line Inhalt einer einzelnen Monaco-Modellzeile.
 * @param lineNumber Einsbasierte Zeilennummer im Editor.
 * @param keywords Menge aller hervorzuhebenden Pseudo2- und VeriFast-Schlüsselwörter.
 * @param decorations Zielsammlung, an die erkannte Monaco-Dekorationen angehängt werden.
 * @param inBlockComment Gibt an, ob die vorherige Zeile in einem Blockkommentar endete.
 * @returns `true`, wenn der Blockkommentar am Ende dieser Zeile noch offen ist.
 */
function collectPseudo2Decorations(
    line: string,
    lineNumber: number,
    keywords: Set<string>,
    decorations: monaco.editor.IModelDeltaDecoration[],
    inBlockComment: boolean
): boolean {
    let index = 0;

    /**
     * @brief Fügt für einen nullbasierten Zeichenbereich eine Monaco-Inline-Dekoration hinzu.
     * @param startIndex Nullbasierter Anfang einschließlich.
     * @param endIndex Nullbasiertes Ende ausschließlich.
     * @param inlineClassName CSS-Klasse der erkannten Tokenart.
     */
    const addDecoration = (startIndex: number, endIndex: number, inlineClassName: string) => {
        decorations.push({
            range: new monaco.Range(lineNumber, startIndex + 1, lineNumber, endIndex + 1),
            options: {
                inlineClassName
            }
        });
    };

    while (index < line.length) {
        const char = line[index];

        if (inBlockComment) {
            const closing = line.indexOf('*/', index);
            const end = closing === -1 ? line.length : closing + 2;
            addDecoration(index, end, 'pseudo2-comment-token');
            index = end;
            if (closing === -1) return true;
            inBlockComment = false;
            continue;
        }

        if (char === '/' && line[index + 1] === '*') {
            inBlockComment = true;
            continue;
        }

        if (char === '#' || (char === '/' && line[index + 1] === '/')) {
            addDecoration(index, line.length, 'pseudo2-comment-token');
            return false;
        }

        if (char === '"' || char === "'") {
            const quote = char;
            let end = index + 1;
            while (end < line.length) {
                if (line[end] === '\\') {
                    end += 2;
                    continue;
                }
                if (line[end] === quote) {
                    end++;
                    break;
                }
                end++;
            }
            addDecoration(index, Math.min(end, line.length), quote === "'" ? 'pseudo2-char-token' : 'pseudo2-string-token');
            index = Math.max(end, index + 1);
            continue;
        }

        if (/\d/.test(char)) {
            const start = index;
            index++;
            while (index < line.length && /[\d.]/.test(line[index])) {
                index++;
            }
            addDecoration(start, index, 'pseudo2-number-token');
            continue;
        }

        if (/[a-zA-Z_]/.test(char)) {
            const start = index;
            index++;
            while (index < line.length && /[\w]/.test(line[index])) {
                index++;
            }
            const word = line.slice(start, index);
            if (keywords.has(word)) {
                addDecoration(start, index, 'pseudo2-keyword-token');
            }
            continue;
        }

        index++;
    }
    return inBlockComment;
}

/**
 * @brief Liefert eine einmalig erzeugte, dateisystemunabhängige Pseudo2-Serviceinstanz.
 * @return Für alle Browser-Generierungen wiederverwendete Langium-Dienste.
 */
function getExecutionServices(): ReturnType<typeof createPseudo2Services> {
    executionServices ??= createPseudo2Services(EmptyFileSystem, { verificationCompletions: document.getElementById('c-view') !== null });
    return executionServices;
}

/**
 * @brief Parst und validiert Pseudo2-Quelltext in einem isolierten In-Memory-Dokument.
 *
 * Jede Ausführung erhält eine eindeutige URI, damit Langium keine älteren Dokumente
 * wiederverwendet. Der DocumentBuilder führt die vollständige Validierung aus.
 * Fehler werden mit einsbasierter Zeile und Spalte formatiert; ein AST wird nur bei
 * vollständig fehlerfreier Eingabe zurückgegeben.
 *
 * @return Validierter Programm-AST oder Liste aller Fehlerdiagnosen.
 */
async function parsePseudo2(): Promise<{
    /** @brief Validierter Programm-AST; bei mindestens einem Fehler bleibt er leer. */
    program?: Program;
    /** @brief Formatierte Langium-Fehlerdiagnosen mit Zeile und Spalte. */
    errors: string[]
}> {
    const services = getExecutionServices();
    const uri = URI.parse(`memory:/web-execute-${executionDocCounter++}.pseudo2`);
    const snapshot = webWorkspace.compile();
    const executionFile = webWorkspace.activeFile;
    const analysis = await analyzeWorkspace(services, snapshot, uri);
    const document = analysis.document;
    if (snapshot === webWorkspace.compile()) {
        programSource = snapshot;
        for (const [path, model] of projectModels) {
            monaco.editor.setModelMarkers(model, 'pseudo2-workspace', analysis.diagnostics.filter(diagnostic => diagnostic.path === path).map(diagnostic => ({
                severity: diagnostic.severity === 1 ? monaco.MarkerSeverity.Error : diagnostic.severity === 2 ? monaco.MarkerSeverity.Warning : monaco.MarkerSeverity.Info,
                message: getDiagnosticMessage(diagnostic),
                startLineNumber: diagnostic.range.start.line + 1, startColumn: diagnostic.range.start.character + 1,
                endLineNumber: diagnostic.range.end.line + 1, endColumn: diagnostic.range.end.character + 1
            })));
        }
    }
    const errors = analysis.diagnostics
        .filter(diagnostic => diagnostic.severity === 1)
        .map(diagnostic => {
            const line = diagnostic.range.start.line + 1;
            const character = diagnostic.range.start.character + 1;
            return `${diagnostic.path}:${line}, column ${character}: ${getDiagnosticMessage(diagnostic)}`;
        });

    if (errors.length > 0 || executionFile !== webWorkspace.activeFile || snapshot !== webWorkspace.compile()) {
        return { errors };
    }

    return {
        program: document.parseResult.value as Program,
        errors: []
    };
}

/**
 * @brief Wandelt beliebige JavaScript-Werte robust in sichtbaren Ausgabetext um.
 *
 * Strings bleiben unverändert, Error-Objekte behalten Name und Meldung, und
 * `undefined` wird ausdrücklich dargestellt. Für übrige Werte wird JSON bevorzugt;
 * zyklische oder nicht serialisierbare Werte fallen auf die Standardkonvertierung zurück.
 *
 * @param value Zu formatierender Laufzeit- oder Serverwert.
 * @return Lesbare Textdarstellung ohne auslösbare JSON-Ausnahme.
 */
function formatValue(value: unknown): string {
    if (typeof value === 'string') {
        return value;
    }
    if (value instanceof Error) {
        return `${value.name}: ${value.message}`;
    }
    if (value === undefined) {
        return 'undef';
    }

    try {
        return JSON.stringify(value) ?? String(value);
    } catch {
        return String(value);
    }
}

/**
 * @brief Formatiert einen unbekannten Fehlerwert für die Benutzeroberfläche.
 * @param error Gefangener JavaScript-Fehler oder beliebiger geworfener Wert.
 * @return Name und Meldung eines Errors, sonst die allgemeine Wertformatierung.
 */
function formatError(error: unknown): string {
    if (error instanceof Error) {
        return `${error.name}: ${error.message}`;
    }
    return formatValue(error);
}

/**
 * @brief Setzt sicher den Textinhalt des ersten Elements eines CSS-Selektors.
 * @param selector CSS-Selektor des Zielelements.
 * @param textContent Uninterpretiert einzusetzender Text; HTML wird nicht ausgewertet.
 */
function setTextContent(selector: string, textContent: string): void {
    const element = document.querySelector(selector);
    if (element) {
        element.textContent = textContent;
    }
}

/**
 * @brief Zeigt den aktuellen Speicher- oder Downloadstatus in der Werkzeugleiste.
 * @param textContent Anzuzeigende Erfolgs-, Abbruch- oder Fehlermeldung.
 */
function setSaveStatus(textContent: string): void {
    setTextContent('#save-status', textContent);
}

/**
 * @brief Löst einen Browserdownload für Textcode ohne File-System-Access-API aus.
 *
 * Erzeugt kurzzeitig Blob, Objekt-URL und unsichtbaren Link, startet dessen Download
 * programmatisch und gibt danach DOM-Knoten sowie Objekt-URL sofort wieder frei.
 *
 * @param code Vollständiger zu speichernder Quelltext.
 * @param fileName Vom Browser zu verwendender Downloadname.
 */
function downloadCode(code: string, fileName: string): void {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

/**
 * @brief Erkennt den standardisierten Benutzerabbruch eines Browser-Dateidialogs.
 * @param error Im Speichervorgang gefangener Fehlerwert.
 * @return `true` ausschließlich für eine DOMException mit Namen `AbortError`.
 */
function isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === 'AbortError';
}

/**
 * @brief Richtet den per Maus und Tastatur bedienbaren Splitter zwischen Editor und Ergebnis ein.
 *
 * Beide Bereiche behalten eine Mindestbreite. Pointerbewegungen verändern die rechte
 * Breite relativ zur Layoutkante; Pointerende persistiert das Verhältnis im Local
 * Storage. Doppelklick setzt die Standardbreite zurück. Pfeiltasten, Home und End
 * unterstützen barrierefreie Größenänderung, während Fensteränderungen das gespeicherte
 * Verhältnis beibehalten und Monaco nach jeder Anpassung neu layoutet wird.
 */
function installWorkspaceSplitter(): void {
    const layout = document.querySelector<HTMLElement>('.workspace-layout');
    const editor = layout?.querySelector<HTMLElement>(':scope > .editor-pane');
    const result = layout?.querySelector<HTMLElement>(':scope > .result-pane, :scope > .output-pane');
    if (!layout || !editor || !result) return;
    layout.querySelector('#workspace-splitter')?.remove();
    const ratio = readStoredResultPaneRatio() || DEFAULT_RESULT_PANE_WIDTH / Math.max(900, layout.clientWidth);
    installPaneLayout(layout, [editor, result], {
        storageKey: `pseudo2.panes.web.${location.pathname}.v1`, ratios: [1 - ratio, ratio],
        minSizes: [MIN_WORKSPACE_PANE_WIDTH, MIN_WORKSPACE_PANE_WIDTH], stackAt: 900,
        collapsible: [{ index: 1, id: 'result', label: 'Ergebnis' }], fullscreenEditor: editor,
        fullscreenOutput: { source: document.querySelector<HTMLElement>('#exespan')! },
        onResize: () => requestAnimationFrame(layoutEditorToPane)
    });
    document.querySelectorAll<HTMLElement>('.output-pane').forEach((pane, index) => {
        installSectionResizers(pane, `pseudo2.sections.${location.pathname}.${index}`);
    });
}

/**
 * @brief Passt Monacos interne Renderfläche an die aktuelle Größe des Editorbereichs an.
 */
function layoutEditorToPane(): void {
    const editor = editorApp?.getEditor();
    const container = document.querySelector<HTMLElement>('#monaco-editor-root');
    if (!editor || !container) return;
    editor.layout({
        width: container.clientWidth,
        height: container.clientHeight
    });
}

/**
 * @brief Liest ein gültiges Größenverhältnis des Ergebnisbereichs aus dem Local Storage.
 * @return Wert strikt zwischen 0 und 1 oder 0 bei fehlenden, ungültigen oder gesperrten Daten.
 */
function readStoredResultPaneRatio(): number {
    try {
        const stored = Number(localStorage.getItem(RESULT_PANE_RATIO_KEY));
        return Number.isFinite(stored) && stored > 0 && stored < 1 ? stored : 0;
    } catch {
        return 0;
    }
}


/**
 * @brief Initialisiert die Interaktion der vollständigen Pseudo2-Workbench.
 *
 * Installiert zuerst den Splitter und bindet danach alle Buttons, Tabs und die
 * Graphauswahl an ihre fachlichen Aktionen. Die anfänglichen C- und VeriFast-
 * Ausgabefelder werden geleert. Initialisierungsfehler werden abgefangen und in
 * der Browserkonsole protokolliert, damit das Modul den Seitenstart nicht abbricht.
 */
export const runDsl = async () => {
    try {
        setTextContent('#language-version', `v${PSEUDO2_VERSION}`);
        const shell = document.querySelector<HTMLElement>('.app-shell');
        if (shell) installCompactEditorHeader(shell);
        installWorkspaceSplitter();
        const watches = document.querySelector<HTMLDetailsElement>('#debug-watches');
        if (watches) debugWatches = createDebugWatchPanel(watches, () => getExecutionServices().Pseudo2.parser.LangiumParser);
        editBreakpoint = createDebugBreakpointDialog(() => getExecutionServices().Pseudo2.parser.LangiumParser);
        const breakpointPanel = document.querySelector<HTMLDetailsElement>('#debug-breakpoints');
        if (breakpointPanel) {
            renderBreakpointList = createBreakpointPanel(breakpointPanel, {
                jump: line => focusPseudo2SourceLine(programSource.programLine(webWorkspace.activeFile, line)),
                edit(line) {
                    const editor = editorApp?.getEditor();
                    if (editor) openBreakpointCondition(editor, line);
                },
                toggle(line, enabled) {
                    const editor = editorApp?.getEditor();
                    const point = getBreakpointRows(editor).find(point => point.line === line);
                    if (editor && point) setBreakpoint(editor, line, { enabled, condition: point.condition });
                },
                remove(line) {
                    const editor = editorApp?.getEditor();
                    if (editor) setBreakpoint(editor, line);
                }
            });
            renderBreakpointList([]);
        }
        document.querySelector('#button-start')?.addEventListener('click', startEditor);
        document.querySelector('#button-dispose')?.addEventListener('click', disposeEditor);
        document.querySelector('#button-summary')?.addEventListener('click', updateSummary);
        document.querySelector('#button-code')?.addEventListener('click', updateCode);
        document.querySelector('#button-save')?.addEventListener('click', saveCurrentCode);
        document.querySelector('#button-execute')?.addEventListener('click', updateExecution);
        document.querySelector('#button-debug')?.addEventListener('click', () => openDebugPanel());
        document.querySelector('#debug-start')?.addEventListener('click', () => void startDebugExecution());
        document.querySelector('#debug-restart')?.addEventListener('click', () => {
            if (debugSession && !debugPreparing) {
                openProgramFile(debugEntryFile);
                void startDebugExecution();
            }
        });
        document.querySelector('#debug-pause')?.addEventListener('click', () => {
            if (!debugSession || debugPaused || debugPauseRequested) return;
            debugPauseRequested = true;
            setTextContent('#debug-status', 'Pause wird angefordert ...');
            updateDebugControls();
            debugSession.pause();
        });
        document.querySelector('#debug-continue')?.addEventListener('click', () => resumeDebug('continue'));
        document.querySelector('#debug-step')?.addEventListener('click', () => resumeDebug('step'));
        document.querySelector('#debug-over')?.addEventListener('click', () => resumeDebug('over'));
        document.querySelector('#debug-out')?.addEventListener('click', () => resumeDebug('out'));
        document.querySelector('#debug-condition')?.addEventListener('click', () => {
            const editor = editorApp?.getEditor();
            const line = editor?.getPosition()?.lineNumber;
            if (editor && line) openBreakpointCondition(editor, line);
        });
        document.querySelector('#debug-stop')?.addEventListener('click', () => {
            if (debugPreparing) {
                cancelDebugSession();
                setTextContent('#debug-status', 'Debug-Lauf gestoppt.');
            } else {
                debugSession?.stop();
            }
        });
        installDebugShortcuts(() => editorApp?.getEditor()?.hasTextFocus() === true, () => openDebugPanel(false), () => {
            const editor = editorApp?.getEditor(), line = editor?.getPosition()?.lineNumber;
            if (editor && line) setBreakpoint(editor, line, getBreakpointRows(editor).some(point => point.line === line) ? undefined : { enabled: true });
        });
        document.querySelector('#button-generate-c')?.addEventListener('click', updateCGeneration);
        document.querySelector('#c-mode-select')?.addEventListener('change', () => void changeCGeneratorMode());
        document.querySelector('#button-run-c')?.addEventListener('click', runCFromWeb);
        document.querySelector('#button-save-c')?.addEventListener('click', saveCurrentCCode);
        document.querySelector('#button-run-verifast')?.addEventListener('click', runVeriFastFromWeb);
        document.querySelector('#button-view-javascript')?.addEventListener('click', () => void showResultView('javascript'));
        document.querySelector('#button-view-c')?.addEventListener('click', () => void showResultView('c'));
        document.querySelector('#button-view-graphs')?.addEventListener('click', () => void showResultView('graphs'));
        document.querySelector('#button-generate-graphs')?.addEventListener('click', () => void updateGraphvizArtifacts());
        document.querySelector('#graph-select')?.addEventListener('change', () => void renderSelectedGraph());
        document.querySelector('#verifast-tree-select')?.addEventListener(
            'change',
            () => void renderSelectedVeriFastExecutionTree()
        );
        setTextContent('#verifastspan', '');
        setTextContent('#c-outputspan', '');
        clearVeriFastExecutionTree('Verify the generated C code to display its execution tree.');
        updateDebugControls();

    } catch (e) {
        console.error(e);
    }
};

/** @brief Öffentlicher, fachlich benannter Alias zum Starten der Pseudo2-Workbench. */
export const runPseudo2 = runDsl;


