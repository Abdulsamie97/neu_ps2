import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { EmptyFileSystem, URI } from 'langium';
import { createPseudo2Services, generateProgram, generateDirectCProgram } from '../packages/language/out/index.js';
import { compileAndRunCFile } from '../packages/cli/out/execution/c-runner.js';
import { readPortManifest } from './verifast-port-catalog.mjs';

export const repository = fileURLToPath(new URL('../', import.meta.url));
export const portsRoot = path.join(repository, 'verifast-pseudo2');
export const verifier = path.join(repository, 'verifast-26.01/bin', process.platform === 'win32' ? 'verifast.exe' : 'verifast');
export const verificationTarget = process.platform === 'win32' ? 'Win64' : 'Linux64';

export function portFiles(directory = portsRoot) {
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(directory, entry.name);
        return entry.isDirectory() ? portFiles(full) : entry.name.endsWith('.pseudo2') ? [full] : [];
    }).sort();
}

export async function inspectPort(file, { verify = true, compile = false, suffix = '', prover = 'Redux' } = {}) {
    const source = fs.readFileSync(file, 'utf8') + suffix;
    const services = createPseudo2Services(EmptyFileSystem);
    const document = services.shared.workspace.LangiumDocumentFactory.fromString(source, URI.file(file));
    await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
    const errors = (document.diagnostics ?? []).filter(item => item.severity === 1);
    const report = { file: path.relative(portsRoot, file).replaceAll('\\', '/'), errors: errors.map(item => `${item.range.start.line + 1}: ${item.message}`) };
    if (errors.length) return report;

    const model = document.parseResult.value;
    try {
        const output = [];
        vm.runInNewContext(generateProgram(model), { console: {
            log: (...values) => output.push(values.map(String).join(' ') + '\n'),
            __ps2_write: (value, ending) => output.push(String(value) + ending)
        } }, { timeout: 3000 });
        report.output = output.join('');
    } catch (error) {
        report.runtimeError = error?.message ?? String(error);
    }
    let implementation;
    try {
        implementation = generateDirectCProgram(model, { runtime: 'implementation' });
        report.directC = true;
    } catch (error) {
        report.directCError = error.message;
    }
    if (!verify && !compile) return report;
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'pseudo2-verifast-port-'));
    try {
        const cFile = path.join(temporary, 'example.c');
        if (compile && implementation) {
            fs.writeFileSync(cFile, implementation);
            const execution = await compileAndRunCFile(cFile, { timeoutMs: 3000 });
            report.cExecution = {
                ok: execution.ok, stage: execution.stage, exitCode: execution.exitCode,
                timedOut: execution.timedOut ?? false,
                output: execution.stdout.replaceAll('\r\n', '\n'), error: execution.stderr
            };
        }
        if (verify) {
            let contracts;
            try {
                contracts = generateDirectCProgram(model, { runtime: 'contracts' });
            } catch (error) {
                report.contractError = error.message;
                return report;
            }
            fs.writeFileSync(cFile, contracts);
            const execution = spawnSync(verifier, ['-c', '-target', verificationTarget, '-prover', prover, cFile], {
                encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 2 * 1024 * 1024
            });
            report.verification = {
                target: verificationTarget,
                prover,
                exitCode: execution.status,
                ...(execution.error ? { error: execution.error.message } : {}),
                message: (execution.stdout + execution.stderr).trim()
            };
        }
    } finally {
        // Der Pfad stammt ausschließlich aus mkdtemp im temporären Verzeichnis.
        const resolved = fs.realpathSync(temporary);
        if (path.dirname(resolved) !== fs.realpathSync(os.tmpdir())) throw new Error('Unsicherer temporärer Pfad.');
        fs.rmSync(resolved, { recursive: true });
    }
    return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    for (const example of readPortManifest()) {
        console.log(JSON.stringify(await inspectPort(path.join(portsRoot, example.file), { prover: example.prover ?? 'Redux' })));
    }
}
