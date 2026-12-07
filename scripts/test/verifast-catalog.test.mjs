import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkLinks, classifyFile, exclusionReason, inspectSource, renderCatalog, roots, scanDistribution } from '../catalog-verifast-examples.mjs';
import { collections, fileDescriptions, rootGroups, topics } from '../verifast-catalog-data.mjs';

const repository = fileURLToPath(new URL('../../', import.meta.url));
const base = path.join(repository, 'verifast-26.01');
const destination = path.join(repository, 'docs/verifast-beispiele');
const inventory = scanDistribution(base);
const outputs = renderCatalog(inventory);

test('all topic and prefix assignments are unambiguous', () => {
    const ids = new Set(topics.map(topic => topic.id));
    assert.equal(ids.size, topics.length);
    assert.equal(new Set(collections.map(item => item.prefix)).size, collections.length);
    for (const item of [...collections, ...rootGroups]) assert.ok(ids.has(item.topic));
    const stems = rootGroups.flatMap(group => group.stems);
    assert.equal(new Set(stems).size, stems.length);
});

test('specific thematic prefixes win over language and regression containers', () => {
    assert.equal(classifyFile('examples/java/Java Card/Echo.java').topic, '16-javacard');
    assert.equal(classifyFile('examples/java/termination/a.java').topic, '06-terminierung');
    assert.equal(classifyFile('examples/busywaiting/flexiblespecs/ticketlock-java/A.java').topic, '09-locks');
    assert.equal(classifyFile('tests/rust/safe_abstraction/vec/verified/lib.rs').title, 'Rust: alloc/Vec-Bibliotheksstand');
    assert.equal(classifyFile('tests/cxx/virtual_methods/a.cpp').topic, '19-cpp');
    assert.equal(classifyFile('examples/sorted_bintree.c').topic, '03-datenstrukturen');
    assert.equal(classifyFile('examples\\quicksort.c').topic, '04-algorithmen');
    assert.equal(classifyFile('fail.c').topic, '20-distributionswurzel');
    assert.throws(() => classifyFile('examples/new_project/a.c'), /Keine thematische Zuordnung/);
    assert.throws(() => classifyFile('examples/unknown.c'), /Keine thematische Zuordnung/);
});

test('build artifacts are excluded without discarding Rust original sources', () => {
    assert.equal(exclusionReason('rust_tutorials/a/target/debug/deps/a.rs'), 'Cargo-target');
    assert.equal(exclusionReason('tests/rust/.git/config'), 'Git-Metadaten');
    assert.equal(exclusionReason('examples/a.exe'), 'Binaeres Build-Artefakt');
    assert.equal(exclusionReason('tests/rust/safe_abstraction/vec/original/lib.rs'), undefined);
    assert.equal(exclusionReason('examples/a.vfmanifest'), undefined);
});

test('text index extracts declarations without labeling predicate uses as C functions', () => {
    const result = inspectSource('struct node { int value; };\nint read(struct node *p)\n//@ requires p->value |-> ?v;\n//@ ensures result == v;\n{ return p->value; }\npredicate node(struct node *p) = true;\nopen node(p);\nclose node(p);\nreturn other(p);', '.c');
    assert.deepEqual(result.types, ['node']);
    assert.deepEqual(result.functions, ['read']);
    assert.ok(result.tags.includes('Verträge'));
    assert.ok(result.tags.includes('Prädikate'));
    const rust = inspectSource('pub struct Stack {}\nunsafe fn push(x: i32) {}\nlem proof() {}', '.rs');
    assert.deepEqual(rust.functions, ['push', 'proof']);
});

test('test markers and assumptions are warnings, never inferred verification results', () => {
    const result = inspectSource('//~ should_fail\n/*~ should_fail */\n//@ assume(false);\n// verifast_options{target:LP64 disable_overflow_check}', '.c');
    assert.ok(result.notes.includes('Negativ-/Testmarkierung im Text'));
    assert.ok(result.notes.includes('assume im Text'));
    assert.ok(result.notes.includes('Dateioptionen: target:LP64 disable_overflow_check'));
    assert.deepEqual(inspectSource('int main() { return 0; }', '.c').notes, []);
});

test('independent filesystem inventory accounts for every file exactly once', () => {
    const actual = [];
    const walk = relative => {
        for (const entry of fs.readdirSync(path.join(base, relative), { withFileTypes: true })) {
            const name = path.posix.join(relative, entry.name);
            if (entry.isDirectory()) walk(name); else actual.push(name);
        }
    };
    for (const root of roots) walk(root);
    const indexed = inventory.entries.filter(entry => entry.root !== '(Hauptverzeichnis)').map(entry => entry.path);
    const excluded = inventory.excluded.map(entry => entry.path);
    assert.deepEqual([...indexed, ...excluded].sort(), actual.sort());
    assert.equal(new Set([...indexed, ...excluded]).size, actual.length);
    assert.ok(inventory.entries.some(entry => entry.path === 'tests/rust/unverified/platform/src/lib.rs'));
    for (const name of Object.keys(fileDescriptions)) assert.ok(inventory.entries.some(entry => entry.path === name), `Description without file: ${name}`);
});

test('each inventoried path has exactly one source link in the topic chapters', () => {
    const documented = [];
    for (const [doc, content] of outputs) {
        if (!doc.startsWith('katalog/')) continue;
        for (const [, href] of content.matchAll(/\]\(([^)]+)\)/g)) {
            const full = path.resolve(destination, path.dirname(doc), decodeURIComponent(href));
            const relative = path.relative(base, full).replaceAll('\\', '/');
            if (!relative.startsWith('../')) documented.push(relative);
        }
    }
    assert.deepEqual(documented.sort(), inventory.entries.map(entry => entry.path).sort());
    assert.equal(new Set(documented).size, inventory.entries.length);
});

test('generated documents and handwritten reading guide contain no broken local links', () => {
    const withGuide = new Map(outputs);
    withGuide.set('README.md', fs.readFileSync(path.join(destination, 'README.md'), 'utf8'));
    assert.doesNotThrow(() => checkLinks(withGuide));
    assert.ok([...outputs.values()].some(content => content.includes('Java%20Card')));
    assert.throws(() => checkLinks(new Map([['bad.md', '[bad](missing-file.c)']])), /Defekter Link/);
});

test('catalog output is deterministic and all generated files are up to date', () => {
    assert.deepEqual([...renderCatalog(inventory)], [...outputs]);
    assert.equal(outputs.size, topics.length + 1);
    for (const [relative, expected] of outputs) {
        assert.equal(fs.readFileSync(path.join(destination, relative), 'utf8'), expected, `Stale catalog: ${relative}`);
    }
    assert.deepEqual(fs.readdirSync(path.join(destination, 'katalog')).sort(), [...outputs.keys()].filter(name => name.startsWith('katalog/')).map(name => path.basename(name)).sort());
});
