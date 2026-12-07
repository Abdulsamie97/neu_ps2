const quoted = value => `„${value.trim()}“`;
const clean = value => value.trim().replace(/;\s*$/, '');

export const commentedExtensions = new Set(['.c', '.cpp', '.h', '.gh', '.java', '.javaspec', '.rs', '.rsspec', '.scala']);

export function splitLines(text) {
    return (text.match(/[^\r\n]*(?:\r\n|\n|\r|$)/g) ?? []).filter(Boolean).map(part => {
        const ending = part.match(/(?:\r\n|\n|\r)$/)?.[0] ?? '';
        return { text: part.slice(0, part.length - ending.length), ending };
    });
}

function splitOperator(text, operators) {
    let depth = 0;
    let quote;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (quote) {
            if (char === '\\') i++;
            else if (char === quote) quote = undefined;
            continue;
        }
        if (char === '"' || char === "'") { quote = char; continue; }
        if ('([{'.includes(char)) depth++;
        else if (')]}'.includes(char)) depth--;
        if (depth !== 0 || i === 0) continue;
        const operator = operators.find(op => text.startsWith(op, i) && !(op === '-' && text[i + 1] === '>') && !(op === '>' && text[i - 1] === '-'));
        if (operator && text.slice(i + operator.length).trim()) return [text.slice(0, i), operator, text.slice(i + operator.length)];
    }
    return undefined;
}

export function explainExpression(raw, depth = 0) {
    const text = clean(raw);
    if (!text) return 'kein zusätzlicher Wert';
    if (depth > 2 || text.length > 180) return quoted(text);
    if (text === 'true') return 'wahr';
    if (text === 'false') return 'falsch';
    if (text === 'emp') return 'es werden hier keine Heap-Ressourcen verlangt';
    if (text === 'null' || text === 'nullptr' || text === 'None') return 'kein Objekt beziehungsweise kein Wert';
    if (text === 'nil' || text === '[]') return 'die leere logische Liste';
    if (/^-?\d+(?:\.\d+)?$/.test(text)) return text;
    if (/^"(?:[^"\\]|\\.)*"$/.test(text)) return `der Text ${quoted(text.slice(1, -1))}`;
    for (const [operators, words] of [
        [['||'], { '||': 'oder' }], [['&&'], { '&&': 'und' }],
        [['==', '!=', '<=', '>=', '<', '>'], { '==': 'ist gleich', '!=': 'ist ungleich', '<=': 'ist höchstens', '>=': 'ist mindestens', '<': 'ist kleiner als', '>': 'ist größer als' }],
        [['+', '-'], { '+': 'plus', '-': 'minus' }], [['*', '/', '%'], { '*': 'mal', '/': 'geteilt durch', '%': 'Rest bei Division durch' }]
    ]) {
        const parts = splitOperator(text, operators);
        if (parts) return `${explainExpression(parts[0], depth + 1)} ${words[parts[1]]} ${explainExpression(parts[2], depth + 1)}`;
    }
    const field = text.match(/^([A-Za-z_]\w*)(?:->|\.)([A-Za-z_]\w*)$/);
    if (field) return `das Feld ${quoted(field[2])} von ${quoted(field[1])}`;
    const index = text.match(/^([A-Za-z_]\w*)\[([^\]]+)\]$/);
    if (index) return `das Element von ${quoted(index[1])} am Index ${quoted(index[2])}`;
    if (text.startsWith('!') && !text.startsWith('!=')) return `nicht (${explainExpression(text.slice(1), depth + 1)})`;
    return quoted(text);
}

function explainAssertion(expression) {
    const text = clean(expression);
    if (text === 'true') return 'keine zusätzliche inhaltliche Bedingung';
    if (text === 'false') return 'eine unmögliche Bedingung; diese Stelle darf unter den Voraussetzungen nicht erreichbar sein';
    if (text === 'emp') return 'keine Heap-Ressourcen';
    const hints = [];
    if (text.includes('|->')) hints.push('„|->“ beschreibt Besitz an einer Speicherstelle und deren gespeicherten Wert, keine Zuweisung');
    if (text.includes('&*&')) hints.push('„&*&“ verbindet getrennte Ressourcenansprüche; bei reinen Aussagen müssen beide gelten');
    if (/\?\w+/.test(text)) hints.push('ein Name mit „?“ bindet den an dieser Stelle vorgefundenen logischen Wert');
    if (/\bresult\b/.test(text)) hints.push('„result“ steht für den Rückgabewert');
    if (/\bmalloc_block/.test(text)) hints.push('der Allokationsnachweis wird unter anderem für die spätere Freigabe gebraucht');
    if (/\[[^\]]+\]/.test(text)) hints.push('eckige Klammern können hier einen Ressourcenanteil oder einen Speicherbereich beschreiben; maßgeblich ist die konkrete Schreibweise');
    return `${hints.length ? quoted(text) : explainExpression(text)}${hints.length ? `. ${hints.join('. ')}` : ''}`;
}

const knownCalls = {
    free: 'Gibt den angegebenen dynamisch reservierten Speicher frei. Dafür muss das Programm die nötigen Besitzrechte haben.',
    malloc: 'Reserviert Speicher auf dem Heap; der Aufrufer muss einen möglichen Fehlschlag behandeln und den Speicher später passend freigeben.',
    abort: 'Bricht die Programmausführung ab; dieser Aufruf kehrt nicht normal zurück.',
    memcpy: 'Kopiert Bytes zwischen nicht überlappenden Speicherbereichen. Quell- und Zielgröße müssen zu den Verträgen passen.',
    memmove: 'Verschiebt Bytes; im Gegensatz zu memcpy dürfen sich Quell- und Zielbereich überlappen.',
    memset: 'Füllt einen Speicherbereich byteweise mit dem angegebenen Wert.',
    printf: 'Formatiert Werte und schreibt sie auf die Standardausgabe.',
    sprintf: 'Formatiert Werte in einen Zielpuffer. Der Puffer muss groß genug sein.',
    strlen: 'Bestimmt die Länge eines nullterminierten C-Strings, ohne das abschließende Nullzeichen mitzuzählen.',
    fclose: 'Schließt die angegebene Datei und gibt die zugehörigen Ressourcen zurück.',
    lock: 'Fordert eine Sperre an; der genaue Schutz des gemeinsamen Zustands steht im Lock-Vertrag.',
    unlock: 'Gibt eine Sperre nach ihrem Vertrag wieder frei.'
};

function declaration(text) {
    return text.match(/^(?:(?:static|inline|public|private|protected|final|synchronized|abstract|extern|const|volatile|lemma|lemma_auto|fixpoint)\s+)*(?:void|bool|boolean|byte|int|char|short|long|unsigned|signed|float|double|real|size_t|uintptr_t|struct\s+\w+|enum\s+\w+|[A-Za-z_]\w*_t|[A-Z]\w*)(?:<[^;{}]*>)?(?:\s+(?:long|int|char|short))?(?:\[\])?[\s*&]+([A-Za-z_]\w*)\s*\(([^;]*)\)\s*(?:\{|;|$|\/\/)/);
}

function ifCondition(text) {
    if (!/^if\b/.test(text)) return undefined;
    const rest = text.slice(2).trim();
    if (!rest.startsWith('(')) return rest.replace(/\s*\{.*$/, '');
    let depth = 0;
    let quote;
    for (let i = 0; i < rest.length; i++) {
        const char = rest[i];
        if (quote) {
            if (char === '\\') i++;
            else if (char === quote) quote = undefined;
        } else if (char === '"' || char === "'") quote = char;
        else if (char === '(') depth++;
        else if (char === ')' && --depth === 0) return rest.slice(1, i);
    }
    return rest;
}

export function explainCodeLine(raw, { ghost = false, inComment = false, inLiteral = false, continuation = false } = {}) {
    let text = raw.replace(/^\uFEFF/, '').trim();
    if (!text) return { kind: 'leer', explanation: 'Leerzeile zur Gliederung; sie führt nichts aus.' };
    if (inLiteral) return { kind: 'literal', explanation: 'Diese Zeile gehört zu einem mehrzeiligen Textliteral. Ihr Inhalt ist Dateninhalt und wird hier nicht als Programmcode erläutert.' };
    if (continuation) return { kind: 'fortsetzung', explanation: 'Diese Zeile setzt die vorherige, mit einem Rückstrich fortgesetzte Zeile fort. Makro, Anweisung oder Kommentar müssen deshalb zusammen gelesen werden; dies ist keine getrennt erklärte Anweisung.' };
    if (/^\/\/[!/]?\s*verifast_options\{|^\/\/\s*verifast_options\{/.test(text)) return { kind: 'optionen', explanation: 'VeriFast-Optionen für diese Datei. Sie werden bei einem passenden Aufruf mit -read_options_from_source_file eingelesen und können den Prüfumfang ändern.' };
    const opensGhost = text.startsWith('/*@');
    const ghostLine = text.startsWith('//@') || opensGhost;
    if ((inComment && !ghost) || (!ghostLine && /^(?:\/\/|\/\*|\*\/)/.test(text))) {
        return { kind: 'kommentar', explanation: 'Vorhandener Kommentar der Autoren. Er erläutert den Quelltext und ist keine ausführbare Anweisung.' };
    }
    ghost ||= ghostLine;
    text = text.replace(/^\/\/@\s*|^\/\*@\s*/, '').replace(/@\*\/$/, '').trim();
    if (!text) return { kind: 'ghost-grenze', explanation: opensGhost ? 'Hier beginnt ein VeriFast-Spezifikationsblock. Die folgenden Beweisaussagen sind kein normaler Laufzeitcode.' : 'Hier endet der VeriFast-Spezifikationsblock.' };
    const clause = text.match(/^(requires|ensures|req|ens|invariant|inv|decreases|terminates|on_unwind_ens)\b\s*(.*)/);
    if (clause) {
        const [, keyword, body] = clause;
        const start = ({ requires: 'Vor dem Aufruf muss gelten', req: 'Vor dem Aufruf muss gelten', ensures: 'Bei normaler Rückkehr muss gelten', ens: 'Bei normaler Rückkehr muss gelten', invariant: 'Diese Aussage muss am Schleifenkopf gelten und nach einem Durchlauf wiederhergestellt werden', inv: 'Diese Aussage muss am Schleifenkopf gelten und nach einem Durchlauf wiederhergestellt werden', decreases: 'Dieses Maß muss bei der betreffenden Wiederholung kleiner werden und kann so Terminierung begründen', terminates: 'Der Vertrag fordert zusätzlich, dass die Funktion terminiert', on_unwind_ens: 'Diese Bedingung gilt für den angegebenen Unwind-/Panik-Ausgang' })[keyword];
        return { kind: 'vertrag', explanation: `${start}${clean(body) ? `: ${explainAssertion(body)}` : '; die Aussage kann in den nächsten Zeilen folgen'}.` };
    }
    const proof = text.match(/^(open|close|leak|split_fraction|merge_fractions|produce_lemma_function_pointer_chunk|produce_function_pointer_chunk)\b\s*(.*)/);
    if (ghost && proof) {
        const meanings = { open: 'Faltet das genannte Prädikat auf, sodass seine einzelnen Ressourcen im Beweis verfügbar werden', close: 'Fasst passende Ressourcen wieder zum genannten Prädikat zusammen', leak: 'Gibt Ressourcen im Beweis bewusst auf; das ist keine normale Speicherfreigabe', split_fraction: 'Teilt eine Zugriffsberechtigung in Anteile auf', merge_fractions: 'Führt passende Berechtigungsanteile zusammen', produce_lemma_function_pointer_chunk: 'Weist nach, dass ein Lemma-Funktionszeiger den verlangten Vertrag erfüllt', produce_function_pointer_chunk: 'Weist nach, dass ein Funktionszeiger zum angegebenen Vertrag passt' };
        return { kind: 'beweisschritt', explanation: `${meanings[proof[1]]}: ${quoted(clean(proof[2]))}. Der Laufzeitwert wird dadurch nicht direkt geändert.` };
    }
    const assertion = text.match(/^(?:assert|assume)\s*(?:\((.*)\)|(.+));?$/);
    if (assertion) {
        const assumption = text.startsWith('assume');
        return { kind: assumption ? 'annahme' : 'pruefung', explanation: assumption ? `Nimmt ohne Beweis an: ${explainAssertion(assertion[1] ?? assertion[2])}. Das ist eine zusätzliche Vertrauensannahme, kein bewiesenes Ergebnis.` : `Fordert an dieser Stelle: ${explainAssertion(assertion[1] ?? assertion[2])}. Ob dies nur im Beweis oder auch zur Laufzeit geprüft wird, hängt von der konkreten assert-Form und dem Sprachkontext ab.` };
    }
    const include = text.match(/^#\s*include\s+(.+)/);
    if (include) return { kind: 'include', explanation: `Bindet ${quoted(include[1])} ein. Diese Datei kann Typen, Funktionen oder VeriFast-Verträge bereitstellen.` };
    const directive = text.match(/^#\s*(\w+)\b\s*(.*)/);
    if (directive) {
        const actions = { define: 'Legt ein Präprozessor-Makro fest', if: 'Beginnt einen bedingten Präprozessorabschnitt', ifdef: 'Prüft, ob ein Makroname definiert ist', ifndef: 'Prüft, ob ein Makroname noch nicht definiert ist', else: 'Beginnt die andere Variante des Präprozessorabschnitts', elif: 'Prüft die nächste Präprozessorbedingung', endif: 'Beendet den bedingten Präprozessorabschnitt', undef: 'Entfernt eine Makrodefinition', pragma: 'Gibt eine besondere Anweisung an die Werkzeugkette', error: 'Erzeugt einen Präprozessorfehler', line: 'Ändert die logische Quelltextposition für nachfolgende Zeilen' };
        return { kind: 'praeprozessor', explanation: `${actions[directive[1]] ?? 'Präprozessoranweisung'}${directive[2] ? `: ${quoted(directive[2])}` : ''}. Das geschieht vor der normalen Programmausführung.` };
    }
    if (/^(?:import|package|use|mod|extern crate)\b/.test(text)) return { kind: 'einbindung', explanation: `Ordnet die Datei einem Modul/Paket zu oder macht Namen aus einer anderen Einheit verfügbar: ${quoted(clean(text))}.` };
    const type = text.match(/^(?:(?:pub(?:\([^)]*\))?|public|private|protected|abstract|final|static)\s+)*(struct|class|enum|trait|interface|inductive)\s+(\w+)(?:<[^;{}]*>)?(?:\s*(?::|extends\b|implements\b)[^{;]*)?\s*(?:\{|;|=|$)/);
    if (type) return { kind: 'typ', explanation: `Beschreibt einen Typ beziehungsweise eine Typschnittstelle: ${quoted(`${type[1]} ${type[2]}`)}. Die folgenden Felder, Varianten oder Methoden legen seine Struktur fest; dadurch wird noch kein Objekt angelegt.` };
    if (/^typedef\b/.test(text)) return { kind: 'typ', explanation: `Führt einen Typnamen beziehungsweise eine Typdefinition ein: ${quoted(text)}. Das ist keine normale Variablenzuweisung.` };
    const predicate = text.match(/^(predicate(?:_family(?:_instance)?|_ctor)?|copredicate|pred|box_class|handle_predicate|action|fixpoint|fix|lemma(?:_auto)?|lem)\b\s*(.*)/);
    if (ghost && predicate) return { kind: 'beweisdefinition', explanation: `${({ predicate: 'Definiert eine benannte Beschreibung von Speicherbesitz und logischen Eigenschaften', pred: 'Definiert eine benannte Beschreibung von Speicherbesitz und logischen Eigenschaften', box_class: 'Definiert gemeinsamen logischen Zustand und zulässige Änderungen daran', fixpoint: 'Definiert eine reine mathematische Funktion für die Spezifikation', fix: 'Definiert eine reine mathematische Funktion für die Spezifikation', lemma: 'Beginnt ein Hilfslemma, dessen Vertrag durch seinen Beweis erfüllt werden muss', lem: 'Beginnt ein Hilfslemma, dessen Vertrag durch seinen Beweis erfüllt werden muss' })[predicate[1]] ?? 'Beginnt eine benannte VeriFast-Beweisdefinition'}: ${quoted(clean(predicate[2]))}.` };
    const rustFunction = text.match(/^(?:(?:pub(?:\([^)]*\))?|unsafe|async|const)\s+)*fn\s+(\w+)(?:<.*>)?\s*\((.*)\)/);
    const func = rustFunction ?? declaration(text);
    if (func) return { kind: 'funktion', explanation: `Beschreibt die Funktion oder Methode ${quoted(func[1])}${func[2].trim() ? ` mit Parametern ${quoted(func[2])}` : ' ohne ausdrücklich genannte Parameter'}. Ihr Vertrag und ihr Rumpf legen fest, was sie voraussetzt und bewirkt.` };
    if (/^\{\s*$/.test(text)) return { kind: 'block', explanation: 'Hier beginnt der zusammengehörige Anweisungs- oder Definitionsblock.' };
    if (/^\};?\s*$/.test(text)) return { kind: 'block', explanation: 'Hier endet der zuletzt geöffnete Block beziehungsweise die betreffende Definition.' };
    if (/^\}?\s*else\b/.test(text)) return { kind: 'zweig', explanation: 'Dieser Zweig wird genommen, wenn die vorherige if-Bedingung nicht erfüllt ist; bei else if wird anschließend die nächste Bedingung geprüft.' };
    const conditional = ifCondition(text);
    if (conditional !== undefined) return { kind: 'zweig', explanation: `Prüft die Bedingung ${quoted(conditional)}. Nur wenn sie wahr ist, wird der zugehörige Zweig ausgeführt; ein Rumpf kann auch noch in derselben Zeile stehen.` };
    if (/^while\b/.test(text)) return { kind: 'schleife', explanation: `Wiederholt den zugehörigen Rumpf, solange die while-Bedingung wahr ist: ${quoted(text)}. Nach jedem Durchlauf wird die Bedingung erneut geprüft.` };
    if (/^for\b/.test(text)) return { kind: 'schleife', explanation: `Beginnt eine for-Schleife: ${quoted(text)}. Je nach Schreibweise sind Start, Wiederholungsbedingung und Fortschaltung oder der durchlaufene Wertebereich angegeben.` };
    if (/^do\b/.test(text)) return { kind: 'schleife', explanation: 'Beginnt eine do-Schleife. Ihr Rumpf wird zunächst ausgeführt, die zugehörige while-Bedingung wird danach geprüft.' };
    if (/^(?:switch|match)\b/.test(text)) return { kind: 'fallunterscheidung', explanation: `Beginnt eine Fallunterscheidung über den angegebenen Wert: ${quoted(text)}. Die folgenden Fälle behandeln unterschiedliche Werte oder Varianten.` };
    if (/^(?:case\b|default\s*:)|=>/.test(text)) return { kind: 'fall', explanation: `Beschreibt einen Fall und gegebenenfalls dessen Ergebnis: ${quoted(text)}. Der Fall gehört zur umgebenden switch-/match- oder Musterunterscheidung.` };
    if (/^return\b/.test(text)) return { kind: 'rueckgabe', explanation: clean(text.slice(6)) ? `Beendet den aktuellen Aufruf und gibt ${explainExpression(text.slice(6))} zurück.` : 'Beendet den aktuellen Aufruf ohne Rückgabewert.' };
    if (/^(break|continue)\b/.test(text)) return { kind: 'sprung', explanation: text.startsWith('break') ? 'Verlässt die betreffende Schleife oder Fallunterscheidung; der nachfolgende Code außerhalb wird fortgesetzt.' : 'Überspringt den restlichen Schleifenrumpf und setzt mit der nächsten Iteration fort.' };
    if (/^goto\b/.test(text)) return { kind: 'sprung', explanation: `Springt zu der genannten Sprungmarke: ${quoted(clean(text.slice(4)))}.` };
    if (/^unsafe\b/.test(text)) return { kind: 'unsafe', explanation: 'Beginnt einen Unsafe-Bereich. Rust erlaubt hier besondere Operationen; ihre Sicherheitsvoraussetzungen müssen trotzdem eingehalten und gegebenenfalls mit VeriFast bewiesen werden.' };
    const rustVariable = text.match(/^(?:let\s+(?:mut\s+)?|(?:pub\s+)?(?:const|static)\s+)(\w+)(?:\s*:\s*[^=]+)?\s*=\s*(.*)/);
    const cVariable = text.match(/^(?:(?:static|const|volatile|final|public|private|protected)\s+)*(?:struct\s+\w+|void|bool|boolean|byte|int|char|short|long|unsigned|signed|float|double|real|size_t|[A-Z]\w*|[A-Za-z_]\w*_t)(?:\s+(?:int|long|char|short))?[\s*&]+(\w+)(?:\[[^\]]*\])?\s*(?:=\s*(.*)|;)$/);
    const variable = rustVariable ?? cVariable;
    if (variable) return { kind: 'deklaration', explanation: variable[2] ? `Deklariert ${quoted(variable[1])} und setzt den Anfangswert auf ${explainExpression(variable[2])}.${/\bmalloc\s*\(/.test(variable[2]) ? ' malloc fordert dabei Heap-Speicher an; ein Fehlschlag muss anschließend behandelt werden.' : ''}` : `Deklariert ${quoted(variable[1])}. Der Typ links vom Namen legt fest, welche Werte gespeichert werden können. Ein ausdrücklicher Anfangswert wird hier nicht zugewiesen.` };
    if (!ghost && /\bmalloc\s*\(/.test(text)) return { kind: 'allokation', explanation: `Fordert dynamischen Speicher an und verwendet das Ergebnis in ${quoted(text)}. Ein Null-Ergebnis bedeutet bei malloc, dass die Reservierung fehlgeschlagen ist.` };
    const assign = text.match(/^(.+?)\s*(\+=|-=|\*=|\/=|%=|=(?!=|>))\s*(.+?);?$/);
    if (assign && !text.includes('|->')) {
        const [, target, op, value] = assign;
        return { kind: ghost ? 'ghost-zuweisung' : 'zuweisung', explanation: op === '=' ? `Setzt ${explainExpression(target)} auf ${explainExpression(value)}${ghost ? ' im logischen Beweiszustand' : ''}.` : `Ändert ${explainExpression(target)} mit ${quoted(op)} und ${explainExpression(value)}. Der bisherige Wert wird dabei mit dem rechten Wert verrechnet${ghost ? '; dies ist Ghost-Code' : ''}.` };
    }
    if (/(?:\+\+|--)/.test(text)) return { kind: 'fortschaltung', explanation: `Erhöht bei „++“ einen Wert um eins beziehungsweise verringert ihn bei „--“ um eins: ${quoted(text)}. Präfix- und Postfix-Schreibweise unterscheiden sich, wenn der Ausdruckswert weiterverwendet wird.` };
    const call = text.match(/^([\w:.]+)\s*\((.*)\)\s*;?$/);
    if (call) return { kind: ghost ? 'lemmaaufruf' : 'aufruf', explanation: ghost ? `Wendet ${quoted(call[1])} mit ${quoted(call[2])} im Beweis an. Welche Aussage dadurch verfügbar wird, steht im Vertrag dieses Hilfslemmas beziehungsweise der Beweisoperation.` : knownCalls[call[1]] ?? `Ruft ${quoted(call[1])}${call[2] ? ` mit ${quoted(call[2])}` : ' ohne Argumente'} auf. Die genaue Wirkung und die nötigen Voraussetzungen stehen in dessen Definition oder Vertrag.` };
    if (ghost) return { kind: 'beweisfortsetzung', explanation: `Teil einer logischen Definition oder eines Vertrags: ${explainAssertion(text)}. Zusammen mit den angrenzenden Zeilen lesen; diese Zeile ist kein normaler Laufzeitbefehl.` };
    return { kind: 'fortsetzung', explanation: `Fortsetzung der umgebenden Deklaration oder Anweisung: ${quoted(text)}. Die vollständige Bedeutung ergibt sich erst mit den benachbarten Zeilen; hierfür wird keine eigenständige Wirkung unterstellt.` };
}

function advanceLexicalState(text, state, extension) {
    const rust = extension === '.rs' || extension === '.rsspec';
    for (let i = 0; i < text.length;) {
        if (state.rawEnd) {
            const end = text.indexOf(state.rawEnd, i);
            if (end < 0) break;
            i = end + state.rawEnd.length;
            state.rawEnd = undefined;
            continue;
        }
        if (state.block) {
            if (text.startsWith('*/', i)) {
                state.block--;
                i += 2;
                if (!state.block) state.ghost = false;
            } else if (text.startsWith('/*', i)) { state.block++; i += 2; }
            else i++;
            continue;
        }
        if (state.quote) {
            if (text[i] === '\\') i += 2;
            else if (text[i++] === state.quote) state.quote = undefined;
            continue;
        }
        if (text.startsWith('//', i)) break;
        if (text.startsWith('/*', i)) { state.block = 1; state.ghost = text.startsWith('/*@', i); i += 2; continue; }
        const raw = rust ? text.slice(i).match(/^(?:b|c)?r(#{0,255})"/) : text.slice(i).match(/^(?:u8|u|U|L)?R"([^\s()\\]{0,16})\(/);
        if (raw) { state.rawEnd = rust ? `"${raw[1]}` : `)${raw[1]}"`; i += raw[0].length; continue; }
        if (['.java', '.scala'].includes(extension) && text.startsWith('"""', i)) { state.rawEnd = '"""'; i += 3; continue; }
        if (text[i] === '"') { state.quote = '"'; i++; continue; }
        if (text[i] === "'" && (!rust || /^'(?:\\.|[^'\\])'/.test(text.slice(i)))) { state.quote = "'"; i++; continue; }
        i++;
    }
    state.continuation = /\\\s*$/.test(text);
}

export function annotateSource(original, extension) {
    const state = { block: 0, ghost: false, quote: undefined, rawEnd: undefined, continuation: false };
    const lines = [];
    const output = [];
    for (const [index, line] of splitLines(original).entries()) {
        const inLiteral = Boolean(state.quote || state.rawEnd);
        const note = explainCodeLine(line.text, { ghost: state.ghost, inComment: state.block > 0, inLiteral, continuation: state.continuation });
        const safe = commentedExtensions.has(extension) && !state.block && !inLiteral && !state.continuation && !['leer', 'kommentar', 'optionen'].includes(note.kind) && !line.text.startsWith('#!') && !line.text.startsWith('\uFEFF');
        if (safe) {
            const indent = line.text.match(/^[\t ]*/)?.[0] ?? '';
            const explanation = note.explanation.replace(/[\r\n\u2028\u2029]/g, ' ');
            output.push(`${indent}// [Lernhilfe Z${index + 1}] ${explanation}${line.ending || '\n'}`);
        }
        output.push(line.text + line.ending);
        lines.push({ number: index + 1, ...line, ...note, inline: safe });
        if (commentedExtensions.has(extension)) advanceLexicalState(line.text, state, extension);
    }
    return { text: output.join(''), lines };
}

export function stripLearningComments(text) {
    return splitLines(text).filter(line => !/^[\t ]*\/\/ \[Lernhilfe Z\d+\] /.test(line.text)).map(line => line.text + line.ending).join('');
}
