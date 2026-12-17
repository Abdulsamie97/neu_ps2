/**
 * @file esbuild.mjs
 * @brief Erstellt den vollstaendig eingebetteten Pseudo2-JavaScript-Runner.
 * @author Abdul
 */

import * as esbuild from 'esbuild';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PSEUDO2_VERSION } from 'pseudo2-language/version';

const workspaceDirectory = dirname(fileURLToPath(import.meta.url));
const sourceDirectory = join(workspaceDirectory, 'src');
const outputDirectory = join(workspaceDirectory, 'dist');
const outputFile = join(outputDirectory, `pseudo2-Editor_V-${PSEUDO2_VERSION}.html`);

/**
 * Maskiert eine schliessende HTML-Tagfolge innerhalb eingebetteten Inhalts.
 * Dadurch kann weder JavaScript noch CSS den umgebenden Tag vorzeitig beenden.
 *
 * @param {string} content Einzubettender JavaScript- oder CSS-Inhalt.
 * @param {string} tagName Name des umgebenden HTML-Tags.
 * @returns {string} Fuer die Einbettung abgesicherter Inhalt.
 */
function escapeClosingTag(content, tagName) {
  return content.replace(new RegExp(`</${tagName}`, 'gi'), `<\\/${tagName}`);
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

const buildResult = await esbuild.build({
  entryPoints: [join(sourceDirectory, 'main.ts')],
  outfile: join(outputDirectory, 'embedded-bundle.js'),
  bundle: true,
  write: false,
  platform: 'browser',
  format: 'iife',
  target: ['es2022'],
  charset: 'utf8',
  minify: true,
  treeShaking: true,
  legalComments: 'none',
  define: {
    'process.env.NODE_ENV': '"production"'
  }
});

const javaScript = buildResult.outputFiles.find(file => file.path.endsWith('.js'))?.text;
if (!javaScript) {
  throw new Error('esbuild did not produce a JavaScript bundle.');
}

const [template, styles, codiconFont] = await Promise.all([
  readFile(join(sourceDirectory, 'template.html'), 'utf8'),
  readFile(join(sourceDirectory, 'style.css'), 'utf8'),
  readFile(join(workspaceDirectory, '../../node_modules/@codingame/monaco-vscode-api/vscode/src/vs/base/browser/ui/codicons/codicon/codicon.ttf'))
]);

const stylePlaceholder = '/*__PSEUDO2_STYLES__*/';
const scriptPlaceholder = '/*__PSEUDO2_SCRIPT__*/';
/** Lizenzhinweis fuer den unveraendert eingebetteten VS-Code-Codicon-Font. */
const codiconLicense = `/*
Codicons: Copyright (c) Microsoft Corporation. All rights reserved.
Licensed under the MIT License.
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/`;
const editorLicensePackages = ['@codemirror/state', '@codemirror/view', '@codemirror/commands', '@codemirror/language', '@codemirror/search',
  '@lezer/common', '@lezer/highlight', '@lezer/lr', '@marijn/find-cluster-break', 'crelt', 'style-mod', 'w3c-keyname'];
const editorLicenses = (await Promise.all(editorLicensePackages.map(async name => `${name}\n${await readFile(join(workspaceDirectory, '../../node_modules', name, 'LICENSE'), 'utf8')}`))).join('\n\n');
if (!template.includes(stylePlaceholder) || !template.includes(scriptPlaceholder)) {
  throw new Error('Standalone HTML template is missing an embedding placeholder.');
}

const html = template
  .replace(stylePlaceholder, () => escapeClosingTag(`${styles}\n${codiconLicense}\n@font-face{font-family:codicon;font-display:block;src:url(data:font/ttf;base64,${codiconFont.toString('base64')}) format('truetype')}`, 'style'))
  .replace(scriptPlaceholder, () => escapeClosingTag(`/*\n${editorLicenses}\n*/\n${javaScript}`, 'script'));

if (html.includes(stylePlaceholder) || html.includes(scriptPlaceholder)) {
  const remaining = [stylePlaceholder, scriptPlaceholder].filter(placeholder => html.includes(placeholder));
  throw new Error(`Standalone HTML template placeholders were not replaced: ${remaining.join(', ')}`);
}

await writeFile(outputFile, html, 'utf8');

const sizeInKiB = Math.round(Buffer.byteLength(html) / 1024);
console.log(`Standalone runner: ${outputFile} (${sizeInKiB} KiB)`);
