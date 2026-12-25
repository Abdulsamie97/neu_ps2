/**
 * @file main.ts
 * @brief Steuert den vollstaendig lokalen Pseudo2-Einzeldatei-Runner.
 *
 * Die Datei verbindet den leichten Browsereditor mit den gemeinsamen Langium-
 * Diensten, dem JavaScript-Generator und dem Pretty-Printer. Generierter Code
 * wird in einem kurzlebigen Web Worker ausgefuehrt, damit Endlosschleifen die
 * Oberflaeche nicht dauerhaft blockieren.
 *
 * @author Abdul
 */

import { AstUtils, EmptyFileSystem, TextDocument, URI } from 'langium';
import { StandaloneCodeEditor } from './code-editor.js';
import {
  analyzeWorkspace,
  collectStructFieldNames,
  collectVariableDefinitions,
  createDebugBreakpointBinder,
  createPseudo2Services,
  executeObservedJavaScript,
  generatePrettyPseudo2,
  generateProgram,
  getDiagnosticMessage,
  getLineCommentEdits,
  MAX_TRACE_STEPS,
  PSEUDO2_VERSION,
  Pseudo2GeneratorContext,
  Pseudo2Workspace,
  startObservedDebug,
  type BrowserDebugSession,
  type DebugFrame,
  type ExecutionStep,
  type ObservedExecutionResult,
  type PausedExecutionStep,
  type Program,
  type VariableDefinition,
  type VariableValue
} from 'pseudo2-language';
import { mountWorkspaceView } from 'pseudo2-language/browser/workspace-view';
import { installCompactEditorHeader } from 'pseudo2-language/browser/editor-header';
import { installPaneLayout } from 'pseudo2-language/browser/pane-layout';
import { createDebugValueElement } from 'pseudo2-language/browser/debug-value-view';
import { createDebugWatchPanel } from 'pseudo2-language/browser/debug-watch-panel';
import { createDebugBreakpointDialog } from 'pseudo2-language/browser/debug-breakpoint-dialog';
import { installDebugShortcuts } from 'pseudo2-language/browser/debug-shortcuts';
import { executeTextareaEdit, installTextareaEditorShortcuts, refreshTextareaSearch, RUN_EDITOR_SHORTCUT } from 'pseudo2-language/browser/editor-shortcuts';
import {
  createBreakpointPanel, loadBreakpointDraft, rebaseTextareaBreakpoints, saveBreakpointDraft,
  type BreakpointSettings, type EditorBreakpoint
} from 'pseudo2-language/browser/debug-breakpoints';

/** Auswaehlbare Bereiche des Ergebnisfensters. */
type ResultTab = 'output' | 'debug' | 'trace' | 'javascript' | 'diagnostics' | 'pretty';

/** Normalisierte Diagnose fuer die browserseitige Darstellung. */
interface StandaloneDiagnostic {
  /** Datei innerhalb des virtuellen Workspaces. */
  path?: string;
  /** Fehler, Warnung oder informative Meldung. */
  kind: 'Fehler' | 'Warnung' | 'Hinweis';
  /** Einsbasierte Quellzeile. */
  line: number;
  /** Einsbasierte Quellspalte. */
  column: number;
  /** Einsbasierte Endzeile des exklusiven Diagnosebereichs. */
  endLine: number;
  /** Einsbasierte Endspalte des exklusiven Diagnosebereichs. */
  endColumn: number;
  /** Von Parser, Linker oder Validator gelieferter Meldungstext. */
  message: string;
}

/** In absolute Zeichenpositionen umgerechneter Diagnosebereich. */
interface DiagnosticOffsetRange {
  /** Zugehoerige normalisierte Langium-Diagnose. */
  diagnostic: StandaloneDiagnostic;
  /** Stabiler Verweis auf die Meldung in der aktuellen Diagnoseliste. */
  diagnosticIndex: number;
  /** Inklusiver Beginn innerhalb des gesamten Quelltexts. */
  start: number;
  /** Exklusives Ende innerhalb des gesamten Quelltexts. */
  end: number;
}

/** Ergebnis eines vollstaendigen Parse- und Validierungslaufs. */
interface AnalysisResult {
  /** Gelinkter AST; bei mindestens einem Fehler nicht vorhanden. */
  program?: Program;
  /** Alle vom Langium-Dokument gemeldeten Diagnosen. */
  diagnostics: StandaloneDiagnostic[];
  /** Deklarationen aller globalen und lokalen Pseudo2-Variablen. */
  variables: VariableDefinition[];
}

/** Einfuegbarer Vorschlag aus Langium oder der Schluesselwortliste. */
interface CompletionSuggestion {
  label: string;
  insertText: string;
}

/** Standardprogramm, das die wichtigsten lokalen Funktionen sofort demonstriert. */
const DEFAULT_SOURCE = `func square(value)
    return value * value

var values = [1, 2, 3, 4]
for i=1 to 4
    print square(values[i])
`;

/** Wartezeit zwischen letzter Eingabe und automatischer Langium-Validierung. */
const LIVE_VALIDATION_DELAY_MS = 450;
/** Verzoegerung fuer die automatische Vervollstaendigung beim Tippen. */
const COMPLETION_DELAY_MS = 120;

/** Pseudo2-Schluesselwoerter und Spezifikationsbezeichner fuer das lokale Highlighting. */
const KEYWORDS = new Set([
  'as', 'assert', 'assume', 'bool', 'by', 'close', 'decreases', 'do', 'downto',
  'else', 'end', 'ensures', 'false', 'for', 'func', 'if', 'import', 'INT_MAX', 'INT_MIN', 'invariant',
  'leak', 'length', 'MAX_Number', 'Min_Number', 'mod', 'new', 'null', 'num', 'open', 'print', 'requires', 'result',
  'return', 'string', 'struct', 'terminates', 'this', 'throw', 'to', 'true', 'undef', 'undefined',
  'var', 'while'
]);

/** Laengere Operatoren muessen vor ihren Praefixen erkannt werden. */
const OPERATORS = ['&*&', '!=', '<=', '>=', '==', '&&', '||', '..', '++', '--', '+=', '-=', '*=', '/=', '+', '-', '*', '/', '%', '^', '<', '>', '=', '!', '?', ':', '.', ',', '(', ')', '[', ']', '{', '}'];

/** Einmalig erzeugte, dateisystemunabhaengige Pseudo2-Dienste. */
const services = createPseudo2Services(EmptyFileSystem, { verificationCompletions: false });
/** Eindeutiger Zaehler fuer unabhaengige In-Memory-Dokumente. */
let documentCounter = 0;
/** Aktuell sichtbare Ergebnisansicht. */
let activeResultTab: ResultTab = 'output';
/** Diagnosen, deren Bereiche aktuell im Editor markiert werden. */
let editorDiagnostics: StandaloneDiagnostic[] = [];
/** Diagnose, die gerade als Tooltip an der Quelltextstelle angezeigt wird. */
let activeEditorDiagnostic: StandaloneDiagnostic | undefined;
/** Kurze Schliessverzoegerung erlaubt den Wechsel von der Markierung zum Tooltip. */
let diagnosticHideTimer: number | undefined;
/** Sichtbare Textfragmente mit Diagnosemarkierung, nach jedem Rendering erneuert. */
let diagnosticMarkers: HTMLElement[] = [];
/** Versionsnummer des Editorinhalts zum Verwerfen veralteter Analyseergebnisse. */
let sourceRevision = 0;
/** Noch nicht gestarteter Zeitgeber der Live-Validierung. */
let liveValidationTimer: number | undefined;
/** Noch nicht gestartete Vervollstaendigung und ihre sichtbaren Vorschlaege. */
let completionTimer: number | undefined;
let completionRequest = 0;
let completionSuggestions: CompletionSuggestion[] = [];
let selectedCompletion = 0;
let completionStart = 0;
let completionEnd = 0;
let suppressNextCompletion = false;
/** Editorversion, deren Werte zuletzt erfolgreich ausgefuehrt wurden. */
let executedRevision = -1;
/** Gespeicherte Schritte und Endwerte des letzten ausdruecklichen Trace-Laufs. */
let traceSteps: ExecutionStep[] = [];
let traceOutput: string[] = [];
let traceDefinitions: VariableDefinition[] = [];
let traceFinalValues = new Map<string, VariableValue>();
let traceError: string | undefined;
let traceTruncated = false;
let selectedTraceStep = 0;
let activeTraceLine: number | undefined;
/** Vom Benutzer gesetzte Haltepunkte und der aktuelle Worker-Debug-Lauf. */
const BREAKPOINT_DRAFT_KEY = 'pseudo2.debug.breakpoints.standalone';
const breakpoints = new Map<number, BreakpointSettings>();
let breakpointSource = DEFAULT_SOURCE;
let bindBreakpoint: ReturnType<typeof createDebugBreakpointBinder> | undefined;
let debugSession: BrowserDebugSession | undefined;
let debugPaused: PausedExecutionStep | undefined;
let debugPauseRequested = false;
let debugRestartRequested = false;
let debugOutput: string[] = [];
const expandedDebugValues = new Set<string>();
let actionInProgress = false;
/** Letzter Inhalt jeder Ergebnisansicht. */
const resultValues: Record<ResultTab, string> = {
  output: 'Noch nicht ausgef\u00fchrt.',
  debug: 'Noch kein Debug-Lauf gestartet.',
  trace: 'Noch kein Trace aufgezeichnet.',
  javascript: 'Noch nicht generiert.',
  diagnostics: 'Noch nicht validiert.',
  pretty: 'Noch nicht erzeugt.'
};

const sourceEditor = requireElement<HTMLTextAreaElement>('#source-editor');
let codeEditor: StandaloneCodeEditor | undefined;
const focusSource = () => codeEditor ? codeEditor.focus() : sourceEditor.focus();
const sourceFocused = () => !!codeEditor?.hasFocus() || document.activeElement === sourceEditor;
/** Projekt und Dateizustaende bleiben von der gerade sichtbaren Textarea getrennt. */
let workspace: Pseudo2Workspace;
let programSource: ReturnType<Pseudo2Workspace['compile']>;
let projectDiagnostics: StandaloneDiagnostic[] = [];
let displayedFile = '';
/** Verhindert, dass ein Debug-/Trace-Sprung wie ein neues Ausfuehrungsziel behandelt wird. */
let navigatingProgramSource = false;
/** Ohne offenen Dateireiter gibt es kein ausfuehrbares Editorziel. */
let editorTabOpen = true;
const fileBreakpoints = new Map<string, EditorBreakpoint[]>();
const fileViews = new Map<string, { start: number; end: number; top: number; left: number }>();
const fileSources = new Map<string, string>();
const highlightLayer = requireElement<HTMLElement>('#highlight-layer');
const lineNumbers = requireElement<HTMLElement>('#line-numbers');
const traceLineHighlight = requireElement<HTMLElement>('#trace-line-highlight');
const resultContent = requireElement<HTMLElement>('#result-content');
const sourceStatus = requireElement<HTMLElement>('#source-status');
const editorDiagnostic = requireElement<HTMLElement>('#editor-diagnostic');
const editorDiagnosticKind = requireElement<HTMLElement>('#editor-diagnostic-kind');
const editorDiagnosticLocation = requireElement<HTMLElement>('#editor-diagnostic-location');
const editorDiagnosticText = requireElement<HTMLElement>('#editor-diagnostic-text');
const editorStack = requireElement<HTMLElement>('.editor-stack');
const completionList = requireElement<HTMLElement>('#completion-list');
const variableList = requireElement<HTMLElement>('#variable-list');
const debugWatches = createDebugWatchPanel(requireElement<HTMLDetailsElement>('#debug-watches'), () => services.Pseudo2.parser.LangiumParser);
const editBreakpoint = createDebugBreakpointDialog(() => services.Pseudo2.parser.LangiumParser);
const renderBreakpointList = createBreakpointPanel(requireElement<HTMLDetailsElement>('#debug-breakpoints'), {
  jump: line => revealSourceLine(programSource.programLine(workspace.activeFile, line)),
  edit: openBreakpointCondition,
  toggle(line, enabled) {
    const point = breakpoints.get(line);
    if (point) setBreakpoint(line, { ...point, enabled });
  },
  remove: line => setBreakpoint(line)
});
const languageVersion = requireElement<HTMLElement>('#language-version');
const traceControls = requireElement<HTMLElement>('#trace-controls');
const tracePosition = requireElement<HTMLInputElement>('#trace-position');
const tracePrevious = requireElement<HTMLButtonElement>('#trace-previous');
const traceNext = requireElement<HTMLButtonElement>('#trace-next');
const traceCounter = requireElement<HTMLElement>('#trace-counter');
const debugControls = requireElement<HTMLElement>('#debug-controls');
const debugStart = requireElement<HTMLButtonElement>('#debug-start');
const debugRestart = requireElement<HTMLButtonElement>('#debug-restart');
const debugPause = requireElement<HTMLButtonElement>('#debug-pause');
const debugContinue = requireElement<HTMLButtonElement>('#debug-continue');
const debugStep = requireElement<HTMLButtonElement>('#debug-step');
const debugOver = requireElement<HTMLButtonElement>('#debug-over');
const debugOut = requireElement<HTMLButtonElement>('#debug-out');
const debugStop = requireElement<HTMLButtonElement>('#debug-stop');
const debugPosition = requireElement<HTMLElement>('#debug-position');
const actionButtons = document.querySelectorAll<HTMLButtonElement>('.toolbar-actions button:not(#debug-button)');

/**
 * Sucht ein zwingend benoetigtes DOM-Element und beendet die Initialisierung bei
 * einer unvollstaendigen HTML-Vorlage mit einer eindeutigen Fehlermeldung.
 *
 * @param selector CSS-Selektor des erwarteten Elements.
 * @returns Gefundenes Element im angeforderten Typ.
 */
function requireElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Required element is missing: ${selector}`);
  }
  return element;
}

/**
 * Parst, linkt und validiert den aktuellen Workspace mit denselben Diensten wie
 * CLI und Workbench. Ein Programm-AST wird nur zurueckgegeben, wenn keine
 * Fehlerdiagnose vorliegt; Warnungen blockieren Generatoren und Ausfuehrung nicht.
 *
 * @param includeProgram Legt fest, ob der AST fuer einen anschliessenden Generator erhalten bleibt.
 * @returns Gelinkter AST und normalisierte Diagnosen.
 */
async function analyzeSource(includeProgram = true): Promise<AnalysisResult> {
  if (workspace.compile().text.trim().length === 0) {
    return {
      diagnostics: [{
        kind: 'Fehler',
        line: 1,
        column: 1,
        endLine: 1,
        endColumn: 1,
        message: 'Der Quelltext ist leer.'
      }],
      variables: []
    };
  }

  const snapshot = workspace.compile();
  const uri = URI.parse(`memory:/standalone-${documentCounter++}.pseudo2`);
  const analysis = await analyzeWorkspace(services, snapshot, uri);
  const document = analysis.document;
  if (snapshot === workspace.compile()) programSource = snapshot;
  const diagnostics = analysis.diagnostics.map(diagnostic => ({
    path: diagnostic.path,
    kind: diagnostic.severity === 1 ? 'Fehler' as const
      : diagnostic.severity === 2 ? 'Warnung' as const
        : 'Hinweis' as const,
    line: diagnostic.range.start.line + 1,
    column: diagnostic.range.start.character + 1,
    endLine: diagnostic.range.end.line + 1,
    endColumn: diagnostic.range.end.character + 1,
    message: getDiagnosticMessage(diagnostic)
  }));

  const program = document.parseResult.value as Program;
  const variables = collectVariableDefinitions(program);
  const result: AnalysisResult = diagnostics.some(diagnostic => diagnostic.kind === 'Fehler')
    ? { diagnostics, variables }
    : {
        program: includeProgram ? program : undefined,
        diagnostics,
        variables
      };

  return result;
}

/**
 * Fuehrt die Analyse des aktuellen Editors aus und aktualisiert Diagnosefenster
 * sowie Statuszeile. Fehler aktivieren automatisch die Diagnoseansicht.
 *
 * @returns Analyseergebnis des aktuellen Editorinhalts.
 */
async function analyzeCurrentSource(): Promise<AnalysisResult> {
  if (!editorTabOpen) return { diagnostics: [], variables: [] };
  cancelLiveValidation();
  const revision = sourceRevision;
  const snapshot = workspace.compile();
  const executionFile = workspace.activeFile;
  setStatus('Validierung l\u00e4uft ...');
  const analysis = await analyzeSource();
  if (revision !== sourceRevision || snapshot !== workspace.compile() || executionFile !== workspace.activeFile) return { diagnostics: [], variables: [] };
  presentAnalysis(analysis, true);
  return analysis;
}

/**
 * Uebernimmt ein Analyseergebnis in Diagnose-Tab, Editor und Statuszeile. Die
 * Live-Validierung darf Fehler markieren, ohne dabei die aktuelle Ausgabeansicht
 * zu verlassen; explizite Aktionen koennen dagegen zum Diagnose-Tab wechseln.
 *
 * @param analysis Anzuzeigendes Langium-Analyseergebnis.
 * @param revealErrors Aktiviert bei Fehlern automatisch den Diagnose-Tab.
 */
function presentAnalysis(analysis: AnalysisResult, revealErrors: boolean): void {
  resultValues.diagnostics = formatDiagnostics(analysis.diagnostics);
  projectDiagnostics = analysis.diagnostics;
  setEditorDiagnostics(projectDiagnostics.filter(diagnostic => !diagnostic.path || diagnostic.path === workspace.activeFile));
  if (!debugSession && executedRevision !== sourceRevision) {
    showVariables(analysis.variables);
  }

  const errorCount = analysis.diagnostics.filter(diagnostic => diagnostic.kind === 'Fehler').length;
  const warningCount = analysis.diagnostics.filter(diagnostic => diagnostic.kind === 'Warnung').length;
  if (errorCount > 0) {
    setStatus(`${errorCount} Fehler`, 'error');
    if (revealErrors) {
      showResultTab('diagnostics');
    } else if (activeResultTab === 'diagnostics') {
      showResultTab('diagnostics');
    }
  } else {
    const message = warningCount > 0
      ? `G\u00fcltig, ${warningCount} Warnung(en)`
      : 'G\u00fcltig';
    setStatus(message, 'success');
    if (activeResultTab === 'diagnostics') {
      showResultTab('diagnostics');
    }
  }
}

/**
 * Plant eine nicht blockierende Validierung des aktuellen Editorstands. Jede
 * weitere Eingabe ersetzt den Zeitgeber und macht bereits laufende Ergebnisse
 * anhand der Revisionsnummer wirkungslos.
 */
function scheduleLiveValidation(): void {
  cancelLiveValidation();
  if (!editorTabOpen) return;
  const revision = sourceRevision;
  const source = sourceEditor.value;
  liveValidationTimer = window.setTimeout(() => {
    liveValidationTimer = undefined;
    void validateSourceInBackground(source, revision);
  }, LIVE_VALIDATION_DELAY_MS);
}

/** Entfernt einen noch nicht gestarteten Zeitgeber der Live-Validierung. */
function cancelLiveValidation(): void {
  if (liveValidationTimer !== undefined) {
    window.clearTimeout(liveValidationTimer);
    liveValidationTimer = undefined;
  }
}

/**
 * Validiert einen zuvor erfassten Editorstand und zeigt das Ergebnis nur dann,
 * wenn seit dem Start keine weitere Eingabe erfolgt ist.
 */
async function validateSourceInBackground(source: string, revision: number): Promise<void> {
  try {
    const analysis = await analyzeSource(false);
    if (revision !== sourceRevision || source !== sourceEditor.value) {
      return;
    }
    presentAnalysis(analysis, false);
  } catch (error) {
    if (revision !== sourceRevision) {
      return;
    }
    const message = error instanceof Error ? error.message : String(error);
    setStatus(`Validierung fehlgeschlagen: ${message}`, 'error');
  }
}

/**
 * Wandelt strukturierte Diagnosen in eine zeilenorientierte, kopierbare Ausgabe
 * um. Bei einem fehlerfreien Dokument wird eine ausdrueckliche Erfolgsmeldung erzeugt.
 *
 * @param diagnostics Zu formatierende Parser- und Validatormeldungen.
 * @returns Mehrzeilige Diagnoseausgabe.
 */
function formatDiagnostics(diagnostics: StandaloneDiagnostic[]): string {
  if (diagnostics.length === 0) {
    return 'Keine Fehler oder Warnungen.';
  }

  return diagnostics
    .map(diagnostic => `${diagnostic.kind}: ${diagnostic.path ?? workspace.activeFile}:${diagnostic.line}, Spalte ${diagnostic.column}: ${diagnostic.message}`)
    .join('\n');
}

/**
 * Ersetzt die Editor-Diagnosen und rendert ihre Markierungen neu. Meldungen
 * erscheinen erst bei Hover oder an der tatsaechlich betroffenen Cursorposition.
 *
 * @param diagnostics Neue Parser-, Linker- und Validatorergebnisse.
 */
function setEditorDiagnostics(diagnostics: StandaloneDiagnostic[]): void {
  editorDiagnostics = [...diagnostics];
  updateEditorPresentation();
  updateActiveEditorDiagnostic();
}

/**
 * Zeigt Tastaturnutzern nur die Meldung direkt an ihrer Cursorposition.
 */
function updateActiveEditorDiagnostic(): void {
  if (!sourceFocused() || sourceEditor.selectionStart !== sourceEditor.selectionEnd) {
    showEditorDiagnostic(undefined);
    return;
  }
  const offset = sourceEditor.selectionStart;
  const markers = codeEditor ? [...codeEditor.dom.querySelectorAll<HTMLElement>('.diagnostic-range')] : diagnosticMarkers;
  const marker = markers.find(element => Number(element.dataset.sourceStart) <= offset
    && (offset < Number(element.dataset.sourceEnd)
      || offset === sourceEditor.value.length && offset === Number(element.dataset.sourceEnd)));
  if (!marker?.firstChild) {
    showEditorDiagnostic(undefined);
    return;
  }
  if (codeEditor) { showEditorDiagnostic(editorDiagnostics[Number(marker.dataset.diagnosticIndex)], codeEditor.coords(offset)); return; }
  const range = document.createRange();
  const start = Math.min(offset - Number(marker.dataset.sourceStart), marker.textContent!.length - 1);
  range.setStart(marker.firstChild, start);
  range.setEnd(marker.firstChild, start + 1);
  showEditorDiagnostic(editorDiagnostics[Number(marker.dataset.diagnosticIndex)], range.getBoundingClientRect());
}

/**
 * Positioniert eine vollstaendig lesbare Meldung am markierten Textfragment.
 * Bei Platzmangel wird sie oberhalb angezeigt und an den Editorgrenzen gehalten.
 *
 * @param diagnostic Anzuzeigende Diagnose oder `undefined` zum Ausblenden.
 * @param anchor Sichtbares Textfragment in Bildschirmkoordinaten.
 */
function showEditorDiagnostic(diagnostic: StandaloneDiagnostic | undefined, anchor?: DOMRect): void {
  window.clearTimeout(diagnosticHideTimer);
  diagnosticHideTimer = undefined;
  if (!diagnostic || !anchor) {
    activeEditorDiagnostic = undefined;
    editorDiagnostic.hidden = true;
    sourceEditor.removeAttribute('aria-describedby');
    return;
  }

  if (activeEditorDiagnostic !== diagnostic) {
    activeEditorDiagnostic = diagnostic;
    editorDiagnostic.classList.remove('diagnostic-error', 'diagnostic-warning', 'diagnostic-info');
    editorDiagnostic.classList.add(`diagnostic-${diagnosticClass(diagnostic)}`);
    editorDiagnosticKind.textContent = diagnostic.kind;
    editorDiagnosticLocation.textContent = `Zeile ${diagnostic.line}, Spalte ${diagnostic.column}`;
    editorDiagnosticText.textContent = diagnostic.message;
  }
  const bounds = editorStack.getBoundingClientRect();
  if (anchor.bottom < bounds.top || anchor.top > bounds.bottom || anchor.right < bounds.left || anchor.left > bounds.right) {
    showEditorDiagnostic(undefined);
    return;
  }
  editorDiagnostic.hidden = false;
  sourceEditor.setAttribute('aria-describedby', editorDiagnostic.id);
  const { width, height } = editorDiagnostic.getBoundingClientRect();
  const left = Math.max(8, Math.min(anchor.left - bounds.left, bounds.width - width - 8));
  const below = anchor.bottom - bounds.top + 6;
  const top = below + height <= bounds.height - 8 ? below : anchor.top - bounds.top - height - 6;
  editorDiagnostic.style.left = `${left}px`;
  editorDiagnostic.style.top = `${Math.max(8, Math.min(top, bounds.height - height - 8))}px`;
}

/** Verhindert Flackern beim Ueberfahren des kleinen Abstands zum Tooltip. */
function scheduleDiagnosticHide(): void {
  if (diagnosticHideTimer === undefined) {
    diagnosticHideTimer = window.setTimeout(() => showEditorDiagnostic(undefined), 150);
  }
}

/**
 * Die transparente Textarea empfaengt Mausereignisse. Deshalb wird der Treffer
 * an den echten Textrechtecken der darunterliegenden Highlight-Ebene ermittelt.
 */
function hoverEditorDiagnostic(event: PointerEvent): void {
  if (editorDiagnostic.contains(event.target as Node)) {
    window.clearTimeout(diagnosticHideTimer);
    diagnosticHideTimer = undefined;
    return;
  }
  if ((event.target === sourceEditor || codeEditor?.dom.contains(event.target as Node)) && event.buttons === 0) {
    const markers = codeEditor ? [...codeEditor.dom.querySelectorAll<HTMLElement>('.diagnostic-range')] : diagnosticMarkers;
    for (const marker of markers) {
      const rect = [...marker.getClientRects()].find(rect => event.clientX >= rect.left
        && event.clientX < rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom + 3);
      if (rect) {
        showEditorDiagnostic(editorDiagnostics[Number(marker.dataset.diagnosticIndex)], rect);
        return;
      }
    }
  }
  scheduleDiagnosticHide();
}

/**
 * Setzt Cursor und Scrollposition auf den Beginn einer markierten Diagnose.
 *
 * @param diagnostic Diagnose, zu deren Quelltextstelle gesprungen wird.
 */
function revealEditorDiagnostic(diagnostic: StandaloneDiagnostic): void {
  const source = sourceEditor.value;
  const offset = sourcePositionToOffset(
    source,
    getLineStarts(source),
    diagnostic.line,
    diagnostic.column
  );
  focusSource();
  sourceEditor.setSelectionRange(offset, offset);

  const lineHeight = Number.parseFloat(window.getComputedStyle(sourceEditor).lineHeight) || 21.7;
  sourceEditor.scrollTop = Math.max(
    0,
    (diagnostic.line - 1) * lineHeight - sourceEditor.clientHeight / 2
  );
  syncEditorScroll();
  updateActiveEditorDiagnostic();
}

/** Validiert den Editorinhalt und zeigt immer die Diagnoseansicht an. */
async function validateCurrentSource(): Promise<void> {
  await analyzeCurrentSource();
  showResultTab('diagnostics');
}

/**
 * Erzeugt JavaScript aus dem aktuellen, fehlerfreien Pseudo2-AST. Der erzeugte
 * Code wird gespeichert und unmittelbar in der JavaScript-Ansicht dargestellt.
 */
async function generateCurrentSource(): Promise<void> {
  const analysis = await analyzeCurrentSource();
  if (!analysis.program) {
    return;
  }

  resultValues.javascript = generateProgram(analysis.program);
  showResultTab('javascript');
}

/**
 * Erzeugt eine kanonisch eingerueckte Pseudo2-Fassung mit expliziten geschweiften
 * Klammern und stellt sie im Pretty-Print-Tab bereit.
 */
async function prettyPrintCurrentSource(): Promise<void> {
  const analysis = await analyzeCurrentSource();
  if (!analysis.program) {
    return;
  }

  resultValues.pretty = generatePrettyPseudo2(analysis.program);
  showResultTab('pretty');
}

/**
 * Generiert JavaScript und fuehrt es in einem isolierten Web Worker aus. Ausgabe,
 * Laufzeitfehler und Zeitlimit werden gemeinsam im Ausgabe-Tab dargestellt.
 */
async function runCurrentSource(traceMode = false): Promise<void> {
  const analysis = await analyzeCurrentSource();
  if (!analysis.program) {
    return;
  }

  clearTrace();
  const context = Pseudo2GeneratorContext.fromProgram(analysis.program, true, traceMode);
  const javaScript = generateProgram(analysis.program);
  const fieldNames = collectStructFieldNames(analysis.program, context);
  const executable = generateProgram(analysis.program, context);
  resultValues.javascript = javaScript;
  resultValues.output = 'Programm wird ausgef\u00fchrt ...';
  const observed = new Map<string, VariableValue>();
  showVariables(analysis.variables, observed, 'Programm wird ausgef\u00fchrt ...');
  showResultTab('output');

  const runRevision = sourceRevision;
  let refreshPending = false;
  let running = true;
  const execution = await executeObservedJavaScript(executable, fieldNames, variable => {
    if (runRevision !== sourceRevision) return;
    observed.set(variable.id, variable);
    if (!refreshPending) {
      refreshPending = true;
      window.requestAnimationFrame(() => {
        refreshPending = false;
        if (running && runRevision === sourceRevision) {
          showVariables(analysis.variables, observed, 'Programm wird ausgef\u00fchrt ...');
        }
      });
    }
  }, 5_000, traceMode ? MAX_TRACE_STEPS : 0);
  running = false;
  if (runRevision !== sourceRevision) return;
  const output = execution.output.length > 0 ? execution.output.join('') : '(keine Ausgabe)';
  const errorSeparator = output.endsWith('\n\n') ? '' : output.endsWith('\n') ? '\n' : '\n\n';
  resultValues.output = execution.error
    ? `${output}${errorSeparator}Laufzeitfehler:\n${execution.error}`
    : output;
  if (runRevision === sourceRevision) {
    executedRevision = sourceRevision;
    for (const variable of execution.variables ?? []) observed.set(variable.id, variable);
    showVariables(analysis.variables, observed, execution.error ? 'Nicht erreicht.' : 'Nicht ausgef\u00fchrt.');
    if (traceMode) {
      traceSteps = execution.steps ?? [];
      traceOutput = execution.output;
      traceDefinitions = analysis.variables;
      traceFinalValues = new Map(observed);
      traceError = execution.error;
      traceTruncated = execution.traceTruncated === true;
      selectedTraceStep = 0;
    }
  }
  showResultTab(traceMode && traceSteps.length > 0 ? 'trace' : 'output');
}

/** Startet eine anhaltbare Pseudo2-Ausfuehrung mit Haltepunkten im Quelltext. */
async function debugCurrentSource(): Promise<void> {
  const revision = sourceRevision;
  const analysis = await analyzeCurrentSource();
  if (revision !== sourceRevision || !analysis.program) return;

  clearTrace();
  const context = Pseudo2GeneratorContext.fromProgram(analysis.program, true, false, true);
  bindBreakpoint = createDebugBreakpointBinder(analysis.program, context, services.Pseudo2.references.ScopeProvider);
  const executable = generateProgram(analysis.program, context);
  const fieldNames = collectStructFieldNames(analysis.program, context);
  let execution: ObservedExecutionResult;
  do {
    const session = launchDebugWorker(executable, fieldNames, revision);
    execution = await session.completion;
    if (revision !== sourceRevision || session !== debugSession) return;
    debugSession = undefined;
    debugPaused = undefined;
    debugPauseRequested = false;
    debugWatches.setContext();
  } while (debugRestartRequested);

  bindBreakpoint = undefined;
  executedRevision = sourceRevision;
  const finalOutput = execution.output.join('');
  const error = execution.error ? `\n\n${execution.error}` : '';
  resultValues.debug = `${finalOutput || '(keine Ausgabe)'}${error}`;
  showVariables(analysis.variables, new Map(execution.variables.map(variable => [variable.id, variable])),
    execution.error ? 'Nicht erreicht.' : 'Nicht ausgef\u00fchrt.');
  if (activeResultTab === 'debug') showResultTab('debug');
}

/** Startet einen frischen Worker fuer eine bereits validierte Editor-Revision. */
function launchDebugWorker(executable: string, fieldNames: Record<string, string>, revision: number): BrowserDebugSession {
  expandedDebugValues.clear();
  debugOutput = [];
  debugPaused = undefined;
  debugPauseRequested = false;
  debugRestartRequested = false;
  variableList.textContent = 'Debug-Lauf startet ...';
  resultValues.debug = 'Debug-Lauf startet ...';
  showResultTab('debug');

  const session = startObservedDebug(
    executable, fieldNames, getDebugBreakpoints(),
    step => {
      if (revision !== sourceRevision || session !== debugSession || debugRestartRequested) return;
      debugPaused = step;
      debugPauseRequested = false;
      showDebugVariables(step);
      const reason = step.reason === 'breakpoint'
        ? step.conditionError ? 'Bedingungsfehler' : step.conditionalBreakpoint ? 'Bedingter Haltepunkt' : 'Haltepunkt'
        : step.reason === 'error' ? 'Laufzeitfehler'
        : step.reason === 'entry' ? 'Start'
        : step.reason === 'pause' ? 'Pause'
        : step.reason === 'over' ? 'Schritt dar\u00fcber' : step.reason === 'out' ? 'Schritt heraus' : 'Schritt hinein';
      resultValues.debug = `Angehalten in ${programSource.label(step.line)} (${reason}).`
        + (step.runtimeError || step.conditionError ? `\n${step.runtimeError ?? step.conditionError}` : '')
        + `\n\nAusgabe bis hier:\n${debugOutput.join('') || '(keine Ausgabe)'}`;
      showResultTab('debug');
    },
    () => {},
    text => {
      if (revision !== sourceRevision || session !== debugSession || debugRestartRequested) return;
      debugOutput.push(text);
      if (!debugPaused) {
        resultValues.debug = `Programm l\u00e4uft ...\n\n${debugOutput.join('')}`;
        if (activeResultTab === 'debug') resultContent.textContent = resultValues.debug;
      }
    }
  );
  debugSession = session;
  debugWatches.setContext(session);
  updateDebugControls();
  return session;
}

/** Uebersetzt Marker und Bedingungen fuer den aktuellen Worker. */
function getDebugBreakpoints(points = getBreakpointRows()) {
  fileBreakpoints.set(workspace.activeFile, points);
  return programSource.files.flatMap(file => (fileBreakpoints.get(file.path) ?? []).filter(point => point.enabled).map(point => {
    const line = programSource.programLine(file.path, point.line);
    return bindBreakpoint?.(line, point.condition) ?? line;
  }));
}

/** Liefert den gemeinsamen Listenzustand ohne Abhaengigkeit vom Editor-Gutter. */
function getBreakpointRows(): EditorBreakpoint[] {
  return Array.from(breakpoints, ([line, settings]) => ({ line, ...settings }));
}

/** Aktualisiert Entwurf, Liste und aktive Worker-Haltepunkte gemeinsam. */
function syncBreakpoints(): void {
  const points = getBreakpointRows();
  renderBreakpointList(points);
  saveBreakpointDraft(BREAKPOINT_DRAFT_KEY, sourceEditor.value, points);
  fileBreakpoints.set(workspace.activeFile, points);
  saveBreakpointDraft(`${BREAKPOINT_DRAFT_KEY}:${workspace.activeFile}`, sourceEditor.value, points);
  debugSession?.setBreakpoints(getDebugBreakpoints(points));
}

/** Setzt oder entfernt einen Marker und aktualisiert den Zeilenrand. */
function setBreakpoint(line: number, point?: BreakpointSettings): void {
  if (point) breakpoints.set(line, point);
  else breakpoints.delete(line);
  syncBreakpoints();
  updateEditorPresentation();
}

/** Oeffnet den Dialog fuer die angegebene Pseudo2-Zeile. */
function openBreakpointCondition(line: number): void {
  const point = breakpoints.get(line);
  const revision = sourceRevision;
  editBreakpoint(line, point?.condition, condition => {
    if (revision === sourceRevision) setBreakpoint(line, { enabled: point?.enabled ?? true, condition });
  });
}

/** Schaltet die Steuerung zwischen laufendem und angehaltenem Debug-Modus um. */
function updateDebugControls(): void {
  debugControls.hidden = activeResultTab !== 'debug';
  debugStart.disabled = actionInProgress || !editorTabOpen;
  const stopping = !debugSession || debugRestartRequested;
  const canStep = !!debugPaused && debugPaused.reason !== 'error' && !stopping;
  debugRestart.disabled = stopping;
  debugPause.disabled = stopping || !!debugPaused || debugPauseRequested;
  debugContinue.disabled = !canStep;
  debugStep.disabled = !canStep;
  debugOver.disabled = !canStep;
  debugOut.disabled = !canStep || (debugPaused?.frames.length ?? 0) <= 1;
  debugStop.disabled = stopping;
  debugPosition.textContent = debugRestartRequested ? 'Neustart ...'
    : debugPaused ? `${debugPaused.reason === 'error' ? 'Fehler in ' : ''}${programSource.label(debugPaused.line)}`
    : debugPauseRequested ? 'Pause wird angefordert ...' : debugSession ? 'L\u00e4uft' : '';
}

/** Laesst den aktuellen Worker bis zur naechsten Zeile oder zum Haltepunkt weiterlaufen. */
function resumeDebug(mode: 'continue' | 'step' | 'over' | 'out'): void {
  if (!debugSession || !debugPaused || debugPaused.reason === 'error') return;
  debugPaused = undefined;
  debugWatches.setContext(debugSession);
  variableList.textContent = 'Programm l\u00e4uft ...';
  resultValues.debug = `Programm l\u00e4uft ...\n\n${debugOutput.join('')}`;
  showResultTab('debug');
  debugSession.resume(mode);
}

/** Zeigt globale Werte und die lokalen Werte des im Aufrufstapel ausgewaehlten Aufrufs. */
function showDebugVariables(step: PausedExecutionStep): void {
  variableList.replaceChildren();
  const globalHeading = document.createElement('div');
  globalHeading.className = 'variable-group';
  globalHeading.textContent = 'Global';
  variableList.append(globalHeading);
  for (const value of step.globals) appendDebugValue(variableList, value);
  if (step.globals.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'debug-frame-empty';
    empty.textContent = 'Noch keine globalen Werte.';
    variableList.append(empty);
  }

  const stackHeading = document.createElement('div');
  stackHeading.className = 'variable-group';
  stackHeading.textContent = 'Aufrufstapel';
  const stack = document.createElement('div');
  stack.className = 'debug-frame-list';
  stack.setAttribute('role', 'group');
  stack.setAttribute('aria-label', 'Aufrufstapel');
  const localHeading = document.createElement('div');
  localHeading.className = 'variable-group';
  localHeading.textContent = 'Lokal';
  const locals = document.createElement('div');
  locals.className = 'debug-local-values';
  variableList.append(stackHeading, stack, localHeading, locals);

  const showLocals = (frame: DebugFrame | undefined) => {
    debugWatches.setContext(debugSession, frame?.id);
    const values = frame?.variables ?? [];
    locals.replaceChildren();
    for (const value of values) appendDebugValue(locals, value, frame?.id);
    if (values.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'debug-frame-empty';
      empty.textContent = 'Noch keine lokalen Werte.';
      locals.append(empty);
    }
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
      revealSourceLine(frame.line, false);
    });
    stack.append(button);
  }
  showLocals(frames[0]);
}

/** Fuegt einen beobachteten Wert mit Sprung zur Deklaration hinzu. */
function appendDebugValue(parent: HTMLElement, observed: VariableValue, frameId?: number): void {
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
  location.addEventListener('click', () => revealSourceLine(observed.line));
  row.append(name, value, location);
  parent.append(row);
}

/** Springt zur Quellzeile und kann den Fokus im Aufrufstapel belassen. */
function revealSourceLine(line: number, focusEditor = true): void {
  const location = programSource.location(line);
  openProgramFile(location.path);
  line = location.line;
  const offset = sourcePositionToOffset(sourceEditor.value, getLineStarts(sourceEditor.value), line, 1);
  if (focusEditor) focusSource();
  sourceEditor.setSelectionRange(offset, offset);
  const lineHeight = Number.parseFloat(window.getComputedStyle(sourceEditor).lineHeight) || 21.7;
  sourceEditor.scrollTop = Math.max(0, (line - 1) * lineHeight - sourceEditor.clientHeight / 2);
  syncEditorScroll();
}

/** Oeffnet eine Ergebnisposition, ohne Laufzeitwerte oder Trace zu verwerfen. */
function openProgramFile(path: string): void {
  navigatingProgramSource = true;
  try { workspace.open(path); }
  finally { navigatingProgramSource = false; }
}

/** Zeigt alle Deklarationen, zuletzt beobachtete Werte und die Quellposition. */
function showVariables(
  definitions: VariableDefinition[],
  values: Map<string, VariableValue> = new Map(),
  pending = 'Noch nicht ausgef\u00fchrt.'
): void {
  variableList.replaceChildren();
  if (definitions.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'variable-empty';
    empty.textContent = pending === 'Noch nicht ausgef\u00fchrt.' ? pending : 'Keine Variablen.';
    variableList.append(empty);
    return;
  }

  for (const global of [true, false]) {
    const group = definitions.filter(definition => definition.global === global);
    if (group.length === 0) continue;
    const heading = document.createElement('div');
    heading.className = 'variable-group';
    heading.textContent = global ? 'Global' : 'Lokal';
    variableList.append(heading);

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
        + (observed && !global && pending !== 'Programm wird ausgef\u00fchrt ...' ? ' (letzter Wert)' : '');
      location.title = 'Zur Deklaration springen';
      location.addEventListener('click', () => revealSourceLine(definition.line));
      row.append(label, value, location);
      variableList.append(row);
    }
  }
}

/** Plant kontextbezogene Pseudo2-Vorschlaege fuer die aktuelle Cursorposition. */
function scheduleCompletion(force = false): void {
  hideCompletion();
  if (!editorTabOpen) return;
  const caret = sourceEditor.selectionStart;
  if (caret !== sourceEditor.selectionEnd) {
    return;
  }
  const beforeCaret = sourceEditor.value.slice(0, caret);
  const prefix = beforeCaret.match(/[A-Za-z_][A-Za-z0-9_]*$/)?.[0] ?? '';
  if (!force && prefix.length === 0 && !beforeCaret.endsWith('.')) {
    return;
  }
  if (isInsideLiteralOrComment(beforeCaret)) {
    return;
  }

  const request = ++completionRequest;
  const revision = sourceRevision;
  const source = sourceEditor.value;
  const start = caret - prefix.length;
  completionTimer = window.setTimeout(() => {
    completionTimer = undefined;
    void loadCompletion(source, caret, start, prefix, revision, request);
  }, force ? 0 : COMPLETION_DELAY_MS);
}

/** Unterdrueckt Vorschlaege in Kommentaren sowie offenen String-/Zeichenliteralen. */
function isInsideLiteralOrComment(beforeCaret: string): boolean {
  let quote: '"' | "'" | undefined;
  let blockComment = false;
  for (let index = 0; index < beforeCaret.length; index++) {
    if (blockComment) {
      if (beforeCaret.startsWith('*/', index)) {
        blockComment = false;
        index++;
      }
      continue;
    }
    if (quote) {
      if (beforeCaret[index] === '\\') {
        index++;
      } else if (beforeCaret[index] === quote || beforeCaret[index] === '\n') {
        quote = undefined;
      }
    } else if (beforeCaret.startsWith('/*', index)) {
      blockComment = true;
      index++;
    } else if (beforeCaret.startsWith('//@', index)
      && beforeCaret.slice(beforeCaret.lastIndexOf('\n', index - 1) + 1, index).trim() === '') {
      index += 2;
    } else if (beforeCaret.startsWith('//', index)) {
      const lineEnd = beforeCaret.indexOf('\n', index);
      if (lineEnd === -1) return true;
      index = lineEnd;
    } else if (beforeCaret[index] === '"' || beforeCaret[index] === "'") {
      quote = beforeCaret[index] as '"' | "'";
    }
  }
  return blockComment || quote !== undefined;
}

/** Holt Langium-Vorschlaege aus einem kurzlebigen In-Memory-Dokument. */
async function loadCompletion(
  source: string,
  caret: number,
  start: number,
  prefix: string,
  revision: number,
  request: number
): Promise<void> {
  const uri = URI.parse(`memory:/completion-${documentCounter++}.pseudo2`);
  const snapshot = workspace.compile();
  const { document } = await analyzeWorkspace(services, snapshot, uri, false);
  let suggestions: CompletionSuggestion[] = [];
  try {
    const position = document.textDocument.positionAt(snapshot.programOffset(workspace.activeFile, caret));
    const completion = await services.Pseudo2.lsp.CompletionProvider?.getCompletion(document, {
      textDocument: { uri: uri.toString() },
      position
    });
    suggestions = (completion?.items ?? []).map(item => ({
      label: item.label,
      insertText: item.insertTextFormat === 2
        ? item.label
        : item.textEdit && 'newText' in item.textEdit
          ? item.textEdit.newText
          : item.insertText ?? item.label
    }));
  } catch {
    // Unvollstaendige Eingaben duerfen die Editorbedienung nicht unterbrechen.
  }

  if (request !== completionRequest || revision !== sourceRevision || caret !== sourceEditor.selectionStart) {
    return;
  }

  const normalized = prefix.toLowerCase();
  const filtered = suggestions.filter(item => (
    item.label.toLowerCase().startsWith(normalized) && item.label !== prefix
  ));
  const unique = new Map(filtered.map(item => [item.label, item]));
  completionSuggestions = [...unique.values()].slice(0, 12);
  completionStart = start;
  completionEnd = caret;
  selectedCompletion = 0;
  renderCompletion();
}

/** Zeigt die Vorschlagsliste neben dem Caret und markiert die aktuelle Auswahl. */
function renderCompletion(): void {
  completionList.replaceChildren();
  completionList.hidden = completionSuggestions.length === 0;
  if (completionList.hidden) {
    return;
  }
  completionSuggestions.forEach((suggestion, index) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'completion-option';
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(index === selectedCompletion));
    option.classList.toggle('active', index === selectedCompletion);
    option.textContent = suggestion.label;
    option.addEventListener('mousedown', event => event.preventDefault());
    option.addEventListener('click', () => acceptCompletion(index));
    completionList.append(option);
  });
  positionCompletion();
}

/** Waehlt den vorherigen oder naechsten Vorschlag und haelt ihn im sichtbaren Ausschnitt. */
function moveCompletion(offset: -1 | 1): void {
  selectedCompletion = (selectedCompletion + offset + completionSuggestions.length) % completionSuggestions.length;
  renderCompletion();
  completionList.children[selectedCompletion]?.scrollIntoView({ block: 'nearest' });
}

/** Berechnet die Position im nicht umbrechenden, monospace dargestellten Editor. */
function positionCompletion(): void {
  if (codeEditor) {
    const caret = codeEditor.coords(sourceEditor.selectionStart), bounds = editorStack.getBoundingClientRect();
    if (caret) {
      completionList.style.left = `${Math.max(4, Math.min(caret.left - bounds.left, bounds.width - 248))}px`;
      completionList.style.top = `${caret.bottom + 210 > bounds.bottom ? Math.max(0, caret.top - bounds.top - 210) : caret.bottom - bounds.top}px`;
    }
    return;
  }
  const source = sourceEditor.value;
  const caret = sourceEditor.selectionStart;
  const lineStart = source.lastIndexOf('\n', caret - 1) + 1;
  const line = source.slice(0, lineStart).split('\n').length - 1;
  const column = [...source.slice(lineStart, caret)].reduce(
    (width, character) => character === '\t' ? width + (4 - width % 4) : width + 1,
    0
  );
  const style = window.getComputedStyle(sourceEditor);
  const lineHeight = Number.parseFloat(style.lineHeight) || 21.7;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (context) context.font = style.font;
  const characterWidth = context?.measureText('M').width ?? 8;
  const left = 52 + Number.parseFloat(style.paddingLeft) + column * characterWidth - sourceEditor.scrollLeft;
  const top = Number.parseFloat(style.paddingTop) + (line + 1) * lineHeight - sourceEditor.scrollTop;
  completionList.style.left = `${Math.max(54, Math.min(left, sourceEditor.clientWidth - 248))}px`;
  completionList.style.top = `${top + 210 > sourceEditor.clientHeight ? Math.max(0, top - 210 - lineHeight) : top}px`;
}

/** Ersetzt das aktuelle Wort durch den ausgewaehlten Vorschlag. */
function acceptCompletion(index: number): void {
  const suggestion = completionSuggestions[index];
  if (!suggestion) return;
  let end = completionEnd;
  while (end < sourceEditor.value.length && isIdentifierPart(sourceEditor.value[end])) end++;
  suppressNextCompletion = true;
  sourceEditor.setRangeText(suggestion.insertText, completionStart, end, 'end');
  sourceEditor.dispatchEvent(new Event('input', { bubbles: true }));
  focusSource();
  hideCompletion();
}

/** Entfernt Vorschlaege und verwirft noch laufende Anfragen. */
function hideCompletion(): void {
  if (completionTimer !== undefined) {
    window.clearTimeout(completionTimer);
    completionTimer = undefined;
  }
  completionRequest++;
  completionSuggestions = [];
  completionList.hidden = true;
}

/**
 * Laedt den aktuellen Pseudo2-Quelltext als lokale Datei herunter. Dabei werden
 * Blob-URL und temporaeres Ankerelement direkt nach dem Start wieder freigegeben.
 */
function saveCurrentSource(): void {
  const objectUrl = URL.createObjectURL(new Blob([sourceEditor.value], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = workspace.activeFile.split('/').pop()!;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
  setStatus(`${workspace.activeFile} gespeichert`, 'success');
}

/**
 * Aktiviert einen Ergebnis-Tab, aktualisiert die Schaltflaechen und schreibt den
 * zuletzt gespeicherten Inhalt dieses Tabs in den gemeinsamen Ausgabebereich.
 *
 * @param tab Anzuzeigende Ergebnisart.
 */
function showResultTab(tab: ResultTab): void {
  activeResultTab = tab;
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-result-tab]')) {
    const selected = button.dataset.resultTab === tab;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  updateDebugControls();
  traceControls.hidden = tab !== 'trace' || traceSteps.length === 0;
  if (tab === 'debug' && debugPaused) {
    resultContent.textContent = resultValues.debug;
    setTraceLine(debugPaused.line, debugPaused.reason === 'error');
  } else if (tab === 'trace' && traceSteps.length > 0) {
    renderTraceStep();
  } else {
    setTraceLine(undefined);
    resultContent.textContent = resultValues[tab];
    if (traceSteps.length > 0 && executedRevision === sourceRevision) {
      showVariables(traceDefinitions, traceFinalValues, traceError ? 'Nicht erreicht.' : 'Nicht ausgef\u00fchrt.');
    }
  }
}

/** Verwirft einen Trace, sobald ein neuer Lauf oder Quelltext beginnt. */
function clearTrace(): void {
  traceSteps = [];
  traceOutput = [];
  traceDefinitions = [];
  traceFinalValues = new Map();
  traceError = undefined;
  traceTruncated = false;
  selectedTraceStep = 0;
  resultValues.trace = 'Noch kein Trace aufgezeichnet.';
  traceControls.hidden = true;
  setTraceLine(undefined);
}

/** Zeigt einen gespeicherten Schritt samt Ausgabe und damaligen Variablenwerten. */
function renderTraceStep(): void {
  const step = traceSteps[selectedTraceStep];
  if (!step) return;
  const lastIndex = traceSteps.length - 1;
  tracePosition.max = String(lastIndex);
  tracePosition.value = String(selectedTraceStep);
  tracePrevious.disabled = selectedTraceStep === 0;
  traceNext.disabled = selectedTraceStep === lastIndex;
  traceCounter.textContent = `${selectedTraceStep + 1} / ${traceSteps.length}`;

  const lineText = step.line === null
    ? step.status === 'error' ? 'Laufzeitfehler' : 'Programmende'
    : `${programSource.label(step.line)}: ${programSource.text.split('\n')[step.line - 1]?.trim() ?? ''}`;
  const output = traceOutput.slice(0, step.outputCount).join('');
  const error = traceError && (step.status === 'error' || selectedTraceStep === lastIndex)
    ? `\n\nLaufzeitfehler: ${traceError}` : '';
  const limit = traceTruncated
    ? `\n\nTrace auf ${MAX_TRACE_STEPS} Quellschritte begrenzt; das Programm lief weiter.` : '';
  resultValues.trace = `${lineText}\n\nAusgabe bis hier:\n${output || '(keine Ausgabe)'}${error}${limit}`;
  resultContent.textContent = resultValues.trace;
  showVariables(traceDefinitions, new Map(step.variables.map(variable => [variable.id, variable])), 'Noch nicht erreicht.');
  setTraceLine(step.line ?? undefined);
}

/** Waehlt einen vorhandenen Trace-Schritt und aktualisiert die aktive Ansicht. */
function selectTraceStep(index: number): void {
  if (traceSteps.length === 0) return;
  selectedTraceStep = Math.max(0, Math.min(traceSteps.length - 1, index));
  if (activeResultTab === 'trace') renderTraceStep();
}

/** Markiert und zentriert die aktuelle Quellzeile des aufgezeichneten Schritts. */
function setTraceLine(line: number | undefined, error = false): void {
  if (activeTraceLine !== undefined) {
    lineNumbers.children[activeTraceLine - 1]?.classList.remove('line-number-trace', 'line-number-debug-error');
  }
  if (line !== undefined) {
    const location = programSource.location(line);
    openProgramFile(location.path);
    line = location.line;
  }
  activeTraceLine = line;
  traceLineHighlight.hidden = line === undefined;
  traceLineHighlight.classList.toggle('trace-line-error', error);
  if (line === undefined) return;
  lineNumbers.children[line - 1]?.classList.add(error ? 'line-number-debug-error' : 'line-number-trace');
  const lineHeight = Number.parseFloat(window.getComputedStyle(sourceEditor).lineHeight) || 21.7;
  const targetTop = Number.parseFloat(window.getComputedStyle(sourceEditor).paddingTop) + (line - 1) * lineHeight;
  if (targetTop < sourceEditor.scrollTop || targetTop + lineHeight > sourceEditor.scrollTop + sourceEditor.clientHeight) {
    sourceEditor.scrollTop = Math.max(0, targetTop - sourceEditor.clientHeight / 2);
  }
  syncEditorScroll();
}

/** Haelt die Quellzeilenmarkierung beim Scrollen mit der Textebene synchron. */
function positionTraceLine(): void {
  if (activeTraceLine === undefined) return;
  if (codeEditor) { updateEditorPresentation(); return; }
  const style = window.getComputedStyle(sourceEditor);
  const lineHeight = Number.parseFloat(style.lineHeight) || 21.7;
  const paddingTop = Number.parseFloat(style.paddingTop) || 0;
  traceLineHighlight.style.top = `${paddingTop + (activeTraceLine - 1) * lineHeight - sourceEditor.scrollTop}px`;
  traceLineHighlight.style.height = `${lineHeight}px`;
}

/**
 * Setzt die kompakte Statusmeldung und eine optionale Erfolgs- oder Fehlerklasse.
 *
 * @param message Sichtbarer Statustext.
 * @param kind Optionale visuelle Bedeutung der Meldung.
 */
function setStatus(message: string, kind?: 'success' | 'error'): void {
  sourceStatus.textContent = message;
  sourceStatus.classList.toggle('success', kind === 'success');
  sourceStatus.classList.toggle('error', kind === 'error');
}

/**
 * Verhindert ueberlappende Hauptaktionen waehrend eines asynchronen Arbeitsschritts,
 * laesst aber das Beenden eines Debug-Laufs zu. Geworfene Fehler erscheinen als Diagnose.
 * Oeffnet den Ergebnisbereich vor der Aktion, damit auch Fehler sichtbar bleiben.
 *
 * @param action Auszufuehrender Validierungs-, Generator- oder Laufzeitschritt.
 */
async function runBusyAction(action: () => Promise<void>): Promise<void> {
  if (actionInProgress) return;
  document.querySelector<HTMLButtonElement>('[data-pane-restore="result"]:not([hidden])')?.click();
  actionInProgress = true;
  actionButtons.forEach(button => { button.disabled = true; });
  updateDebugControls();
  try {
    await action();
  } catch (error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    resultValues.diagnostics = `Fehler: ${message}`;
    setStatus('Verarbeitung fehlgeschlagen', 'error');
    showResultTab('diagnostics');
  } finally {
    actionInProgress = false;
    actionButtons.forEach(button => { button.disabled = !editorTabOpen; });
    updateDebugControls();
  }
}

/** Aktualisiert farbige Tokenebene, Diagnosemarkierungen und Zeilennummern. */
function updateEditorPresentation(): void {
  const source = sourceEditor.value;
  highlightLayer.innerHTML = `${highlightPseudo2(source, editorDiagnostics)}${source.endsWith('\n') ? ' ' : ''}`;
  if (codeEditor) {
    codeEditor.sync(workspace.activeFile, highlightLayer, getBreakpointRows(), activeTraceLine);
    diagnosticMarkers = [...codeEditor.dom.querySelectorAll<HTMLElement>('.diagnostic-range')];
    lineNumbers.replaceChildren(); return;
  }
  diagnosticMarkers = [...highlightLayer.querySelectorAll<HTMLElement>('.diagnostic-range')];
  lineNumbers.innerHTML = renderLineNumbers(source, editorDiagnostics);
  syncEditorScroll();
  refreshTextareaSearch(sourceEditor);
}

/**
 * Synchronisiert horizontales und vertikales Scrollen der transparenten Eingabe
 * mit Highlighting und Zeilennummern.
 */
function syncEditorScroll(): void {
  showEditorDiagnostic(undefined);
  highlightLayer.scrollTop = sourceEditor.scrollTop;
  highlightLayer.scrollLeft = sourceEditor.scrollLeft;
  lineNumbers.scrollTop = sourceEditor.scrollTop;
  positionTraceLine();
}

/**
 * Zerlegt Pseudo2 ohne Abhaengigkeit von Monaco in sichtbare Token. Kommentare,
 * Annotationen, Strings, Zeichenliterale, Zahlen, Schluesselwoerter und Operatoren
 * erhalten eigene Klassen; alle Inhalte werden vor der HTML-Ausgabe maskiert.
 *
 * Diagnosebereiche werden mit den Token-Spans verschachtelt, sodass Syntaxfarbe
 * und Wellenlinie gleichzeitig sichtbar bleiben.
 *
 * @param source Zu markierender Pseudo2-Quelltext.
 * @param diagnostics Im Quelltext hervorzuhebende Langium-Diagnosen.
 * @returns Sicherer HTML-Inhalt fuer die Highlight-Ebene.
 */
function highlightPseudo2(source: string, diagnostics: StandaloneDiagnostic[]): string {
  let output = '';
  let index = 0;
  const diagnosticRanges = createDiagnosticOffsetRanges(source, diagnostics);

  const append = (start: number, end: number, kind?: string): void => {
    output += renderHighlightedSegment(source, start, end, kind, diagnosticRanges);
  };

  while (index < source.length) {
    if (source.startsWith('/*', index)) {
      const closing = source.indexOf('*/', index + 2);
      const end = closing === -1 ? source.length : closing + 2;
      append(index, end, 'comment');
      index = end;
      continue;
    }
    if (source.startsWith('//@', index)) {
      const end = findLineEnd(source, index);
      append(index, end, 'annotation');
      index = end;
      continue;
    }
    if (source.startsWith('//', index)) {
      const end = findLineEnd(source, index);
      append(index, end, 'comment');
      index = end;
      continue;
    }

    const character = source[index];
    if (character === '"' || character === "'") {
      const end = findQuotedEnd(source, index, character);
      append(index, end, character === '"' ? 'string' : 'char');
      index = end;
      continue;
    }

    if (isDigit(character)) {
      const end = findNumberEnd(source, index);
      append(index, end, 'number');
      index = end;
      continue;
    }

    if (isIdentifierStart(character)) {
      let end = index + 1;
      while (end < source.length && isIdentifierPart(source[end])) {
        end++;
      }
      const word = source.slice(index, end);
      append(index, end, KEYWORDS.has(word) ? 'keyword' : undefined);
      index = end;
      continue;
    }

    const operator = OPERATORS.find(candidate => source.startsWith(candidate, index));
    if (operator) {
      append(index, index + operator.length, 'operator');
      index += operator.length;
      continue;
    }

    append(index, index + 1);
    index++;
  }

  return output;
}

/**
 * Wandelt die zeilenbasierten Langium-Bereiche in absolute Zeichenpositionen um.
 * Leere Parserbereiche werden auf ein benachbartes Zeichen erweitert, damit auch
 * fehlende Tokens eine sichtbare Markierung erhalten.
 *
 * @param source Aktueller Quelltext, auf den sich die Positionen beziehen.
 * @param diagnostics Zu konvertierende Diagnosen.
 * @returns Sortierte, nicht zwingend disjunkte Zeichenbereiche.
 */
function createDiagnosticOffsetRanges(
  source: string,
  diagnostics: StandaloneDiagnostic[]
): DiagnosticOffsetRange[] {
  const lineStarts = getLineStarts(source);
  return diagnostics.map((diagnostic, diagnosticIndex) => {
    let start = sourcePositionToOffset(source, lineStarts, diagnostic.line, diagnostic.column);
    let end = sourcePositionToOffset(source, lineStarts, diagnostic.endLine, diagnostic.endColumn);

    if (end <= start && source.length > 0) {
      if (start < source.length && source[start] !== '\n') {
        end = start + 1;
      } else {
        start = Math.max(0, start - 1);
        end = Math.min(source.length, start + 1);
      }
    }

    return { diagnostic, diagnosticIndex, start, end };
  }).sort((left, right) => left.start - right.start || left.end - right.end);
}

/**
 * Rendert ein Syntaxsegment und unterteilt es an allen Diagnosegrenzen. Bei
 * ueberlappenden Meldungen bestimmt die hoechste Schwere die sichtbare Linie.
 *
 * @param source Vollstaendiger Quelltext.
 * @param start Inklusiver Segmentbeginn.
 * @param end Exklusives Segmentende.
 * @param tokenKind Optionale Syntaxklasse des Segments.
 * @param diagnostics Absolute Diagnosebereiche.
 * @returns Maskiertes HTML fuer das Segment.
 */
function renderHighlightedSegment(
  source: string,
  start: number,
  end: number,
  tokenKind: string | undefined,
  diagnostics: DiagnosticOffsetRange[]
): string {
  const relevant = diagnostics.filter(range => range.start < end && range.end > start);
  const boundaries = new Set<number>([start, end]);
  for (const range of relevant) {
    boundaries.add(Math.max(start, range.start));
    boundaries.add(Math.min(end, range.end));
  }

  const orderedBoundaries = [...boundaries].sort((left, right) => left - right);
  let content = '';
  for (let index = 0; index < orderedBoundaries.length - 1; index++) {
    const partStart = orderedBoundaries[index];
    const partEnd = orderedBoundaries[index + 1];
    if (partEnd <= partStart) {
      continue;
    }

    const active = relevant
      .filter(range => range.start < partEnd && range.end > partStart)
      .sort((left, right) => diagnosticPriority(left.diagnostic) - diagnosticPriority(right.diagnostic))[0];
    const escaped = escapeHtml(source.slice(partStart, partEnd));
    content += active
      ? `<span class="diagnostic-range diagnostic-${diagnosticClass(active.diagnostic)}" data-diagnostic-index="${active.diagnosticIndex}" data-source-start="${partStart}" data-source-end="${partEnd}">${escaped}</span>`
      : escaped;
  }

  return tokenKind ? `<span class="token-${tokenKind}">${content}</span>` : content;
}

/**
 * Baut die Zeilennummern auf und kennzeichnet jede betroffene Zeile entsprechend
 * ihrer schwersten Diagnose. Der Tooltip enthaelt alle Meldungen der Zeile.
 *
 * @param source Aktueller Editorinhalt.
 * @param diagnostics Aktuell anzuzeigende Diagnosen.
 * @returns Sicheres HTML fuer die Zeilennummernspalte.
 */
function renderLineNumbers(source: string, diagnostics: StandaloneDiagnostic[]): string {
  const lineCount = Math.max(1, source.split('\n').length);
  const traceClass = traceLineHighlight.classList.contains('trace-line-error') ? 'line-number-debug-error' : 'line-number-trace';
  return Array.from({ length: lineCount }, (_, index) => {
    const line = index + 1;
    const lineDiagnostics = diagnostics
      .filter(diagnostic => diagnostic.line <= line && diagnostic.endLine >= line)
      .sort((left, right) => diagnosticPriority(left) - diagnosticPriority(right));
    const primary = lineDiagnostics[0];
    const className = `${primary ? ` line-number-${diagnosticClass(primary)}` : ''}${line === activeTraceLine ? ` ${traceClass}` : ''}`;
    const title = lineDiagnostics.length > 0
      ? ` title="${escapeHtmlAttribute(lineDiagnostics.map(diagnostic => diagnostic.message).join('\n'))}"`
      : '';
    const dataLine = primary ? ` data-diagnostic-line="${line}"` : '';
    const point = breakpoints.get(line);
    const condition = point?.condition;
    const breakpointLabel = point ? 'Haltepunkt entfernen' : 'Haltepunkt setzen';
    const breakpointTitle = condition ? `Bedingter Haltepunkt: ${condition.source}` : `${breakpointLabel}, Zeile ${line}`;
    const markerClass = point ? ` active${point.enabled ? '' : ' disabled'}${condition ? ' conditional' : ''}` : '';
    const titleText = point && !point.enabled ? `Deaktiviert: ${breakpointTitle}` : breakpointTitle;
    const toggle = `<button type="button" class="breakpoint-toggle${markerClass}" data-breakpoint-line="${line}"`
      + ` aria-label="${breakpointLabel}, Zeile ${line}" title="${escapeHtmlAttribute(titleText)}, Umschalt+Klick: Bedingung"></button>`;
    return `<span class="line-number${className}"${dataLine}${title}>${toggle}${line}</span>`;
  }).join('');
}

/** Liefert alle absoluten Startpositionen der Quelltextzeilen. */
function getLineStarts(source: string): number[] {
  const starts = [0];
  for (let index = 0; index < source.length; index++) {
    if (source[index] === '\n') {
      starts.push(index + 1);
    }
  }
  return starts;
}

/**
 * Rechnet eine einsbasierte Zeilen-/Spaltenposition in einen sicheren Offset um.
 * Positionen hinter dem Zeilenende werden auf das vorhandene Zeilenende begrenzt.
 */
function sourcePositionToOffset(
  source: string,
  lineStarts: number[],
  line: number,
  column: number
): number {
  const lineIndex = Math.max(0, Math.min(lineStarts.length - 1, line - 1));
  const lineStart = lineStarts[lineIndex];
  const nextLineStart = lineStarts[lineIndex + 1];
  const lineEnd = nextLineStart === undefined ? source.length : Math.max(lineStart, nextLineStart - 1);
  return Math.max(lineStart, Math.min(lineEnd, lineStart + Math.max(0, column - 1)));
}

/** Ordnet Fehler vor Warnungen und Hinweise vor rein informativen Meldungen ein. */
function diagnosticPriority(diagnostic: StandaloneDiagnostic): number {
  return diagnostic.kind === 'Fehler' ? 0 : diagnostic.kind === 'Warnung' ? 1 : 2;
}

/** Liefert den CSS-Suffix fuer die Schwere einer Diagnose. */
function diagnosticClass(diagnostic: StandaloneDiagnostic): 'error' | 'warning' | 'info' {
  return diagnostic.kind === 'Fehler' ? 'error' : diagnostic.kind === 'Warnung' ? 'warning' : 'info';
}

/** Sucht das Ende eines einzeiligen Kommentars oder einer Annotation. */
function findLineEnd(source: string, start: number): number {
  const lineEnd = source.indexOf('\n', start);
  return lineEnd === -1 ? source.length : lineEnd;
}

/**
 * Sucht unter Beachtung von Escape-Sequenzen das Ende eines String- oder
 * Zeichenliterals. Nicht geschlossene Literale reichen sichtbar bis zum Textende.
 */
function findQuotedEnd(source: string, start: number, quote: string): number {
  let index = start + 1;
  while (index < source.length) {
    if (source[index] === '\\') {
      index += 2;
      continue;
    }
    if (source[index] === quote) {
      return index + 1;
    }
    index++;
  }
  return source.length;
}

/** Bestimmt das Ende einer dezimalen Zahl mit optionalem Nachkommateil. */
function findNumberEnd(source: string, start: number): number {
  let index = start;
  while (index < source.length && isDigit(source[index])) {
    index++;
  }
  if (source[index] === '.' && source[index + 1] !== '.' && isDigit(source[index + 1] ?? '')) {
    index++;
    while (index < source.length && isDigit(source[index])) {
      index++;
    }
  }
  return index;
}

/** Prueft, ob ein Zeichen eine ASCII-Ziffer ist. */
function isDigit(character: string): boolean {
  return character >= '0' && character <= '9';
}

/** Prueft, ob ein Zeichen einen Pseudo2-Bezeichner beginnen darf. */
function isIdentifierStart(character: string): boolean {
  return /[A-Za-z_]/.test(character);
}

/** Prueft, ob ein Zeichen innerhalb eines Pseudo2-Bezeichners erlaubt ist. */
function isIdentifierPart(character: string): boolean {
  return /[A-Za-z0-9_]/.test(character);
}

/** Maskiert HTML-Steuerzeichen aus frei eingegebenem Quelltext. */
function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** Maskiert zusaetzlich Anfuehrungszeichen fuer sicher erzeugte HTML-Attribute. */
function escapeHtmlAttribute(value: string): string {
  return escapeHtml(value)
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('\n', '&#10;');
}

/**
 * Fuegt an der Cursorposition vier Leerzeichen ein und ersetzt dabei eine aktive
 * Auswahl. Anschliessend wird dieselbe Aktualisierung wie bei manueller Eingabe ausgeloest.
 */
function insertIndentation(): void {
  if (sourceEditor.value.slice(sourceEditor.selectionStart, sourceEditor.selectionEnd).includes('\n')) {
    void executeTextareaEdit(sourceEditor, 'indentLine'); return;
  }
  const revision = sourceRevision;
  if (document.execCommand('insertText', false, '    ')) return;
  sourceEditor.setRangeText('    ', sourceEditor.selectionStart, sourceEditor.selectionEnd, 'end');
  if (revision === sourceRevision) sourceEditor.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Schaltet die Zeilenkommentare um und behaelt Auswahl, Scrollposition und Undo bei. */
function toggleSelectedLineComments(): void {
  const { value, selectionStart, selectionEnd, selectionDirection, scrollTop, scrollLeft } = sourceEditor;
  const textDocument = TextDocument.create('memory:/editor.pseudo2', 'pseudo2', 0, value);
  const lines = value.split('\n');
  const edits = getLineCommentEdits([{
    start: textDocument.positionAt(selectionStart),
    end: textDocument.positionAt(selectionEnd)
  }], line => lines[line]);
  if (edits.length === 0) return;

  const offsetAfterEdits = (offset: number): number => {
    let delta = 0;
    for (const { range, newText } of edits) {
      const start = textDocument.offsetAt(range.start);
      if (offset < start) break;
      delta += newText.length - Math.min(offset - start, textDocument.offsetAt(range.end) - start);
    }
    return offset + delta;
  };
  const start = textDocument.offsetAt(edits[0].range.start);
  const end = textDocument.offsetAt(edits.at(-1)!.range.end);
  const updated = TextDocument.applyEdits(textDocument, edits);
  const replacement = updated.slice(start, end + updated.length - value.length);

  hideCompletion();
  suppressNextCompletion = true;
  const revision = sourceRevision;
  sourceEditor.setSelectionRange(start, end);
  // insertText behaelt den nativen Undo-Verlauf einer Textarea bei.
  if (!document.execCommand?.(replacement ? 'insertText' : 'delete', false, replacement)) {
    sourceEditor.setRangeText(replacement, start, end);
  }
  sourceEditor.setSelectionRange(offsetAfterEdits(selectionStart), offsetAfterEdits(selectionEnd), selectionDirection);
  sourceEditor.scrollTop = scrollTop;
  sourceEditor.scrollLeft = scrollLeft;
  if (sourceRevision === revision) sourceEditor.dispatchEvent(new Event('input', { bubbles: true }));
}

document.querySelector('#validate-button')?.addEventListener('click', () => {
  void runBusyAction(validateCurrentSource);
});
document.querySelector('#generate-button')?.addEventListener('click', () => {
  void runBusyAction(generateCurrentSource);
});
document.querySelector('#pretty-button')?.addEventListener('click', () => {
  void runBusyAction(prettyPrintCurrentSource);
});
const runButton = requireElement<HTMLButtonElement>('#run-button');
runButton.title = RUN_EDITOR_SHORTCUT.hint;
runButton.setAttribute('aria-keyshortcuts', RUN_EDITOR_SHORTCUT.aria);
requireElement('#run-shortcut-hint').textContent = `${RUN_EDITOR_SHORTCUT.hint}: ausf\u00fchren`;
runButton.addEventListener('click', () => {
  void runBusyAction(runCurrentSource);
});
document.querySelector('#debug-button')?.addEventListener('click', () => {
  document.querySelector<HTMLButtonElement>('[data-pane-restore="result"]:not([hidden])')?.click();
  showResultTab('debug');
  (debugStart.disabled ? debugControls : debugStart).focus();
});
debugStart.addEventListener('click', () => {
  void runBusyAction(debugCurrentSource);
});
document.querySelector('#trace-button')?.addEventListener('click', () => {
  void runBusyAction(() => runCurrentSource(true));
});
document.querySelector('#save-button')?.addEventListener('click', saveCurrentSource);

tracePrevious.addEventListener('click', () => selectTraceStep(selectedTraceStep - 1));
traceNext.addEventListener('click', () => selectTraceStep(selectedTraceStep + 1));
tracePosition.addEventListener('input', () => selectTraceStep(Number(tracePosition.value)));
debugContinue.addEventListener('click', () => resumeDebug('continue'));
debugStep.addEventListener('click', () => resumeDebug('step'));
debugOver.addEventListener('click', () => resumeDebug('over'));
debugOut.addEventListener('click', () => resumeDebug('out'));
debugPause.addEventListener('click', () => {
  if (!debugSession || debugPause.disabled) return;
  debugPauseRequested = true;
  updateDebugControls();
  debugSession.pause();
});
debugRestart.addEventListener('click', () => {
  if (!debugSession || debugRestart.disabled) return;
  debugRestartRequested = true;
  updateDebugControls();
  debugSession.stop();
});
requireElement<HTMLButtonElement>('#debug-condition').addEventListener('click', () => {
  const line = sourceEditor.value.slice(0, sourceEditor.selectionStart).split('\n').length;
  openBreakpointCondition(line);
});
debugStop.addEventListener('click', () => debugSession?.stop());
installDebugShortcuts(sourceFocused, () => showResultTab('debug'), () => {
  const line = sourceEditor.value.slice(0, sourceEditor.selectionStart).split('\n').length;
  setBreakpoint(line, breakpoints.has(line) ? undefined : { enabled: true });
});

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-result-tab]')) {
  button.addEventListener('click', () => {
    const tab = button.dataset.resultTab as ResultTab | undefined;
    if (tab) {
      showResultTab(tab);
    }
  });
}

sourceEditor.addEventListener('input', () => {
  workspace.update(sourceEditor.value);
  debugSession?.stop();
  debugSession = undefined;
  bindBreakpoint = undefined;
  debugPauseRequested = false;
  debugRestartRequested = false;
  debugWatches.setContext();
  const source = sourceEditor.value;
  if (breakpoints.size && source !== breakpointSource) {
    const shifted = rebaseTextareaBreakpoints(breakpointSource, source, getBreakpointRows());
    breakpoints.clear();
    for (const { line, ...point } of shifted) breakpoints.set(line, point);
    syncBreakpoints();
  }
  breakpointSource = source;
  sourceRevision++;
  executedRevision = -1;
  debugPaused = undefined;
  debugOutput = [];
  resultValues.debug = 'Quelltext ge\u00e4ndert. Debug-Lauf erneut starten.';
  clearTrace();
  editorDiagnostics = [];
  activeEditorDiagnostic = undefined;
  resultValues.diagnostics = 'Quelltext ge\u00e4ndert. Erneut validieren.';
  updateEditorPresentation();
  showEditorDiagnostic(undefined);
  setStatus('Ge\u00e4ndert');
  showVariables([]);
  if (activeResultTab === 'diagnostics' || activeResultTab === 'trace' || activeResultTab === 'debug') {
    showResultTab(activeResultTab);
  }
  scheduleLiveValidation();
  if (suppressNextCompletion) {
    suppressNextCompletion = false;
  } else {
    scheduleCompletion();
  }
});
sourceEditor.addEventListener('scroll', () => {
  syncEditorScroll();
  if (!completionList.hidden) positionCompletion();
});
sourceEditor.addEventListener('click', () => {
  hideCompletion();
  updateActiveEditorDiagnostic();
});
sourceEditor.addEventListener('keyup', event => {
  if (event.key !== 'Escape') updateActiveEditorDiagnostic();
});
sourceEditor.addEventListener('blur', () => {
  if (!editorDiagnostic.matches(':hover')) showEditorDiagnostic(undefined);
});
sourceEditor.addEventListener('pointerdown', () => showEditorDiagnostic(undefined));
editorStack.addEventListener('pointermove', hoverEditorDiagnostic);
editorStack.addEventListener('pointerleave', scheduleDiagnosticHide);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') showEditorDiagnostic(undefined);
});
new ResizeObserver(() => showEditorDiagnostic(undefined)).observe(editorStack);
installTextareaEditorShortcuts(sourceEditor, () => !completionList.hidden, {
  toggleLineComments: toggleSelectedLineComments,
  showCompletions: () => scheduleCompletion(true),
  nextCompletion: () => moveCompletion(1),
  previousCompletion: () => moveCompletion(-1),
  acceptCompletion: () => acceptCompletion(selectedCompletion),
  dismissCompletions: hideCompletion,
  indent: insertIndentation,
  run: () => runButton.click(),
  edit: command => {
    if (codeEditor) { void codeEditor.edit(command).catch(error => setStatus(String(error), 'error')); return; }
    if (command === 'toggleComment') { toggleSelectedLineComments(); return; }
    void executeTextareaEdit(sourceEditor, command).catch(error => setStatus(error instanceof Error ? error.message : String(error), 'error'));
  }
});

lineNumbers.addEventListener('click', event => {
  const breakpointTarget = event.target instanceof Element
    ? event.target.closest<HTMLElement>('[data-breakpoint-line]')
    : undefined;
  if (breakpointTarget) {
    const breakpointLine = Number(breakpointTarget.dataset.breakpointLine);
    if (Number.isInteger(breakpointLine)) {
      if (event.shiftKey) {
        openBreakpointCondition(breakpointLine);
        return;
      }
      setBreakpoint(breakpointLine, breakpoints.has(breakpointLine) ? undefined : { enabled: true });
    }
    return;
  }
  const target = event.target instanceof Element
    ? event.target.closest<HTMLElement>('[data-diagnostic-line]')
    : undefined;
  const line = Number(target?.dataset.diagnosticLine);
  if (!Number.isInteger(line)) {
    return;
  }

  const diagnostic = [...editorDiagnostics]
    .filter(candidate => candidate.line <= line && candidate.endLine >= line)
    .sort((left, right) => diagnosticPriority(left) - diagnosticPriority(right))[0];
  if (diagnostic) {
    revealEditorDiagnostic(diagnostic);
  }
});

const breakpointDraft = loadBreakpointDraft(BREAKPOINT_DRAFT_KEY, () => services.Pseudo2.parser.LangiumParser);
workspace = new Pseudo2Workspace(breakpointDraft?.source ?? DEFAULT_SOURCE, 'pseudo2.workspace.standalone.v1');
programSource = workspace.compile();
displayedFile = workspace.activeFile;
sourceEditor.value = workspace.source;
breakpointSource = sourceEditor.value;
for (const path of Object.keys(workspace.files)) {
  const draft = loadBreakpointDraft(`${BREAKPOINT_DRAFT_KEY}:${path}`, () => services.Pseudo2.parser.LangiumParser);
  if (draft && draft.source === workspace.files[path]) fileBreakpoints.set(path, draft.breakpoints);
}
const restoredPoints = workspace.activeFile ? fileBreakpoints.get(workspace.activeFile)
  ?? (breakpointDraft && breakpointDraft.source === workspace.source ? breakpointDraft.breakpoints : []) : [];
for (const { line, ...point } of restoredPoints) breakpoints.set(line, point);
if (workspace.activeFile) saveBreakpointDraft(`${BREAKPOINT_DRAFT_KEY}:${workspace.activeFile}`, workspace.source, restoredPoints);
installCompactEditorHeader(requireElement<HTMLElement>('.app-shell'));
let foldSource = '', foldRanges: { from: number; to: number }[] = [];
codeEditor = new StandaloneCodeEditor(editorStack, sourceEditor, {
  workspace, highlight: source => highlightPseudo2(source, []), completionOpen: () => !completionList.hidden,
  changedView: () => { hideCompletion(); updateEditorPresentation(); },
  breakpoint(line, condition) { if (condition) openBreakpointCondition(line); else setBreakpoint(line, breakpoints.has(line) ? undefined : { enabled: true }); },
  folds(source) {
    if (source === foldSource) return foldRanges;
    foldSource = source; foldRanges = [];
    const program = services.Pseudo2.parser.LangiumParser.parse<Program>(source).value;
    const blocks = new Set(['FunctionDeclaration', 'StructDeclaration', 'IfStatement', 'WhileLoop', 'ForLoop', 'DoWhileLoop']);
    for (const node of AstUtils.streamAst(program)) {
      const cst = node.$cstNode;
      if (!blocks.has(node.$type) || !cst || cst.range.end.line <= cst.range.start.line) continue;
      const from = source.indexOf('\n', cst.offset); let to = Math.min(cst.end, source.length);
      while (to > from && /\s/.test(source[to - 1])) to--;
      const lastLine = source.lastIndexOf('\n', to - 1);
      if (source.slice(lastLine + 1, to).trim() === '}') to = lastLine;
      if (from >= 0 && to > from) foldRanges.push({ from, to });
    }
    return foldRanges;
  }
});
mountWorkspaceView(requireElement<HTMLElement>('.editor-pane'), workspace, {
  editorName: 'Pseudo2 Standalone (Offline-Editor)',
  isEditorFocused: sourceFocused,
  focusEditor: focusSource,
  selection: () => ({ from: sourceEditor.selectionStart, to: sourceEditor.selectionEnd }),
  selectRange: (from, to) => { codeEditor!.reveal(from, to); focusSource(); },
  split: () => codeEditor!.split(),
  fold: command => codeEditor!.fold(command),
  edit(command) {
    if (codeEditor) return codeEditor.edit(command);
    focusSource();
    if (command === 'toggleComment') return toggleSelectedLineComments();
    const revision = sourceRevision, path = workspace.activeFile;
    return executeTextareaEdit(sourceEditor, command,
      () => editorTabOpen && revision === sourceRevision && path === workspace.activeFile);
  },
  lineCount: () => sourceEditor.value.split('\n').length,
  goToLine(line) {
    const start = sourcePositionToOffset(sourceEditor.value, getLineStarts(sourceEditor.value), line, 1);
    focusSource(); sourceEditor.setSelectionRange(start, start);
    sourceEditor.scrollTop = (line - 1) * (Number.parseFloat(getComputedStyle(sourceEditor).lineHeight) || 21.7);
  },
  onEditorVisibilityChange(open) {
    editorTabOpen = open;
    actionButtons.forEach(button => { button.disabled = actionInProgress || !open; });
    requireElement<HTMLButtonElement>('#debug-button').disabled = !open;
    if (!open) {
      debugSession?.stop(); debugSession = undefined; debugPaused = undefined;
      sourceRevision++; executedRevision = -1; cancelLiveValidation(); hideCompletion(); clearTrace();
      debugWatches.setContext(); showVariables([]);
    } else scheduleLiveValidation();
    updateDebugControls();
  }
});
installPaneLayout(requireElement<HTMLElement>('.workspace'), [
  requireElement<HTMLElement>('.editor-pane'), requireElement<HTMLElement>('.result-pane'), requireElement<HTMLElement>('.variables-pane')
], {
  storageKey: 'pseudo2.panes.standalone.v1', ratios: [.55, .29, .16], minSizes: [300, 220, 150], stackAt: 850,
  collapsible: [{ index: 1, id: 'result', label: 'Ergebnis' }, { index: 2, id: 'variables', label: 'Variablen' }],
  fullscreenEditor: requireElement<HTMLElement>('.editor-pane'),
  fullscreenOutput: { source: resultContent, read: () => resultValues.output }
});
for (const [path, source] of Object.entries(workspace.files)) fileSources.set(path, source);
workspace.subscribe((kind, change) => {
  if (kind === 'content') { fileSources.set(workspace.activeFile, workspace.source); return; }
  const move = change?.type === 'move' ? change : undefined;
  if (change?.type === 'delete') {
    fileBreakpoints.delete(change.path); fileViews.delete(change.path); fileSources.delete(change.path);
    saveBreakpointDraft(`${BREAKPOINT_DRAFT_KEY}:${change.path}`, '', []);
    saveBreakpointDraft(BREAKPOINT_DRAFT_KEY, '', []);
  }
  if (move) {
    const points = displayedFile === move.from ? getBreakpointRows() : fileBreakpoints.get(move.from);
    if (points) fileBreakpoints.set(move.to, points);
    fileBreakpoints.delete(move.from);
    const view = fileViews.get(move.from); if (view) fileViews.set(move.to, view);
    fileViews.delete(move.from); fileSources.delete(move.from); fileSources.set(move.to, workspace.files[move.to]);
    if (displayedFile === move.from) displayedFile = move.to;
    saveBreakpointDraft(`${BREAKPOINT_DRAFT_KEY}:${move.to}`, workspace.files[move.to], points ?? []);
    saveBreakpointDraft(`${BREAKPOINT_DRAFT_KEY}:${move.from}`, '', []);
      saveBreakpointDraft(BREAKPOINT_DRAFT_KEY, '', []);
  }
  if (change) { projectDiagnostics = []; setEditorDiagnostics([]); }
  for (const [path, source] of fileSources) {
    if (workspace.files[path] !== source) { fileBreakpoints.delete(path); fileViews.delete(path); }
  }
  fileSources.clear();
  for (const [path, source] of Object.entries(workspace.files)) fileSources.set(path, source);
  if (displayedFile !== workspace.activeFile || sourceEditor.value !== workspace.source) {
    if (workspace.files[displayedFile] === sourceEditor.value) {
      fileViews.set(displayedFile, { start: sourceEditor.selectionStart, end: sourceEditor.selectionEnd, top: sourceEditor.scrollTop, left: sourceEditor.scrollLeft });
      fileBreakpoints.set(displayedFile, getBreakpointRows());
    }
    displayedFile = workspace.activeFile;
    sourceEditor.value = workspace.source;
    breakpointSource = workspace.source;
    breakpoints.clear();
    for (const { line, ...point } of fileBreakpoints.get(displayedFile) ?? []) breakpoints.set(line, point);
    renderBreakpointList(getBreakpointRows());
    const view = fileViews.get(displayedFile);
    sourceEditor.setSelectionRange(view?.start ?? 0, view?.end ?? 0);
    sourceEditor.scrollTop = view?.top ?? 0; sourceEditor.scrollLeft = view?.left ?? 0;
    hideCompletion();
    setEditorDiagnostics(projectDiagnostics.filter(diagnostic => !diagnostic.path || diagnostic.path === displayedFile));
    updateEditorPresentation();
  }
  if (kind === 'structure') {
    sourceEditor.dispatchEvent(new Event('input'));
    programSource = workspace.compile();
    if (change) {
      resultValues.output = 'Noch nicht ausgef\u00fchrt.'; resultValues.javascript = 'Noch nicht generiert.';
      resultValues.pretty = 'Noch nicht generiert.'; showResultTab('output');
    }
  } else if (!navigatingProgramSource) {
    debugSession?.stop();
    debugSession = undefined;
    programSource = workspace.compile();
    sourceRevision++;
    executedRevision = -1;
    debugPaused = undefined;
    bindBreakpoint = undefined;
    debugWatches.setContext();
    clearTrace();
    resultValues.output = 'Noch nicht ausgef\u00fchrt.';
    resultValues.javascript = 'Noch nicht generiert.';
    resultValues.pretty = 'Noch nicht generiert.';
    resultValues.debug = 'Noch kein Debug-Lauf gestartet.';
    showVariables([]);
    showResultTab('output');
    updateDebugControls();
    scheduleLiveValidation();
  }
});
renderBreakpointList(getBreakpointRows());
languageVersion.textContent = `v${PSEUDO2_VERSION}`;
updateEditorPresentation();
showResultTab('output');
focusSource();
scheduleLiveValidation();
