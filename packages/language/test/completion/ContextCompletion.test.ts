/**
 * @file ContextCompletion.test.ts
 * @brief Trennt Pseudo2-Vervollstaendigung von VeriFast-Annotationen.
 * @author Abdul
 */

import { beforeAll, describe, expect, test } from 'vitest';
import { EmptyFileSystem, URI } from 'langium';
import { createPseudo2Services } from '../../src/pseudo2-module.js';
import { isVerificationAnnotationLine } from '../../src/pseudo2-completion.js';

let services: ReturnType<typeof createPseudo2Services>;
let jsServices: ReturnType<typeof createPseudo2Services>;
let documentCounter = 0;

beforeAll(() => {
  services = createPseudo2Services(EmptyFileSystem);
  jsServices = createPseudo2Services(EmptyFileSystem, { verificationCompletions: false });
});

/** Fragt den gemeinsamen Langium-Provider an der letzten Quellposition ab. */
async function completionLabels(source: string, verification = true): Promise<string[]> {
  const active = verification ? services : jsServices;
  const uri = URI.parse(`memory:/completion-context-${documentCounter++}.pseudo2`);
  const document = active.shared.workspace.LangiumDocumentFactory.fromString(source, uri);
  try {
    await active.shared.workspace.DocumentBuilder.build([document], { validation: false });
    const completion = await active.Pseudo2.lsp.CompletionProvider?.getCompletion(document, {
      textDocument: { uri: uri.toString() },
      position: document.textDocument.positionAt(source.length)
    });
    return completion?.items.map(item => item.label) ?? [];
  } finally {
    active.shared.workspace.IndexManager.remove(uri);
    active.shared.workspace.LangiumDocuments.deleteDocument(uri);
  }
}

describe('context-specific completion', () => {
  test('bietet num-Grenzen auch im reinen JavaScript-Editor an', async () => {
    expect(await completionLabels('var value = MAX_', false)).toContain('MAX_Number');
    expect(await completionLabels('print Min_', false)).toContain('Min_Number');
  });
  test('schlägt Allokationsbeschreibungen nur für deklarierte Structs im VeriFast-Kontext vor', async () => {
    const source = 'struct List\n    num key\nstruct Stack\n    List head\n@ensures ?n=new_L';
    expect(await completionLabels(source)).toEqual(['new_List']);
    expect(await completionLabels(source, false)).not.toContain('new_List');
    expect(await completionLabels('struct List\n    num key\nvar n=new_L')).not.toContain('new_List');
  });
  test('logische Vertragsnamen werden nicht im JavaScript-Editor vorgeschlagen', async () => {
    const source = 'struct Box { num value }\n@requires p.value=?old\nfunc read(p)\n    @assert ol';
    expect(await completionLabels(source)).toContain('old');
    expect(await completionLabels(source, false)).not.toContain('old');
  });
  test('normal Pseudo2 keywords remain available', async () => {
    expect(await completionLabels('var n = 1\npr')).toContain('print');
    expect(await completionLabels('var n = 1\nas', false)).toContain('assert');
    expect(await completionLabels('var n = 1\nassert n==')).not.toContain('assert');
    expect(await completionLabels('@ass', false)).not.toContain('assert');
    expect(await completionLabels('@ass')).toContain('assert');
  });

  test('VeriFast keywords and constants stay out of executable code', async () => {
    expect(await completionLabels('var n = 1\nvf_')).not.toContain('vf_int');
    expect(await completionLabels('var n = 1\nINT_')).not.toContain('INT_MAX');
  });

  test('VeriFast proposals remain in annotation lines', async () => {
    expect(await completionLabels('func f(x)\n  return x\n@ens')).toContain('ensures');
    expect(await completionLabels('func f(x)\n  //@ requires vf_')).toContain('vf_int');
    expect(await completionLabels('func f(x)\n  //@ requires INT_')).toContain('INT_MAX');
    expect(isVerificationAnnotationLine('  //@ requires vf_')).toBe(true);
    expect(isVerificationAnnotationLine('  // ordinary comment')).toBe(false);
  });

  test('user-defined names beginning with vf_ are not hidden', async () => {
    expect(await completionLabels('var vf_helper = 1\nprint vf_')).toContain('vf_helper');
  });
  test('pure JavaScript editors never offer verification keywords, even in annotations', async () => {
    expect(await completionLabels('//@ requires vf_', false)).not.toContain('vf_int');
    expect(await completionLabels('//@ requires INT_', false)).not.toContain('INT_MAX');
    expect(await completionLabels('var vf_helper = 1\nprint vf_', false)).toContain('vf_helper');
  });
  test('only includes matching prefixes, not fuzzy matches from elsewhere in a name', async () => {
    const labels = await completionLabels('var square = 1\nvar elsewhere = 2\nprint squ');
    expect(labels).toContain('square');
    expect(labels.every(label => label.toLowerCase().startsWith('squ'))).toBe(true);
  });
  test('keeps statement keywords out of expression contexts', async () => {
    const labels = await completionLabels('var value = 1\nprint ');
    expect(labels).toContain('value');
    for (const word of ['var', 'func', 'for', 'while', 'vf_int', 'INT_MAX', 'result']) expect(labels).not.toContain(word);
  });
  test('only proposes fields and methods of the selected struct', async () => {
    const labels = await completionLabels('struct Item\n    num key\n    value()\n        return key\nvar other = 1\nvar item = new Item\nprint item.');
    expect(labels).toContain('key');
    expect(labels).toContain('value');
    expect(labels).not.toContain('other');
    expect(labels).not.toContain('var');
  });
  test('follows chained struct receivers and member prefixes', async () => {
    const source = 'struct Item\n    num key\n    value()\n        return key\nstruct Head\n    Item next\n    num rootOnly\nvar item = new Head\nprint item.next.';
    const members = await completionLabels(source);
    expect(members).toContain('key');
    expect(members).not.toContain('rootOnly');
    const labels = await completionLabels(source + 'va');
    expect(labels).toContain('value');
    expect(labels).not.toContain('key');
  });
});
