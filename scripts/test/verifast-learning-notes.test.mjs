import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { annotateSource, explainCodeLine, explainExpression, splitLines, stripLearningComments } from '../verifast-learning-notes.mjs';
import { learningPath, outputRoot, simplePurpose } from '../prepare-verifast-learning-examples.mjs';
import { scanDistribution } from '../catalog-verifast-examples.mjs';

const repository = fileURLToPath(new URL('../../', import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');

test('type definitions, pointer-returning functions and pointer variables are distinguished', () => {
    assert.equal(explainCodeLine('struct account {').kind, 'typ');
    assert.equal(explainCodeLine('struct account *create_account()').kind, 'funktion');
    const variable = explainCodeLine('struct account *a = malloc(sizeof(struct account));');
    assert.equal(variable.kind, 'deklaration');
    assert.match(variable.explanation, /Heap-Speicher/);
    assert.equal(explainCodeLine('struct account *a = create_account();').kind, 'deklaration');
    assert.equal(explainCodeLine('int main() //@ : main').kind, 'funktion');
});

test('assignments, pointer fields and array accesses use the actual variable names', () => {
    assert.match(explainCodeLine('myAccount->balance = newBalance;').explanation, /Feld „balance“ von „myAccount“ auf „newBalance“/);
    assert.match(explainCodeLine('values[i] = 7;').explanation, /Element von „values“ am Index „i“/);
    assert.equal(explainExpression('c->value'), 'das Feld „value“ von „c“');
    assert.match(explainExpression('a + b'), /„a“ plus „b“/);
    assert.match(explainCodeLine('return 0;').explanation, /gibt 0 zurück/);
});

test('nested if conditions and strings with parentheses are not truncated', () => {
    assert.match(explainCodeLine('if (p.is_null()) { abort(); }').explanation, /„p.is_null\(\)“/);
    assert.match(explainCodeLine('if (same("(", ")")) {').explanation, /same\("\(", "\)"\)/);
});

test('ownership, ghost bindings, results and assumptions are explained separately', () => {
    const contract = explainCodeLine('//@ ensures result->next |-> ?n &*& malloc_block_node(result);');
    assert.equal(contract.kind, 'vertrag');
    assert.match(contract.explanation, /keine Zuweisung/);
    assert.match(contract.explanation, /Rückgabewert/);
    assert.match(contract.explanation, /logischen Wert/);
    assert.match(explainCodeLine('//@ assume(false);').explanation, /ohne Beweis/);
    assert.match(explainCodeLine('//@ leak node(p);').explanation, /keine normale Speicherfreigabe/);
    assert.match(explainCodeLine('//@ open node(p);').explanation, /Faltet/);
});

test('unknown complex lines are explicitly left context dependent', () => {
    const unknown = explainCodeLine('    <T as MyTrait<U>>::Output,');
    assert.equal(unknown.kind, 'fortsetzung');
    assert.match(unknown.explanation, /keine eigenständige Wirkung/);
});

test('all original line endings and absence of final newline are retained', () => {
    const original = 'int f()\r\n{\n    return 1;\r\n}';
    const result = annotateSource(original, '.c');
    assert.equal(stripLearningComments(result.text), original);
    assert.deepEqual(result.lines.map(line => line.ending), ['\r\n', '\n', '\r\n', '']);
    assert.equal(splitLines('').length, 0);
    assert.equal(splitLines('a\n').length, 1);
});

test('a BOM remains at the first byte and the original text is recovered', () => {
    const original = '\uFEFF#include "stdlib.h"\r\nint x = 1;';
    const result = annotateSource(original, '.c');
    assert.ok(result.text.startsWith('\uFEFF#include'));
    assert.equal(stripLearningComments(result.text), original);
});

test('block annotations are explained line by line but not edited inside', () => {
    const original = '/*@\npredicate node(void *p) =\n  p |-> ?v;\n@*/\nint x = 1;\n';
    const result = annotateSource(original, '.c');
    assert.deepEqual(result.lines.map(line => line.inline), [true, false, false, false, true]);
    assert.equal(result.lines[1].kind, 'beweisdefinition');
    assert.equal(stripLearningComments(result.text), original);
});

test('ordinary multiline and nested comments are not filled with generated comments', () => {
    const original = '/* outer\n /* inner */\n still outer\n*/\nint x = 1;\n';
    const result = annotateSource(original, '.rs');
    assert.ok(result.lines.slice(0, 4).every(line => !line.inline));
    assert.equal(stripLearningComments(result.text), original);
});

test('macro continuation lines are preserved as one untouched continuation', () => {
    const original = '#define ADD(x) \\\n  ((x) + \\\n   1)\nint x = ADD(2);\n';
    const result = annotateSource(original, '.c');
    assert.deepEqual(result.lines.map(line => line.inline), [true, false, false, true]);
    assert.equal(stripLearningComments(result.text), original);
});

test('C++ raw strings, Rust raw strings and Java text blocks stay untouched inside', () => {
    for (const [extension, original] of [
        ['.cpp', 'auto s = R"tag(first\n/* not a comment\nlast)tag";\nint x = 1;\n'],
        ['.rs', 'let s = r###"first\n/* not a comment\nlast"###;\nlet x = 1;\n'],
        ['.java', 'String s = """\nfirst\nlast\n""";\nint x = 1;\n']
    ]) {
        const result = annotateSource(original, extension);
        assert.ok(result.lines.slice(1, -1).every(line => !line.inline), extension);
        assert.ok(result.lines.at(-1).inline, extension);
        assert.equal(stripLearningComments(result.text), original);
    }
});

test('Rust lifetimes are not confused with character literals', () => {
    const original = "fn borrow<'a>(p: &'a i32) {}\nlet c = 'x';\nlet n = 1;\n";
    const result = annotateSource(original, '.rs');
    assert.ok(result.lines.every(line => line.inline));
    assert.equal(stripLearningComments(result.text), original);
});

test('VeriFast first-line options and shebangs retain their original positions', () => {
    const original = '// verifast_options{target:LP64}\nint x = 1;\n';
    assert.ok(annotateSource(original, '.c').text.startsWith('// verifast_options{target:LP64}\n'));
    assert.ok(annotateSource('#!/usr/bin/env rust\nfn main() {}\n', '.rs').text.startsWith('#!/'));
});

test('learning paths separate tasks, solutions and identical base names', () => {
    const inventory = scanDistribution();
    const paths = inventory.entries.map(learningPath);
    assert.equal(new Set(paths).size, paths.length);
    assert.ok(paths.includes('01-einstieg/tutorial/account.c'));
    assert.ok(paths.includes('01-einstieg/tutorial_solutions/account.c'));
    assert.match(simplePurpose(inventory.entries.find(entry => entry.path === 'tutorial_solutions/account.c')), /Konto/);
    assert.throws(() => learningPath({ path: '../escape.c', collection: { topic: 'topic' } }), /Unsicherer Zielpfad/);
});

test('every generated original copy is byte-for-byte recoverable and has a full line guide', () => {
    const manifestFile = path.join(outputRoot, 'manifest.json');
    assert.ok(fs.existsSync(manifestFile), 'Run node scripts/prepare-verifast-learning-examples.mjs first.');
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    const inventory = scanDistribution();
    assert.equal(manifest.sources.length, inventory.entries.length);
    for (const record of manifest.sources) {
        const original = fs.readFileSync(path.join(repository, 'verifast-26.01', record.original));
        assert.equal(sha(original), record.sha256, record.original);
        const copy = fs.readFileSync(path.join(outputRoot, record.learningCopy));
        const binary = /\.(?:pptx|docx)$/.test(record.original);
        assert.equal(sha(binary ? copy : Buffer.from(stripLearningComments(copy.toString('utf8')), 'utf8')), record.sha256, record.learningCopy);
        const guide = fs.readFileSync(path.join(outputRoot, `${record.learningCopy}.erklaerung.md`), 'utf8');
        assert.equal([...guide.matchAll(/^\| \d+ \|/gm)].length, record.originalLines, record.original);
        assert.match(guide, /Worum geht es/);
        const introduction = guide.split('## Zeile für Zeile')[0];
        for (const [, href] of introduction.matchAll(/\]\(([^)]+)\)/g)) {
            const target = path.resolve(outputRoot, path.dirname(record.learningCopy), decodeURIComponent(href));
            assert.ok(fs.existsSync(target), `Broken guide link: ${record.learningCopy}: ${href}`);
        }
    }
    for (const [relative, expected] of Object.entries(manifest.files)) assert.equal(sha(fs.readFileSync(path.join(outputRoot, relative))), expected, relative);
});

test('the learning collection and tracked instructions have working navigation links', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(outputRoot, 'manifest.json'), 'utf8'));
    const documents = [
        ...Object.keys(manifest.files).filter(relative => relative === 'README.md' || /^[^/]+\/README\.md$/.test(relative)).map(relative => path.join(outputRoot, relative)),
        path.join(repository, 'docs/verifast-beispiele/LERNKOPIEN.md')
    ];
    for (const file of documents) {
        for (const [, href] of fs.readFileSync(file, 'utf8').matchAll(/\]\(([^)]+)\)/g)) {
            assert.ok(fs.existsSync(path.resolve(path.dirname(file), decodeURIComponent(href))), `Broken navigation link: ${file}: ${href}`);
        }
    }
});
