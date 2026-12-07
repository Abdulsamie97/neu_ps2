import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { scanDistribution } from './catalog-verifast-examples.mjs';
import { topics, fileDescriptions, tutorialDescriptions } from './verifast-catalog-data.mjs';
import { annotateSource, commentedExtensions, splitLines, stripLearningComments } from './verifast-learning-notes.mjs';

const repository = fileURLToPath(new URL('../', import.meta.url));
const sourceRoot = path.join(repository, 'verifast-26.01');
export const outputRoot = path.join(repository, 'verifast-beispiele');
const binary = new Set(['.pptx', '.docx']);
const hash = data => createHash('sha256').update(data).digest('hex');
const slash = value => value.replaceAll('\\', '/');
const escaped = text => text.replaceAll('|', '\\|').replaceAll('\r', '').replaceAll('\n', ' ');
const code = text => {
    const fence = '`'.repeat(Math.max(0, ...[...text.matchAll(/`+/g)].map(match => match[0].length)) + 1);
    return `${fence} ${escaped(text)} ${fence}`;
};
const relativeLink = (from, target) => slash(path.relative(path.dirname(from), target)).split('/').map(encodeURIComponent).join('/');

const concepts = {
    'Verträge': 'Vorbedingungen beschreiben, was ein Aufrufer bereitstellen muss. Nachbedingungen beschreiben, was er nach einer normalen Rückkehr erhält.',
    'Invarianten': 'Eine Schleifeninvariante verbindet den Zustand vor der Schleife mit dem Zustand nach einem beliebigen Durchlauf. Sie muss die nachfolgenden Zugriffe rechtfertigen.',
    'Terminierung': 'Ein Terminierungsargument soll zeigen, dass eine Wiederholung nicht endlos weitergehen kann. Speichersicherheit allein beweist das nicht.',
    'Prädikate': 'Ein Prädikat fasst zusammengehörige Aussagen zusammen, etwa welche Knoten eine Liste besitzt und welche Werte darin stehen.',
    'Lemmas': 'Ein Lemma ist ein kleiner Hilfsbeweis. Sein Aufruf darf nur benutzt werden, wenn seine Voraussetzungen erfüllt sind.',
    'Fixpunkte': 'Eine Fixpunktfunktion beschreibt Werte auf der mathematischen Ebene, beispielsweise die Summe einer logischen Liste. Sie ist nicht automatisch eine normale C- oder Java-Funktion.',
    'Shared Boxes': 'Eine Shared Box beschreibt gemeinsamen logischen Zustand sowie die Änderungen, die nebenläufige Threads daran vornehmen dürfen.',
    'Allokation': 'Dynamischer Speicher wird angefordert, benutzt und später freigegeben. Ein Beweis muss insbesondere unzulässige Zugriffe und unberechtigtes Freigeben ausschließen.'
};

export function simplePurpose(entry) {
    const name = path.basename(entry.path, entry.extension);
    const tutorial = /^(?:tutorial(?:_solutions)?\/|rust_tutorials\/purely_unsafe\/(?:problems|solutions)\/)/.test(entry.path);
    return fileDescriptions[entry.path] ?? (tutorial ? tutorialDescriptions[name] : undefined) ?? entry.collection.description;
}

function supportExplanation(text, entry) {
    const value = text.trim();
    if (!value) return 'Leerzeile zur Gliederung.';
    if (['.jarsrc', '.jarspec'].includes(entry.extension)) {
        if (value.startsWith('main-class ')) return `Legt die Java-Einstiegsklasse fest: ${value.slice(11)}.`;
        return `Nennt eine Quelldatei oder Modulabhängigkeit dieses Java-Projekts: „${value}“. Der Pfad wird im ursprünglichen Projektzusammenhang aufgelöst.`;
    }
    if (entry.extension === '.vfmanifest') {
        const kind = value.match(/^\.(\w+)\s+(.*)/);
        const actions = { provides: 'Dieses Modul stellt das genannte Symbol mit seinem Vertrag bereit', requires: 'Dieses Modul erwartet das genannte Symbol von einer anderen Einheit', predicate: 'Verzeichnet die Identität des genannten Prädikats', structure: 'Verzeichnet die Identität des genannten Struct-Typs' };
        return kind ? `${actions[kind[1]] ?? 'Eintrag für die modulare Link-Prüfung'}: „${kind[2]}“. Kein Laufzeitbefehl.` : 'Zusätzlicher Eintrag des VeriFast-Link-Manifests; im Zusammenhang mit den übrigen Modulverträgen lesen.';
    }
    if (['.mysh', '.sh', '.bat', '.make'].includes(entry.extension) || path.basename(entry.path) === 'Makefile') {
        if (/^(?:#|rem\b|::)/i.test(value)) return 'Kommentar beziehungsweise Beschreibung im Skript. Diese Zeile ist kein auszuführender Prüfbefehl.';
        if (/^(?:cd|pushd|popd)\b/.test(value)) return `Ändert das Arbeitsverzeichnis des Skripts: „${value}“. Danach werden relative Pfade von dort aus gelesen.`;
        if (/^(?:del|rm)\b/.test(value)) return `Entfernt die genannten Dateien: „${value}“. Diesen Skriptteil nicht unüberlegt ausführen.`;
        if (/\bverifast(?:_both)?\b/.test(value)) return `Startet oder konfiguriert einen VeriFast-Prüflauf: „${value}“. Optionen wie disable_overflow_check oder allow_assume ändern, was tatsächlich geprüft wird.`;
        if (/^(?:begin_|end_)/.test(value)) return 'Steuert, welche Teile des mysh-Szenarios nacheinander oder parallel abgearbeitet werden.';
        if (/^(?:cargo|rustc|cl|gcc|clang|make)\b/.test(value)) return `Baut oder verarbeitet Projektdateien mit einem externen Werkzeug: „${value}“. Ein Compilerlauf ist nicht dasselbe wie ein VeriFast-Beweis.`;
        return `Teil der Build-/Skriptsteuerung: „${value}“. Der Befehl wird hier nur dokumentiert, nicht ausgeführt; er setzt den ursprünglichen Projektpfad voraus.`;
    }
    if (['.toml', '.lock'].includes(entry.extension)) return value.startsWith('#') ? 'Kommentar in der Cargo-/Toolkonfiguration.' : value.startsWith('[') ? `Beginnt den Konfigurationsabschnitt „${value}“.` : `Konfigurationswert oder fixierte Paketinformation: „${value}“. Diese Zeile ist kein Programmaufruf.`;
    if (entry.extension === '.v') return /^(?:Lemma|Theorem|Definition|Fixpoint|Inductive)\b/.test(value) ? `Beginnt eine logische Aussage oder Definition im Rocq-/Coq-Beweis: „${value}“.` : /^(?:Proof|Qed|Defined|Admitted)\b/.test(value) ? `Steuert den Beweisabschnitt: „${value}“. Insbesondere Admitted wäre keine fertig bewiesene Aussage.` : 'Zeile innerhalb einer Rocq-/Coq-Definition oder ihres Beweises; zusammen mit der umgebenden Aussage lesen.';
    if (['.md', '.txt', '.html'].includes(entry.extension) || /README/i.test(entry.path)) return 'Zeile der mitgelieferten Dokumentation. Sie enthält eine Beschreibung, einen Verweis oder ein Beispiel der Autoren, keinen unmittelbar ausgeführten Programmschritt.';
    return `Zeile einer Projektbegleitdatei (${entry.extension || path.basename(entry.path)}). Sie gehört zur umgebenden Schnittstelle, Konfiguration oder Werkzeugbeschreibung und ist nicht als eigenständiges Beispielprogramm zu verstehen.`;
}

export function learningPath(entry) {
    const relative = `${entry.collection.topic}/${entry.path}`;
    if (relative.split('/').some(segment => segment === '..') || path.isAbsolute(relative)) throw new Error(`Unsicherer Zielpfad: ${relative}`);
    return relative;
}

function fileGuide(entry, relative, lines, inlineCount) {
    const target = path.join(outputRoot, `${relative}.erklaerung.md`);
    const original = relativeLink(target, path.join(sourceRoot, entry.path));
    const copy = encodeURIComponent(path.basename(relative));
    const result = [`# ${path.basename(entry.path)}`, '', '## Worum geht es?', '', simplePurpose(entry), '',
        `Diese Datei gehört zum Bereich **${entry.collection.title}**.`, '',
        `- [Datei im Themenordner](${copy})`, `- [Unverändertes Original](${original})`,
        `- [Themenkatalog](${relativeLink(target, path.join(repository, 'docs/verifast-beispiele/katalog', `${entry.collection.topic}.md`))})`, ''];
    if (entry.functions.length) result.push(`Erkennbare Funktionen/Methoden, als Orientierung: ${entry.functions.slice(0, 15).map(code).join(', ')}${entry.functions.length > 15 ? ', weitere folgen im Quelltext' : ''}. Die Liste ist textheuristisch und nicht vollständig.`, '');
    if (entry.types.length) result.push(`Erkennbare Typen: ${entry.types.slice(0, 12).map(code).join(', ')}.`, '');
    if (entry.tags.length) result.push('## Einfach erklärt', '', ...entry.tags.map(tag => `- **${tag}:** ${concepts[tag]}`), '');
    if (entry.notes.length || entry.options.length || entry.path.startsWith('tests/') || entry.path.startsWith('tutorial/') || entry.path.includes('/problems/')) {
        result.push('## Darauf achten', '');
        if (entry.path.startsWith('tests/')) result.push('- Diese Datei stammt aus dem Testbereich. Darunter sind absichtlich ungültige Fälle, unverifizierte Bibliotheken und Vergleichsstände.');
        if (entry.path.startsWith('tutorial/') || entry.path.includes('/problems/')) result.push('- Dies ist ein Übungsstand. Fehlende Verträge oder Beweisschritte sollen gegebenenfalls erst ergänzt werden.');
        for (const note of entry.notes) result.push(`- ${note}.`);
        if (entry.options.length) result.push(`- Im Text vorkommende Prüfoptionen: ${entry.options.map(code).join(', ')}. Ein Vorkommen allein bedeutet nicht, dass die Option bei jedem Aufruf aktiv ist.`);
        result.push('');
    }
    result.push('## Was wurde hier ergänzt?', '',
        `Dies ist eine automatisch erzeugte **Lese- und Lernkopie**, keine neu verifizierte Musterlösung. ${inlineCount} Lernkommentare wurden an lexikalisch ungeschützten Stellen eingefügt. Jede vorhandene Originalzeile bleibt unverändert erhalten.`, '',
        'Mehrzeilige Kommentare, VeriFast-Blockannotation, Textliterale und fortgesetzte Makros werden innen nicht mit Lernkommentaren verändert. Ihre Zeilen sind stattdessen unten erklärt. Die Kommentare erläutern erkannte Schreibweisen, beweisen aber nicht den Algorithmus. Nicht sicher erkannte Zeilen werden ausdrücklich als Fortsetzung behandelt, statt ihnen eine erfundene Wirkung zuzuschreiben.', '',
        '**Zum Verifizieren und Ausführen das Originalprojekt verwenden.** Die Themenaufteilung erhält nicht automatisch alle relativen Include-, Modul-, Cargo- und Skriptpfade. Auch geänderte Zeilennummern können relevant sein, etwa für Tests und `__LINE__`.', '');
    if (binary.has(entry.extension)) return [...result, '## Binärdatei', '', 'Dieses Begleitdokument wird bytegetreu kopiert. Ein Word-Dokument beziehungsweise eine Präsentation hat keine sinnvoll kommentierbaren Quelltextzeilen. Sein Inhalt wurde hier nicht automatisch übersetzt.', ''].join('\n');
    result.push('## Zeile für Zeile', '', 'Die Nummern beziehen sich auf das **Original**. In der Quellkopie markieren die Kommentare `Lernhilfe Z…` die zugehörige Originalzeile. Leerzeilen sind zur vollständigen Zuordnung ebenfalls aufgeführt.', '', '| Originalzeile | Originaltext | Einfache Erklärung |', '| ---: | --- | --- |');
    for (const line of lines) result.push(`| ${line.number} | ${line.text ? code(line.text) : ' ' } | ${escaped(line.explanation)} |`);
    result.push('');
    return result.join('\n');
}

function topicGuide(topic, entries) {
    const relative = `${topic.id}/README.md`;
    const target = path.join(outputRoot, relative);
    return [`# ${topic.title}`, '', topic.description, '', '[Alle Themen](../README.md)', '',
        'Die Dateien liegen direkt in diesem Themenordner, darunter nach ihrem ursprünglichen Pfad getrennt. Dadurch bleiben gleichnamige Dateien, Aufgaben, Lösungen und Varianten unterscheidbar. Zum Ausführen/Verifizieren die verlinkten Originale benutzen; diese Verzeichnisstruktur ist eine Lernsortierung.', '',
        '| Beispiel / Begleitdatei | Verständliche Erklärung |', '| --- | --- |',
        ...entries.map(entry => {
            const local = entry.path.split('/').map(encodeURIComponent).join('/');
            return `| [${escaped(entry.path)}](${local}) | [Erklärung und Originalzeilen](${local}.erklaerung.md) |`;
        }), '', `Quelle: [Originaldistribution](${relativeLink(target, sourceRoot)}).`, ''].join('\n');
}

export function prepareLearningExamples({ check = false } = {}) {
    const inventory = scanDistribution(sourceRoot);
    const manifestFile = path.join(outputRoot, 'manifest.json');
    const previous = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : { files: {} };
    if (previous.schemaVersion && previous.schemaVersion !== 1) throw new Error('Unbekannte Lernkopien-Manifestversion.');
    const records = {};
    const sources = [];
    let totalLines = 0;
    let inlineCount = 0;
    let fallbackLines = 0;
    function write(relative, data) {
        const target = path.resolve(outputRoot, relative);
        if (!target.startsWith(outputRoot + path.sep)) throw new Error(`Ziel liegt außerhalb des Lernordners: ${relative}`);
        if (Object.hasOwn(records, relative)) throw new Error(`Doppelter Ausgabepfad: ${relative}`);
        const digest = hash(data);
        records[relative] = digest;
        const existing = fs.existsSync(target) ? hash(fs.readFileSync(target)) : undefined;
        if (existing === digest) return;
        if (check) throw new Error(`Lernkopie fehlt oder ist nicht aktuell: ${relative}`);
        if (existing && existing !== previous.files?.[relative]) throw new Error(`Lokal geänderte Datei wird nicht überschrieben: ${relative}`);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, data);
    }
    for (const entry of inventory.entries) {
        const relative = learningPath(entry);
        const buffer = fs.readFileSync(path.join(sourceRoot, entry.path));
        const isBinary = binary.has(entry.extension);
        const original = isBinary ? undefined : new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buffer);
        const annotated = isBinary ? { lines: [], text: undefined } : commentedExtensions.has(entry.extension) ? annotateSource(original, entry.extension) : {
            text: original, lines: splitLines(original).map((line, index) => ({ ...line, number: index + 1, inline: false, kind: 'begleitdatei', explanation: supportExplanation(line.text, entry) }))
        };
        if (!isBinary && stripLearningComments(annotated.text) !== original) throw new Error(`Originaltext wurde verändert: ${entry.path}`);
        const notes = annotated.lines.filter(line => line.inline).length;
        const fallbacks = annotated.lines.filter(line => line.kind === 'fortsetzung').length;
        totalLines += annotated.lines.length;
        inlineCount += notes;
        fallbackLines += fallbacks;
        write(relative, isBinary ? buffer : Buffer.from(annotated.text, 'utf8'));
        write(`${relative}.erklaerung.md`, Buffer.from(fileGuide(entry, relative, annotated.lines, notes), 'utf8'));
        sources.push({ original: entry.path, learningCopy: relative, sha256: hash(buffer), originalLines: annotated.lines.length, inlineComments: notes, contextDependentLines: fallbacks });
    }
    for (const topic of topics) write(`${topic.id}/README.md`, Buffer.from(topicGuide(topic, inventory.entries.filter(entry => entry.collection.topic === topic.id)), 'utf8'));
    const intro = ['# VeriFast-Beispiele: thematisch sortierte Lernkopien', '',
        `**${inventory.entries.length} Dateien** aus der lokalen Distribution, darunter **${inventory.entries.filter(entry => entry.source).length} Programmquelldateien**. ${totalLines} Originaltextzeilen sind in den Begleitdateien zugeordnet; ${inlineCount} zusätzliche Lernkommentare stehen direkt in den Quellkopien.`, '',
        '**Zuerst lesen:** Dies sind automatisch kommentierte Lesehilfen. Sie ersetzen weder den Originalbeweis noch eine fachlich geprüfte individuelle Algorithmuserklärung. Die Kommentare werden aus erkannten Sprachkonstrukten und gepflegten Themenbeschreibungen erzeugt. Komplexe oder nicht erkannte Zeilen werden nicht als verstanden ausgegeben.', '',
        `Bei ${fallbackLines} Zeilen ist nur eine allgemeine Fortsetzungserklärung möglich. Auch sicher erkannte Syntax ist kein Beweis der funktionalen Korrektheit. Jede Datei besitzt eine verlinkte Erklärung in einfacher Sprache und eine Tabelle mit allen Originalzeilen.`, '',
        '**Keine Originale verschoben:** Die Distribution in `verifast-26.01` und der bestehende Katalog bleiben erhalten. Die Themenkopien sind wegen relativer Includes, Modulpfade, Cargo-Konfigurationen und Zeilennummern nicht als unverändert startbare Projektkopie vorgesehen. Prüfläufe immer am Original starten.', '',
        '| Themenordner | Dateien |', '| --- | ---: |', ...topics.map(topic => `| [${topic.title}](${topic.id}/README.md) | ${inventory.entries.filter(entry => entry.collection.topic === topic.id).length} |`), '',
        '## Wiederherstellen und prüfen', '', '```powershell', 'node scripts/prepare-verifast-learning-examples.mjs', 'node scripts/prepare-verifast-learning-examples.mjs --check', 'node --test scripts/test/verifast-learning-notes.test.mjs', '```', '',
        'Der Ordner wird aus dem Original und den gepflegten Regeln erzeugt und ist deshalb nicht als Tausende zusätzlicher Quelldateien in Git aufgenommen. Ein neu geklontes Repository kann ihn mit dem ersten Befehl wieder anlegen. Lokal veränderte Lernkopien werden nicht automatisch überschrieben oder gelöscht.', '',
        '[Bestehender Katalog und Prüfhinweise](../docs/verifast-beispiele/README.md)', ''].join('\n');
    write('README.md', Buffer.from(intro, 'utf8'));
    for (const relative of Object.keys(previous.files ?? {})) {
        if (!Object.hasOwn(records, relative)) throw new Error(`Früher erzeugte Datei ist nicht mehr zugeordnet: ${relative}. Sie wird nicht automatisch gelöscht.`);
    }
    const manifest = { schemaVersion: 1, source: 'verifast-26.01', statistics: { files: inventory.entries.length, programSources: inventory.entries.filter(entry => entry.source).length, originalTextLines: totalLines, inlineComments: inlineCount, contextDependentLines: fallbackLines }, sources, files: records };
    const data = JSON.stringify(manifest, null, 2) + '\n';
    if (check) {
        if (!fs.existsSync(manifestFile) || fs.readFileSync(manifestFile, 'utf8') !== data) throw new Error('Lernkopien-Manifest fehlt oder ist nicht aktuell.');
    } else {
        fs.mkdirSync(outputRoot, { recursive: true });
        fs.writeFileSync(manifestFile, data, 'utf8');
    }
    console.log(`${check ? 'Geprüft' : 'Erzeugt'}: ${manifest.statistics.files} thematische Dateien, ${totalLines} erklärte Textzeilen, ${inlineCount} direkte Lernkommentare; ${fallbackLines} kontextabhängige Fortsetzungszeilen.`);
    return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        if (process.argv.slice(2).some(arg => arg !== '--check')) throw new Error('Aufruf: node scripts/prepare-verifast-learning-examples.mjs [--check]');
        prepareLearningExamples({ check: process.argv.includes('--check') });
    } catch (error) { console.error(error.message); process.exitCode = 1; }
}
