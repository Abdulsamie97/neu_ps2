/**
 * @file workspace-filesystem.ts
 * @brief Macht virtuelle Projektdateien fuer die Monaco-/VS-Code-Dienste lesbar.
 * @author Abdul
 */
import { RegisteredFileSystemProvider, RegisteredMemoryFile, registerFileSystemOverlay } from '@codingame/monaco-vscode-files-service-override';
import { Uri, type IDisposable } from '@codingame/monaco-vscode-editor-api';
import type { Pseudo2Workspace } from 'pseudo2-language';

/** Interne leere Editorressource; sie gehoert nie zu den exportierten Projektdateien. */
export const EMPTY_WORKSPACE_EDITOR_URI = Uri.parse('file:///pseudo2-internal/empty.pseudo2');

/**
 * Registriert ausschliesslich In-Memory-Dateien, keine Zugriffe auf lokale Pfade.
 * Der Provider bleibt auch bei geschlossenen Reitern und gestopptem Editor aktiv,
 * da die globalen VS-Code-Dienste Modell-/Editorhistorien spaeter wieder aufloesen.
 * Quelldateien und Dateigroessen werden bei Workspace-Aenderungen synchronisiert.
 * @returns Gemeinsame Freigabe fuer den Besitzer der Browser-Services.
 */
export function registerWorkspaceFileSystem(workspace: Pseudo2Workspace): () => void {
    const provider = new RegisteredFileSystemProvider(false);
    const overlay = registerFileSystemOverlay(1, provider);
    const empty = provider.registerFile(new RegisteredMemoryFile(EMPTY_WORKSPACE_EDITOR_URI, ''));
    const files = new Map<string, { file: RegisteredMemoryFile; source: string; registration: IDisposable }>();
    const encoder = new TextEncoder();
    const sync = () => {
        for (const [path, source] of Object.entries(workspace.files)) {
            const previous = files.get(path);
            if (!previous) {
                const file = new RegisteredMemoryFile(Uri.from({ scheme: 'file', path: `/workspace/${path}` }), source);
                files.set(path, { file, source, registration: provider.registerFile(file) });
            } else if (source !== previous.source) {
                previous.source = source; void previous.file.write(encoder.encode(source));
            }
        }
        for (const [path, file] of files) if (!Object.hasOwn(workspace.files, path)) { file.registration.dispose(); files.delete(path); }
    };
    sync();
    const unsubscribe = workspace.subscribe(sync);
    return () => { unsubscribe(); overlay.dispose(); empty.dispose(); files.forEach(file => file.registration.dispose()); provider.dispose(); };
}
