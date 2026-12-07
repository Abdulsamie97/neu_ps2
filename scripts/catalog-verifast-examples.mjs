import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collections, fileDescriptions, rootGroups, topics, tutorialDescriptions } from './verifast-catalog-data.mjs';

const repository = fileURLToPath(new URL('../', import.meta.url));
const distribution = path.join(repository, 'verifast-26.01');
const destination = path.join(repository, 'docs/verifast-beispiele');
export const roots = ['examples', 'tutorial', 'tutorial_solutions', 'javacard_tutorial', 'rust_tutorials', 'tests'];
export const sourceExtensions = new Set(['.c', '.cpp', '.java', '.rs', '.scala']);
const binaryExtensions = new Set(['.exe', '.dll', '.o', '.obj', '.pdb', '.rlib', '.rmeta', '.bin']);
const sortedCollections = [...collections].sort((a, b) => b.prefix.length - a.prefix.length);
const rootCollection = {
    prefix: '.', topic: '20-distributionswurzel', title: 'Distributionshauptverzeichnis',
    description: 'Zentraler Teststarter und lose C-Dateien. Die Herkunft der losen Dateien ist nicht gesichert; insbesondere pass/fail sind keine verlässlichen Statusangaben.'
};

const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const slash = value => value.replaceAll('\\', '/');
const within = (value, prefix) => value === prefix || value.startsWith(`${prefix}/`);

export function exclusionReason(relative) {
    const segments = slash(relative).split('/');
    if (segments.includes('target')) return 'Cargo-target';
    if (segments.includes('.git')) return 'Git-Metadaten';
    if (binaryExtensions.has(path.extname(relative).toLowerCase())) return 'Binaeres Build-Artefakt';
    return undefined;
}

export function classifyFile(relative) {
    relative = slash(relative);
    if (!relative.includes('/')) return rootCollection;
    const collection = sortedCollections.find(item => within(relative, item.prefix));
    if (collection) return collection;
    if (relative.startsWith('examples/')) {
        const name = relative.slice('examples/'.length);
        const stem = path.basename(name, path.extname(name));
        const group = rootGroups.find(item => item.stems.includes(stem));
        if (group && !name.includes('/')) return { ...group, prefix: `examples/@${group.topic}` };
    }
    throw new Error(`Keine thematische Zuordnung fuer ${relative}. Bitte die Katalogdaten ergaenzen.`);
}

export function inspectSource(text, extension) {
    const types = [...text.matchAll(/^\s*(?:(?:pub(?:\([^)]*\))?|abstract|public|private|protected|final|static)\s+)*(?:struct|class|enum|trait|interface|inductive)\s+(\w+)/gm)].map(match => match[1]);
    const functions = extension === '.rs'
        ? [...text.matchAll(/^\s*(?:(?:pub(?:\([^)]*\))?|unsafe|async|const)\s+)*(?:fn|lem|fix)\s+(\w+)/gm)].map(match => match[1])
        : [...text.matchAll(/^[\t ]*(?:(?:static|inline|public|private|protected|final|synchronized|abstract|lemma_auto|lemma|fixpoint)[\t ]+)*(?:void|bool|boolean|byte|int|char|short|long|unsigned|signed|float|double|real|struct[\t ]+\w+|enum[\t ]+\w+|[A-Za-z_]\w*_t|[A-Z]\w*)\b(?:<[^\n;{}]*>)?(?:[\t ]+(?:long|int|char|short))?(?:\[\])?[\t *&]+(\w+)[\t ]*\([^;\n]*\)/gm)].map(match => match[1]);
    const unique = values => [...new Set(values)].filter(name => !['if', 'while', 'for', 'switch', 'return', 'assert', 'requires', 'ensures'].includes(name));
    const tags = [
        [/\b(?:requires|ensures|req|ens)\b/, 'Verträge'],
        [/\b(?:invariant|inv)\b/, 'Invarianten'],
        [/\b(?:decreases|terminates)\b/, 'Terminierung'],
        [/\b(?:predicate|predicate_family|pred)\b/, 'Prädikate'],
        [/\b(?:lemma|lemma_auto|lem)\b/, 'Lemmas'],
        [/\b(?:fixpoint|fix)\b/, 'Fixpunkte'],
        [/\bbox_class\b/, 'Shared Boxes'],
        [/\b(?:malloc|free|alloc|dealloc)\s*\(/, 'Allokation']
    ].filter(([pattern]) => pattern.test(text)).map(([, label]) => label);
    const notes = [];
    if (/\/[/\*]\s*~/.test(text)) notes.push('Negativ-/Testmarkierung im Text');
    if (/\bassume\s*\(/.test(text)) notes.push('assume im Text');
    const options = [...text.matchAll(/verifast_options\{([^}]*)\}/g)].map(match => match[1].trim());
    if (options.length) notes.push(`Dateioptionen: ${options.join('; ')}`);
    return { types: unique(types), functions: unique(functions), tags, notes };
}

export function scanDistribution(base = distribution) {
    const entries = [];
    const excluded = [];
    function visit(relative) {
        const full = path.join(base, relative);
        const stat = fs.lstatSync(full);
        if (stat.isSymbolicLink()) throw new Error(`Symlink muss explizit eingeordnet werden: ${relative}`);
        if (stat.isDirectory()) {
            for (const name of fs.readdirSync(full).sort(compare)) visit(slash(path.join(relative, name)));
            return;
        }
        const reason = exclusionReason(relative);
        if (reason) { excluded.push({ path: relative, reason }); return; }
        const extension = path.extname(relative).toLowerCase();
        const text = ['.pptx', '.docx'].includes(extension) ? '' : fs.readFileSync(full, 'utf8');
        entries.push({
            path: relative, root: relative.includes('/') ? relative.split('/')[0] : '(Hauptverzeichnis)',
            extension, source: sourceExtensions.has(extension), size: stat.size,
            collection: classifyFile(relative), ...inspectSource(text, extension),
            options: [...new Set(text.match(/-(?:disable_overflow_check|allow_should_fail|allow_assume|ignore_unwind_paths|ignore_ref_creation|skip_specless_fns|fno-strict-aliasing|assume_no_[a-z_]+)\b/g) ?? [])].sort(compare)
        });
    }
    for (const root of roots) {
        if (!fs.statSync(path.join(base, root)).isDirectory()) throw new Error(`Beispielverzeichnis fehlt: ${root}`);
        visit(root);
    }
    for (const name of fs.readdirSync(base).sort(compare)) {
        if (fs.statSync(path.join(base, name)).isFile() && ['.c', '.mysh', '.bat'].includes(path.extname(name))) visit(name);
    }
    entries.sort((a, b) => compare(a.path, b.path));
    if (new Set(entries.map(entry => entry.path)).size !== entries.length) throw new Error('Doppelte Dateieintraege.');
    return { entries, excluded };
}

const roles = {
    '.c': 'C-Quelltext', '.cpp': 'C++-Quelltext', '.java': 'Java-Quelltext', '.rs': 'Rust-Quelltext', '.scala': 'Scala-Quelltext',
    '.h': 'C/C++-Header und Schnittstellenverträge', '.gh': 'Ghost-Header / Beweisbibliothek',
    '.vfmanifest': 'Link-Manifest, kein ausführbares Beispiel', '.jarsrc': 'Java-Quellmodul / Verifikations-Einstieg',
    '.jarspec': 'Java-Modulspezifikation', '.javaspec': 'Java-API-Verträge', '.rsspec': 'Rust-API-Verträge',
    '.mysh': 'Verifikations-/Testszenario für mysh', '.sh': 'Shell-/Hilfsskript', '.bat': 'Windows-Start-/Buildskript',
    '.toml': 'Cargo-/Toolkonfiguration', '.lock': 'Fixierte Cargo-Abhängigkeiten', '.v': 'Rocq-/Coq-Beweis oder erwartete Beweisausgabe',
    '.md': 'Mitgelieferte Dokumentation', '.txt': 'Mitgelieferte Dokumentation / Textdatei', '.html': 'Lokaler ursprünglicher Beispielindex',
    '.dlsymspec': 'Vertrag dynamisch geladener Symbole', '.def': 'Symbol-Exportdefinition', '.include': 'Include-Konfiguration',
    '.make': 'Make-Baustein', '.sln': 'Visual-Studio-Projektdatei', '.py': 'Hilfsskript', '.ml': 'OCaml-Hilfsprogramm',
    '.pptx': 'Begleitpräsentation', '.docx': 'Begleitdokument', '.patch': 'Patch / Änderungsvorschlag'
};
const escapeCell = value => value.replaceAll('|', '\\|').replaceAll('\n', ' ').replaceAll('\r', '');
function link(doc, target, label = target) {
    const href = slash(path.relative(path.dirname(path.join(destination, doc)), target));
    return `[${escapeCell(label).replaceAll('[', '\\[').replaceAll(']', '\\]')}](${href.split('/').map(encodeURIComponent).join('/')})`;
}
const sourceLink = (doc, entry) => link(doc, path.join(distribution, entry.path), entry.path);

function describe(entry) {
    const exact = fileDescriptions[entry.path];
    const name = path.basename(entry.path, entry.extension);
    const tutorial = /^(?:tutorial(?:_solutions)?\/|rust_tutorials\/purely_unsafe\/(?:problems|solutions)\/)/.test(entry.path);
    const description = exact ?? (tutorial ? tutorialDescriptions[name] : undefined);
    const details = [];
    if (description) details.push(description);
    if (entry.types.length) details.push(`Typen: ${entry.types.slice(0, 5).join(', ')}${entry.types.length > 5 ? ', …' : ''}.`);
    if (entry.functions.length) details.push(`Funktionen/Methoden: ${entry.functions.slice(0, 7).join(', ')}${entry.functions.length > 7 ? ', …' : ''}.`);
    if (entry.tags.length && entry.source) details.push(`Stichworte: ${entry.tags.join(', ')}.`);
    return details.join(' ') || roles[entry.extension] || (path.basename(entry.path) === 'Makefile' ? 'Buildregeln; nicht automatisch ein Verifikationsskript' : 'Projektbegleitdatei');
}

export function renderCatalog({ entries, excluded }) {
    const outputs = new Map();
    const banner = '> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.\n';
    const indexDoc = 'KATALOG.md';
    const index = ['# Vollständiger Dateikatalog', '', banner, '[Einstieg und Lesehilfe](README.md)', '',
        `Erfasst: **${entries.length} Dateien**, davon **${entries.filter(entry => entry.source).length} Programmquelldateien**. Header, Spezifikationen, Skripte und Begleitmaterial werden separat ausgewiesen.`, '',
        '## Themen', '', '| Thema | Programmquellen | Begleitdateien |', '| --- | ---: | ---: |'];
    for (const topic of topics) {
        const selected = entries.filter(entry => entry.collection.topic === topic.id);
        if (!selected.length) throw new Error(`Leeres Thema: ${topic.id}`);
        const sources = selected.filter(entry => entry.source).length;
        const doc = `katalog/${topic.id}.md`;
        index.push(`| [${topic.title}](${doc}) | ${sources} | ${selected.length - sources} |`);
        const lines = [`# ${topic.title}`, '', banner, '[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)', '', topic.description, '',
            `**${selected.length} Dateien: ${sources} Programmquellen, ${selected.length - sources} Begleitdateien.**`, '',
            'Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.', ''];
        const groups = [...new Set(selected.map(entry => entry.collection.prefix))].sort(compare);
        for (const prefix of groups) {
            const group = selected.filter(entry => entry.collection.prefix === prefix);
            const info = group[0].collection;
            lines.push(`## ${info.title}`, '', `Bereich: \`${prefix.includes('/@') ? 'examples/ (einzelne Dateien)' : prefix}\``, '', info.description, '');
            for (const [source, heading] of [[true, 'Programmquellen'], [false, 'Spezifikationen, Skripte und Begleitdateien']]) {
                const files = group.filter(entry => entry.source === source);
                if (!files.length) continue;
                lines.push(`### ${heading}`, '', '| Datei | Inhalt / Orientierung | Hinweise |', '| --- | --- | --- |');
                for (const entry of files) {
                    const notes = [...entry.notes];
                    if (entry.path.startsWith('tests/errors/')) notes.unshift('Negativtest-Verzeichnis');
                    if (entry.path.startsWith('tests/rust/unverified/')) notes.unshift('Unverifizierte Implementierung / Vertrauensbasis');
                    if (entry.path.startsWith('tutorial/')) notes.unshift('Übungsstand');
                    if (entry.path.includes('/problems/')) notes.unshift('Übungsstand');
                    if (entry.options.length && ['.mysh', '.sh', '.bat'].includes(entry.extension)) notes.push(`Skriptoptionen (Auszug): ${entry.options.join(', ')}`);
                    lines.push(`| ${sourceLink(doc, entry)} | ${escapeCell(source ? describe(entry) : `${roles[entry.extension] ?? describe(entry)}${entry.extension === '.md' || entry.extension === '.txt' ? '' : '.'}`)} | ${escapeCell(notes.join('; ') || '—')} |`);
                }
                lines.push('');
            }
        }
        outputs.set(doc, lines.join('\n'));
    }
    index.push('', '## Abdeckung nach Herkunft', '', '| Verzeichnis | Programmquellen | Begleitdateien | Gesamt |', '| --- | ---: | ---: | ---: |');
    for (const root of [...roots, '(Hauptverzeichnis)']) {
        const files = entries.filter(entry => entry.root === root);
        const count = files.filter(entry => entry.source).length;
        index.push(`| ${root} | ${count} | ${files.length - count} | ${files.length} |`);
    }
    index.push('', '## Nicht als Beispiele gezählt', '',
        'Alle Dateien der sechs genannten Verzeichnisbäume sind entweder im Katalog oder in der folgenden Ausschlussstatistik enthalten. Auch Hilfsquellen, unverifizierte Rust-Bibliotheken und Original-/Vergleichsstände sind erfasst; sie sind nicht automatisch eigenständige Beispielprogramme.', '',
        '| Ausschluss | Dateien |', '| --- | ---: |');
    for (const reason of [...new Set(excluded.map(entry => entry.reason))].sort(compare)) index.push(`| ${reason} | ${excluded.filter(entry => entry.reason === reason).length} |`);
    index.push('', 'Cargo-`target` enthält lokal erzeugte Compiler-, Cache-, Objekt- und Binärdateien, keine zusätzlichen Tutorialaufgaben. `bin`, `lib`, `etc`, `share` und `help` sind Werkzeuge, Laufzeit-/API-Bibliotheken, Konfiguration, Themes und Hilfetexte und liegen außerhalb der Beispielinventur. Die Bibliotheken können trotzdem Voraussetzungen der Beispiele sein.', '',
        '## Nachvollziehbarkeit', '',
        '- Erzeugen: `node scripts/catalog-verifast-examples.mjs`',
        '- Vollständigkeit und Aktualität prüfen: `node scripts/catalog-verifast-examples.mjs --check`',
        '- Katalogtests: `node --test scripts/test/verifast-catalog.test.mjs`',
        '- Keine Dateien in der VeriFast-Distribution werden verändert. Es werden keine Beispielprogramme oder mitgelieferten Skripte ausgeführt.',
        '- Neue, noch nicht zugeordnete Beispiele führen zu einem Fehler statt zu einem stillen Weglassen.', '');
    outputs.set(indexDoc, index.join('\n'));
    return outputs;
}

export function checkLinks(outputs) {
    for (const [doc, content] of outputs) {
        for (const [, href] of content.matchAll(/\]\(([^)]+)\)/g)) {
            if (/^(?:https?:|#)/.test(href)) continue;
            const target = path.resolve(destination, path.dirname(doc), decodeURIComponent(href.split('#')[0]));
            const generated = slash(path.relative(destination, target));
            if (!outputs.has(generated) && !fs.existsSync(target)) throw new Error(`Defekter Link in ${doc}: ${href}`);
        }
    }
}

function main() {
    const args = process.argv.slice(2);
    if (args.some(arg => arg !== '--check')) throw new Error('Aufruf: node scripts/catalog-verifast-examples.mjs [--check]');
    const inventory = scanDistribution();
    const outputs = renderCatalog(inventory);
    checkLinks(outputs);
    const check = args.includes('--check');
    for (const [relative, content] of outputs) {
        const target = path.join(destination, relative);
        if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === content) continue;
        if (check) throw new Error(`Katalog nicht aktuell: ${relative}. Bitte ohne --check neu erzeugen.`);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, content, 'utf8');
    }
    const catalogDir = path.join(destination, 'katalog');
    if (fs.existsSync(catalogDir)) {
        for (const name of fs.readdirSync(catalogDir)) {
            if (!outputs.has(`katalog/${name}`)) throw new Error(`Unerwartete alte Katalogdatei: ${name}`);
        }
    }
    console.log(`${check ? 'Geprueft' : 'Erzeugt'}: ${inventory.entries.length} Dateien, ${inventory.entries.filter(entry => entry.source).length} Programmquellen, ${topics.length} Themen; ${inventory.excluded.length} Build-/Metadateien ausgeschlossen.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
