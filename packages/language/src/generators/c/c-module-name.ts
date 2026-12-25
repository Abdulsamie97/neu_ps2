import { AstUtils } from 'langium';
import type { Program } from '../../generated/ast.js';
import { isFunctionDeclaration, isVarDecl, isVarRef } from '../../generated/ast.js';
import { hasCompactContract } from '../../verification/contract-syntax.js';

/** Bildet einen gültigen Modulbezeichner aus einem C-Dateinamen. */
export function cModuleName(name: string): string {
  const baseName = name.split(/[\\/]/).pop()?.replace(/\.[^.]*$/, '') || 'pseudo2_program';
  const sanitized = baseName.replace(/[^a-zA-Z0-9_]/g, '_');
  return /^[a-zA-Z_]/.test(sanitized) ? sanitized : `_${sanitized}`;
}

/** Erkennt globale Speicherstellen in kompakten Funktionsverträgen. */
export function hasCompactGlobals(program: Program): boolean {
  const globals = new Set(program.instructions.filter(isVarDecl));
  return AstUtils.streamAllContents(program).filter(isFunctionDeclaration).some(fn =>
    fn.annotations.some(hasCompactContract) && AstUtils.streamAllContents(fn).filter(isVarRef)
      .some(reference => isVarDecl(reference.ref?.ref) && globals.has(reference.ref.ref)));
}

/** Vermeidet Satzzeichen und Kollisionen des VeriFast-Modulnamens mit C-Funktionen. */
export function directCFileName(program: Program, proposed: string): string {
  if (!hasCompactGlobals(program)) return proposed;
  const name = cModuleName(proposed);
  return `${name.startsWith('ps2_module_') ? name : `ps2_module_${name}`}.c`;
}
