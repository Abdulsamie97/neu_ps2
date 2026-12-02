/**
 * @file editor-menu-actions.ts
 * @brief Fuehrt Menueaktionen direkt auf virtuellen Monaco-Modellen aus.
 * @author Abdul
 */
import * as monaco from '@codingame/monaco-vscode-editor-api';
import type { EditorEditCommand } from 'pseudo2-language/browser/editor-shortcuts';
import { toggleLineComments } from './line-comments.js';

/**
 * Benoetigt keinen VS-Code-Dateidienst fuer die ausschliesslich im Browser
 * gespeicherten Workspace-Dateien. Auswahl und Aenderungen verwenden Monaco-APIs;
 * Undo/Redo bleiben im jeweiligen Modell. Clipboardzugriffe benoetigen eine
 * Browserfreigabe und duerfen kein inzwischen gewechseltes Dokument bearbeiten.
 * @param editor Aktueller Pseudo2-Editor mit eigenem Modell je Projektdatei.
 * @param command Ueber die gemeinsame Menueleiste ausgewaehlte Standardaktion.
 */
export async function executeMonacoEdit(editor: monaco.editor.IStandaloneCodeEditor, command: EditorEditCommand): Promise<void> {
    const model = editor.getModel(); const selection = editor.getSelection();
    if (!model || !selection) return;
    editor.focus();
    if (command === 'selectAll') { editor.setSelection(model.getFullModelRange()); return; }
    if (command === 'selectLine') {
        const line = selection.positionLineNumber;
        editor.setSelection(new monaco.Range(line, 1, line < model.getLineCount() ? line + 1 : line,
            line < model.getLineCount() ? 1 : model.getLineMaxColumn(line)));
        return;
    }
    if (editor.getOption(monaco.editor.EditorOption.readOnly) && command !== 'copy') return;
    if (command === 'toggleComment') { toggleLineComments(editor); return; }
    if (command === 'undo') { await model.undo(); return; }
    if (command === 'redo') { await model.redo(); return; }
    const version = model.getVersionId();
    let range: monaco.IRange = selection;
    let text = '';
    if (command === 'copy' || command === 'cut') {
        if (selection.isEmpty()) {
            const line = selection.positionLineNumber;
            range = new monaco.Range(line, 1, line < model.getLineCount() ? line + 1 : line,
                line < model.getLineCount() ? 1 : model.getLineMaxColumn(line));
        }
        if (!navigator.clipboard?.writeText) throw new Error('Bitte Strg/Cmd+C oder Strg/Cmd+X direkt im Editor verwenden.');
        await navigator.clipboard.writeText(model.getValueInRange(range));
        if (command === 'copy') return;
    } else {
        if (!navigator.clipboard?.readText) throw new Error('Bitte Strg/Cmd+V direkt im Editor verwenden.');
        text = await navigator.clipboard.readText();
    }
    if (editor.getModel() !== model || model.getVersionId() !== version) throw new Error('Der Editor wurde inzwischen ge\u00e4ndert. Bitte die Aktion erneut ausf\u00fchren.');
    editor.pushUndoStop(); editor.executeEdits('pseudo2.menu', [{ range, text }]); editor.pushUndoStop();
}
