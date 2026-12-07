import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { inspectPort, portFiles, portsRoot, verifier } from '../check-verifast-ports.mjs';
import { readPortManifest, renderPortCatalog, renderPortCoverage } from '../verifast-port-catalog.mjs';

const examples = readPortManifest();
const verify = fs.existsSync(verifier);
const compile = process.env.PSEUDO2_TEST_NATIVE_C === '1';

test('manifest covers every Pseudo2 file exactly once', () => {
    assert.deepEqual(examples.map(example => example.file).sort(), portFiles().map(file => path.relative(portsRoot, file).replaceAll('\\', '/')).sort());
    for (const example of examples) {
        const source = fs.readFileSync(path.join(portsRoot, example.file), 'utf8');
        assert.ok(!source.includes('Lernhilfe') && !source.includes('Lehrhilfe') && !source.includes('vf_'), example.file);
    }
});

test('publication catalog and all-C coverage are current', () => {
    assert.equal(fs.readFileSync(path.join(portsRoot, 'KATALOG.md'), 'utf8'), renderPortCatalog());
    assert.equal(fs.readFileSync(path.join(portsRoot, 'ABDECKUNG.md'), 'utf8'), renderPortCoverage());
});

test('bundled VeriFast is available', { skip: !verify && process.platform !== 'win32' }, () => {
    assert.ok(verify, `VeriFast fehlt: ${verifier}`);
});

for (const example of examples) {
    test(example.file, { timeout: 90000 }, async () => {
        const report = await inspectPort(path.join(portsRoot, example.file), { verify, compile, prover: example.prover ?? 'Redux' });
        assert.deepEqual(report.errors, []);
        assert.equal(report.runtimeError, undefined);
        assert.equal(report.output, example.output);
        assert.equal(report.directC, true, report.directCError);
        if (compile) {
            assert.equal(report.cExecution?.ok, true, JSON.stringify(report.cExecution));
            assert.equal(report.cExecution.output, example.output);
        }
        if (!verify) return;
        if (example.proof === 'unsupported') {
            assert.ok(report.contractError?.includes('Rationalmodell'), report.contractError);
            return;
        }
        assert.equal(report.contractError, undefined);
        assert.equal(report.verification?.error, undefined);
        const proved = example.proof.startsWith('verified-');
        assert.equal(report.verification.exitCode, proved ? 0 : 1, report.verification.message);
        assert.ok(report.verification.message.includes(proved ? '0 errors found' : 'error:'), report.verification.message);
        if (example.proof === 'negative') assert.ok(report.verification.message.includes('Cannot prove condition.'), report.verification.message);
    });
}

async function checkExtra(file, suffix, expected) {
    const example = examples.find(item => item.file === file);
    const report = await inspectPort(path.join(portsRoot, file), { verify: false, compile, suffix: '\n' + suffix });
    assert.deepEqual(report.errors, []);
    assert.equal(report.runtimeError, undefined);
    assert.equal(report.output, example.output + expected);
    if (compile) {
        assert.equal(report.cExecution?.ok, true, JSON.stringify(report.cExecution));
        assert.equal(report.cExecution.output, report.output);
    }
}

test('ring buffer: capacity one and repeated complete wraparounds', { timeout: 90000 }, async () => {
    await checkExtra('06-warteschlangen/ringpuffer.pseudo2', `
var single = createBuffer(1)
for round=1 to 25
    enqueue(single, round)
    if dequeue(single) != round
        throw "Falscher Pufferwert."
var ring = createBuffer(4)
for i=1 to 4
    enqueue(ring, i)
for i=1 to 100
    if dequeue(ring) != i
        throw "Falsche Reihenfolge."
    enqueue(ring, i + 4)
for i=101 to 104
    if dequeue(ring) != i
        throw "Falscher Rest."
print ring.count
`, '0\n');
});

test('quicksort: empty, singleton, duplicates and descending input', { timeout: 90000 }, async () => {
    await checkExtra('04-sortieren-suchen/quicksort.pseudo2', `
var empty[0] = 0
quicksort(empty, 1, 0)
var single = [7]
quicksort(single, 1, 1)
print single[1]
var descending = [5, 4, 3, 2, 1]
quicksort(descending, 1, 5)
for i=1 to 5
    print descending[i]
`, '7\n1\n2\n3\n4\n5\n');
});

test('search tree: deleting root with two children and then every remaining node', { timeout: 90000 }, async () => {
    await checkExtra('07-baeume/suchbaum.pseudo2', `
for i=2 to 7
    root = removeValue(root, i)
print root == null
root = removeValue(root, 1)
print root == null
`, 'true\ntrue\n');
});

test('parity for all values from zero to fifty', { timeout: 90000 }, async () => {
    await checkExtra('02-vertraege/gerade-ungerade.pseudo2', `
for i=0 to 50
    if isEven(i) != (i % 2 == 0) || isOdd(i) != (i % 2 != 0)
        throw "Falsche Parität."
print true
`, 'true\n');
});

test('Schorr-Waite preserves a deeper asymmetric tree', { timeout: 90000 }, async () => {
    await checkExtra('07-baeume/schorr-waite.pseudo2', `
var tip = createNode(null as Node, null as Node)
var branch = createNode(null as Node, tip)
var top = createNode(branch, null as Node)
mark(top)
print top.marked && branch.marked && tip.marked
print top.left == branch && branch.right == tip
print top.right == null && branch.left == null
`, 'true\ntrue\ntrue\n');
});

test('weekdays preserve a complete cycle from every starting day', { timeout: 90000 }, async () => {
    await checkExtra('02-vertraege/wochentage.pseudo2', `
for start=0 to 6
    var current = start
    for step=1 to 14
        current = nextDay(current)
    print current == start
`, 'true\n'.repeat(7));
});

test('logical cases agree with all four constructors in every position', { timeout: 90000 }, async () => {
    await checkExtra('02-vertraege/logische-faelle.pseudo2', `
for a=0 to 3
    for b=0 to 3
        if bothA(a, b) != (a == 0 && b == 0) || eitherA(a, b) != (a == 0 || b == 0)
            throw "Falscher Zweierfall."
        for c=0 to 3
            if allA(a, b, c) != (a == 0 && b == 0 && c == 0)
                throw "Falsche Konjunktion."
            if anyA(a, b, c) != (a == 0 || b == 0 || c == 0)
                throw "Falsche Disjunktion."
print true
`, 'true\n');
});

test('object stack: reversing twice preserves order and object identity', { timeout: 90000 }, async () => {
    await checkExtra('05-listen-stapel/objektstapel.pseudo2', `
reverseStack(stack)
push(stack, first)
push(stack, second)
reverseStack(stack)
reverseStack(stack)
point = pop(stack)
print point == second
first.x = 17
point = pop(stack)
print point == first
print point.x
print stack.head == null
`, 'true\ntrue\n17\ntrue\n');
});

test('iterators: empty list and independently exhausted positions', { timeout: 90000 }, async () => {
    await checkExtra('05-listen-stapel/listeniteratoren.pseudo2', `
var empty = createList()
var iterator = createIterator(empty)
print hasNext(iterator)
print nextValue(second)
print nextValue(second)
print hasNext(second)
print hasNext(first)
`, 'false\n20\n30\nfalse\nfalse\n');
});

test('pairwise addition stops at the shorter list without changing either input', { timeout: 90000 }, async () => {
    await checkExtra('05-listen-stapel/listen-paarweise-addieren.pseudo2', `
var short = prepend(null as Node, 9)
var combinedShort = addLists(first, short)
print combinedShort.value
print combinedShort.next == null
print first.value
print second.value
`, '10\ntrue\n1\n10\n');
});

test('deleting minima keeps the removed node right subtree and updates the root', { timeout: 90000 }, async () => {
    await checkExtra('07-baeume/suchbaum-minimum.pseudo2', `
var child = createNode(2, null as Tree, null as Tree)
var smallest = createNode(1, null as Tree, child)
var tree = createNode(5, smallest, null as Tree)
var extracted = deleteMinimumIterative(tree)
print extracted.value
print extracted.root.left == child
extracted = deleteMinimumRecursive(extracted.root)
print extracted.value
print extracted.root.left == null
extracted = deleteMinimumRecursive(extracted.root)
print extracted.value
print extracted.root == null
`, '1\ntrue\n2\ntrue\n5\ntrue\n');
});

function treeShapes(leaves) {
    if (leaves === 1) return [null];
    const shapes = [];
    for (let left = 1; left < leaves; left++) {
        for (const l of treeShapes(left)) {
            for (const r of treeShapes(leaves - left)) shapes.push({ left: l, right: r });
        }
    }
    return shapes;
}

function leafDepths(tree, depth = 0) {
    return tree === null ? [depth] : [...leafDepths(tree.left, depth + 1), ...leafDepths(tree.right, depth + 1)];
}

function treeDescription(tree) {
    return tree === null ? 'L' : `N${treeDescription(tree.left)}${treeDescription(tree.right)}`;
}

test('tree reconstruction handles every full binary tree through four leaves', { timeout: 90000 }, async () => {
    const shapes = [1, 2, 3, 4].flatMap(treeShapes);
    const source = shapes.map((shape, index) => `
var depths${index} = [${leafDepths(shape).join(', ')}]
var built${index} = buildTree(depths${index})
if !built${index}.success
    throw "Ein gültiger Baum wurde abgelehnt."
printTree(built${index}.root)
print ""
`).join('\n');
    await checkExtra('07-baeume/baum-aus-blatttiefen.pseudo2', source, shapes.map(shape => treeDescription(shape) + '\n').join(''));
});

test('tree reconstruction rejects incomplete, negative and leftover depth sequences', { timeout: 90000 }, async () => {
    const sequences = [[], [1], [0, 0], [-1], [1, 1, 1], [1, 3, 2, 2], [5, 5], [0, 1]];
    const source = sequences.map((values, index) => `
${values.length ? `var bad${index} = [${values.join(', ')}]` : `var bad${index}[0] = 0`}
var rejected${index} = buildTree(bad${index})
print rejected${index}.success
`).join('\n');
    await checkExtra('07-baeume/baum-aus-blatttiefen.pseudo2', source, 'false\n'.repeat(sequences.length));
});

test('Ackermann values match the closed forms for the supported small cases', { timeout: 90000 }, async () => {
    const cases = [];
    for (let m = 0; m <= 3; m++) {
        for (let n = 0; n <= 4; n++) cases.push({ m, n, expected: [n + 1, n + 2, 2 * n + 3, 2 ** (n + 3) - 3][m] });
    }
    cases.push({ m: 3, n: 6, expected: 509 });
    await checkExtra('02-vertraege/ackermann.pseudo2', cases.map(({ m, n }) => `print ackermann(${m}, ${n})`).join('\n'), cases.map(item => `${item.expected}\n`).join(''));
});

test('tree folds preserve the accumulator on empty input and factorial boundaries', { timeout: 90000 }, async () => {
    await checkExtra('07-baeume/baumfaltungen.pseudo2', `
print foldSum(null as Tree, 7)
print foldProduct(null as Tree, 9)
print makeTree(0, 3) == null
print factorial(1)
print factorial(5)
`, '7\n9\ntrue\n1\n120\n');
});

test('bracket parser matches an independent balance counter for all words up to length four', { timeout: 90000 }, async () => {
    const words = [[]];
    for (let length = 1; length <= 4; length++) {
        for (let bits = 0; bits < 2 ** length; bits++) words.push(Array.from({ length }, (_, i) => (bits >> i) & 1 ? 41 : 40));
    }
    words.push([40, 65, 41], [40, 41, -1, 40], [256], [0]);
    const source = words.map((word, index) => `${word.length ? `var word${index} = [${word.join(', ')}]` : `var word${index}[0] = 0`}\nprint isBalanced(word${index})`).join('\n');
    const expected = words.map(word => {
        let balance = 0;
        let valid = true;
        for (const code of word) {
            if (code !== 40 && code !== 41) valid = false;
            balance += code === 40 ? 1 : -1;
            if (balance < 0) valid = false;
        }
        return `${valid && balance === 0}\n`;
    }).join('');
    await checkExtra('08-zeichen-arrays/klammern-pruefen.pseudo2', source, expected);
});

const rejectionCases = [
    ...['failNow', 'staticProxy', 'inlineProxy', 'staticInlineProxy'].map(name => ['02-vertraege/abbruch.pseudo2', `${name}()`, 'Abbruch']),
    ['05-listen-stapel/objektstapel.pseudo2', 'pop(stack)', 'Der Stapel ist leer.'],
    ['05-listen-stapel/listeniteratoren.pseudo2', 'nextValue(first)', 'Der Iterator steht am Listenende.'],
    ['05-listen-stapel/indexzugriff-abbilden.pseudo2', 'valueAt(head, 3)', 'Die Position liegt außerhalb der Liste.'],
    ['07-baeume/suchbaum-minimum.pseudo2', 'deleteMinimumIterative(null as Tree)', 'Der Baum ist leer.'],
    ['07-baeume/baumfaltungen.pseudo2', 'factorial(13)', 'Die Fakultät ist hier nur für 0 bis 12 erlaubt.'],
    ['07-baeume/baumfaltungen.pseudo2', 'factorial(1 / 2)', 'Die Fakultät ist hier nur für 0 bis 12 erlaubt.'],
    ['02-vertraege/ackermann.pseudo2', 'ackermann(4, 0)', 'Erlaubt sind 0 bis 3 für m und 0 bis 6 für n.'],
    ['02-vertraege/ackermann.pseudo2', 'ackermann(1 / 2, 0)', 'Erlaubt sind 0 bis 3 für m und 0 bis 6 für n.'],
    ['05-listen-stapel/vektorrechner.pseudo2', 'createVector(9, 9, 10)', 'Der Vektor überschreitet das Längenlimit.']
];

for (const [file, command, message] of rejectionCases) {
    test(`rejects ${command} in ${file}`, { timeout: 90000 }, async () => {
        const report = await inspectPort(path.join(portsRoot, file), { verify: false, compile, suffix: `\n${command}\n` });
        assert.deepEqual(report.errors, []);
        assert.equal(report.runtimeError, message);
        assert.equal(report.directC, true, report.directCError);
        if (compile) {
            assert.equal(report.cExecution?.ok, false);
            assert.equal(report.cExecution.stage, 'run', JSON.stringify(report.cExecution));
            assert.equal(report.cExecution.timedOut, false);
            assert.notEqual(report.cExecution.exitCode, 0);
            assert.ok(report.cExecution.error.includes(message), JSON.stringify(report.cExecution));
        }
    });
}
