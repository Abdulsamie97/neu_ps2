import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanDistribution } from './catalog-verifast-examples.mjs';

const repository = fileURLToPath(new URL('../', import.meta.url));
export const collectionRoot = path.join(repository, 'verifast-pseudo2');
export const proofLabels = {
    'verified-contract': 'Vertrag verifiziert',
    'verified-safety': 'Speicher-/Bereichsnachweis verifiziert',
    open: 'Beweis offen',
    unsupported: 'Vertragsmodus nicht unterstützt',
    negative: 'Erwarteter Verifikationsfehler'
};

export function readPortManifest() {
    const manifest = JSON.parse(fs.readFileSync(path.join(collectionRoot, 'manifest.json'), 'utf8'));
    assert.equal(manifest.formatVersion, 1);
    assert.ok(Array.isArray(manifest.examples));
    const files = new Set();
    for (const example of manifest.examples) {
        for (const field of ['file', 'title', 'adaptation', 'reason', 'output']) assert.equal(typeof example[field], 'string', `${example.file}: ${field}`);
        assert.ok(Object.hasOwn(proofLabels, example.proof), `Unbekannter Beweisstatus: ${example.proof}`);
        assert.ok(example.prover === undefined || ['Redux', 'Z3v4.5'].includes(example.prover), `Unbekannter Beweiser: ${example.prover}`);
        assert.ok(example.file.endsWith('.pseudo2') && !example.file.includes('..') && !path.isAbsolute(example.file));
        assert.ok(!files.has(example.file), `Doppeltes Beispiel: ${example.file}`);
        files.add(example.file);
        assert.ok(fs.statSync(path.join(collectionRoot, example.file)).isFile());
        assert.ok(Array.isArray(example.sources) && example.sources.length > 0);
        for (const source of example.sources) {
            assert.ok(source.endsWith('.c') && !source.includes('..') && !path.isAbsolute(source));
            assert.ok(fs.statSync(path.join(repository, 'verifast-26.01', source)).isFile(), `Quelle fehlt: ${source}`);
        }
    }
    return manifest.examples;
}

export function renderPortCatalog(examples = readPortManifest()) {
    const lines = ['# Pseudo2-Portierungen nach Themen', '', 'Generiert aus `manifest.json`. Die Beweisangaben beziehen sich auf das gesamte erzeugte C-Direkt-Programm, nicht nur auf einzelne Funktionen.', ''];
    let topic;
    for (const example of examples) {
        const nextTopic = example.file.split('/')[0];
        if (nextTopic !== topic) {
            topic = nextTopic;
            lines.push(`## ${topic}`, '');
        }
        lines.push(`### ${example.title}`, '', `[${example.file}](${example.file})`, '', example.adaptation, '', `**${proofLabels[example.proof]}.** ${example.reason}`, '', `Beweiser: ${example.prover ?? 'Redux'}.`, '', 'C-Quellen:', ...example.sources.map(source => `- [${source}](../verifast-26.01/${encodeURI(source)})`), '', 'Erwartete Ausgabe:', '', '```text', example.output.trimEnd(), '```', '');
    }
    return lines.join('\n');
}

export function renderPortCoverage(examples = readPortManifest()) {
    const sources = scanDistribution().entries.filter(entry => entry.extension === '.c');
    const linked = sources.filter(entry => examples.some(example => example.sources.includes(entry.path)));
    const lines = ['# Abdeckung der C-Quellen', '', `${sources.length} C-Dateien sind erfasst. Für ${linked.length} davon gibt es einen zugeordneten Pseudo2-Teil oder eine Algorithmusfassung. Die übrigen ${sources.length - linked.length} Dateien sind **noch nicht portiert**.`, '', '**Eine Zuordnung bedeutet weder eine vollständige Portierung der C-Datei noch einen übernommenen vollständigen C-Beweis.** Umfang und Abweichungen stehen im [Portierungskatalog](KATALOG.md). Eine offene Datei wird hier nicht automatisch als unmöglich eingestuft.', '', '| C-Datei | Thema | Pseudo2-Zuordnung |', '| --- | --- | --- |'];
    for (const source of sources) {
        const matches = examples.filter(example => example.sources.includes(source.path));
        lines.push(`| [${source.path}](../verifast-26.01/${encodeURI(source.path)}) | ${source.collection.title} | ${matches.length ? matches.map(example => `[${example.title}](${example.file})`).join(', ') : 'Noch nicht portiert'} |`);
    }
    return lines.join('\n') + '\n';
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    for (const [file, contents] of [['KATALOG.md', renderPortCatalog()], ['ABDECKUNG.md', renderPortCoverage()]]) {
        const full = path.join(collectionRoot, file);
        if (process.argv.includes('--check')) assert.equal(fs.readFileSync(full, 'utf8'), contents, `${file} ist nicht aktuell.`);
        else fs.writeFileSync(full, contents);
    }
}
