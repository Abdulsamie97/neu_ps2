/**
 * @file c-generator-core.ts
 * @brief Übersetzt ein validiertes Pseudo2-Programm in ausführbaren oder mit VeriFast prüfbaren C-Code.
 *
 * Der Generator bildet dynamische Pseudo2-Werte auf die gemeinsame C-Runtime ab,
 * erzeugt Funktionen, Methoden, Struct-Fabriken, Kontrollfluss und Ausdrücke und
 * ergänzt die dafür erforderlichen VeriFast-Verträge. Eine generatorinterne
 * Heap-Zustandsanalyse verfolgt Besitz, Aliase, enthaltene Kindobjekte und ersetzte
 * Heapwerte. Optional werden Marker in eine Quellabbildung von C-Zeilen zurück auf
 * Pseudo2-Zeilen überführt.
 *
 * @author Abdul
 */

import { AstUtils, type AstNode } from 'langium';
import type {
  ArrayLiteral,
  Assignment,
  AttSelection,
  Block,
  DoWhileLoop,
  Expr,
  ExprStatement,
  ForLoop,
  FunctionCall,
  FunctionDeclaration,
  IfStatement,
  Instruction,
  LoopAnnotation,
  MethSelection,
  ParameterDecl,
  PrintCommand,
  Program,
  ReturnStmt,
  SpecPredicateExpr,
  StructDeclaration,
  ThrowCommand,
  VerificationAnnotation,
  VerificationStatement,
  VarDecl,
  VarRef
} from '../../generated/ast.js';
import {
  isAddition,
  isAnd,
  isArrayLiteral,
  isAssignment,
  isAttSelection,
  isBoolLiteral,
  isBracedBlock,
  isComparison,
  isConditionalExpr,
  isDoWhileLoop,
  isEquality,
  isExponentiation,
  isExprStatement,
  isForLoop,
  isFunctionCall,
  isFunctionDeclaration,
  isGrouping,
  isIfStatement,
  isIndexSelection,
  isIndentedBlock,
  isIntLiteral,
  isNumberLimitExpr,
  isMethSelection,
  isMultiplication,
  isNeg,
  isNewExpr,
  isNot,
  isNullLiteral,
  isUndefLiteral,
  isOr,
  isPrintCommand,
  isPostfixUpdate,
  isPrefixUpdate,
  isResultExpr,
  isSpecConstantExpr,
  isSpecPredicateExpr,
  isReturnStmt,
  isStringLiteral,
  isStructAttDeclaration,
  isStructDeclaration,
  isThisExpr,
  isUndefinedSpecExpr,
  isThrowCommand,
  isAssertCommand,
  isVarDecl,
  isVarRef,
  isVerificationStatement,
  isWhileLoop
} from '../../generated/ast.js';
import { C_RUNTIME_CONTRACTS } from './runtime/c-runtime-contracts.js';
import { eagerExpressionNodes } from '../expression-evaluation.js';
import { C_RUNTIME_IMPLEMENTATION } from './runtime/c-runtime-implementation.js';
import { generateCUpdateHelpers } from './c-update-helpers.js';
import { sourceMapped, stripSourceMapMarkers, type GeneratedCProgram } from './c-source-map.js';
import { Pseudo2GeneratorContext } from '../javascript/generator-context.js';
import { canonicalSpecPredicateKind } from '../../spec-predicates.js';
import { Pseudo2TypeComputer } from '../../typing/pseudo2-type-computer.js';
import { hasCompactContract } from '../../verification/contract-syntax.js';
import { cModuleName as toCModuleName } from './c-module-name.js';
import { cDoubleLiteral, fitsCInt } from './number-literals.js';

/** Kontextzustand, der während der rekursiven C-Erzeugung weitergereicht wird. */
type CGeneratorState = {
  /** C-Name des aktuellen Methodenempfängers. */
  thisName: string;
  /** Kennzeichnet Anweisungen, die in der generierten main-Funktion liegen. */
  topLevel: boolean;
  /** Aktiviert temporäre Marker für die Pseudo2-zu-C-Quellabbildung. */
  sourceMap: boolean;
  /** Unterscheidet abstrakte Vertragsprüfung von ausführbarer Runtime-Erzeugung. */
  runtimeMode: 'contracts' | 'implementation';
  /** Aktiviert C-Ganzzahl-Overflowprüfungen für entsprechend begrenzte Funktionsverträge. */
  integerOverflowChecks?: boolean;
  /** Generierte Namen aller globalen Pseudo2-Variablen. */
  globalNames: string[];
  /** Arraydeklarationen, für die ein statischer Füllhelfer erzeugt wurde. */
  arrayFillDecls?: ReadonlySet<VarDecl>;
  /** Ordnet Stringinhalte ihren deduplizierten C-Helferfunktionen zu. */
  stringLiteralNames?: ReadonlyMap<string, string>;
  /** Ordnet konstanten Divisoren ihren präzise spezifizierten C-Helfern zu. */
  divisionLiteralNames?: ReadonlyMap<number, string>;
  /** In einer Spezifikation gebundene abstrakte Array- und Struct-Zustände. */
  specHeapStates?: ReadonlyMap<string, SpecHeapState>;
  /** Lokale Heapobjekte, deren Ownership am Block- oder Funktionsende behandelt werden muss. */
  ownedHeapLocals?: Array<Omit<SpecHeapState, 'stateName'>>;
  /** Aliasbeziehungen zwischen Namen, die dasselbe Heapobjekt bezeichnen. */
  heapAliases?: ReadonlyMap<string, string>;
  /** Abbildung eines enthaltenen Heapobjekts auf sein besitzendes Elternobjekt. */
  heapContainments?: ReadonlyMap<string, string>;
  /** Zuweisungen, bei denen ein bisher besessenes Kindobjekt ersetzt wird. */
  heapReplacements?: ReadonlyMap<Assignment, HeapReplacement>;
  /** Bereits materialisierte Teilausdrücke und ihre temporären C-Namen. */
  expressionTemps?: ReadonlyMap<AstNode, string>;
};

/** Vom Ownership-Modell unterschiedene Heapobjektarten. */
type HeapKind = 'array' | 'struct';

/** Gebundener VeriFast-Zustand eines konkreten Array- oder Struct-Empfängers. */
type SpecHeapState = {
  /** Art des modellierten Heapobjekts. */
  kind: HeapKind;
  /** C-Ausdruck, der das Heapobjekt bezeichnet. */
  receiver: string;
  /** Logischer Name der in VeriFast gebundenen Zustandsliste. */
  stateName: string;
  /** Optionaler AST-Ausdruck zur abhängigen Auflösung verschachtelter Empfänger. */
  expression?: Expr;
};

/** Ownership-Information für eine Zuweisung, die einen belegten Heap-Slot überschreibt. */
type HeapReplacement = {
  /** Art des zuvor im Slot besessenen Kindobjekts. */
  kind: HeapKind;
  /** Neuer Empfänger, dessen Zustandswissen nach der Zuweisung wiederhergestellt wird. */
  replacementReceiver?: string;
  /** Empfänger, gegen den bei einem nur bedingt ausgeführten Ersatz verglichen wird. */
  conditionalReceiver?: string;
};

/** Unveränderter Ausgangszustand für Generatoraufrufe ohne speziellen Kontext. */
const DEFAULT_STATE: CGeneratorState = {
  thisName: 'this',
  topLevel: false,
  sourceMap: false,
  runtimeMode: 'contracts',
  globalNames: []
};
/** Expliziter erster Parameter jeder aus einer Struct-Methode erzeugten C-Funktion. */
const METHOD_THIS_NAME = 'mythis';
/** Gemeinsame Typberechnung für Heap- und Ausdrucksklassifikationen. */
const TYPES = new Pseudo2TypeComputer();

/** Optionen für die Erzeugung eines vollständigen C-Übersetzungsmoduls. */
export type GenerateCProgramOptions = {
  /** Wählt abstrakte VeriFast-Verträge oder konkrete ausführbare Runtime-Implementierungen. */
  runtime?: 'contracts' | 'implementation';
  /** Quell- oder Modulname für den VeriFast-main-Vertrag. */
  moduleName?: string;
  /** Fügt für numerische Zuweisungen native C-Integer-Overflowprüfstellen hinzu. */
  checkIntegerOverflow?: boolean;
};

export type { CSourceMapEntry, GeneratedCProgram } from './c-source-map.js';

/**
 * Erzeugt vollständigen C-Code ohne separate Quellabbildung.
 * @param program Validiertes Pseudo2-Wurzelprogramm.
 * @param context Deklarationsbasiertes Namens- und Struct-Feldmapping.
 * @param options Runtime- und Moduloptionen.
 * @returns Kompilierbarer beziehungsweise durch VeriFast prüfbarer C-Quelltext.
 */
export function generateCProgram(
  program: Program,
  context = Pseudo2GeneratorContext.fromProgram(program),
  options: GenerateCProgramOptions = {}
): string {
  return generateCProgramInternal(program, context, options, false);
}

/**
 * Erzeugt C-Code und eine zeilenweise Rückabbildung für VeriFast-Diagnosen im Pseudo2-Editor.
 * @param program Validiertes Pseudo2-Wurzelprogramm.
 * @param context Deklarationsbasiertes Namens- und Struct-Feldmapping.
 * @param options Runtime- und Moduloptionen.
 * @returns Bereinigter C-Code zusammen mit seiner Source Map.
 */
export function generateCProgramWithSourceMap(
  program: Program,
  context = Pseudo2GeneratorContext.fromProgram(program),
  options: GenerateCProgramOptions = {}
): GeneratedCProgram {
  return stripSourceMapMarkers(generateCProgramInternal(program, context, options, true));
}

/**
 * Assemblierte Runtime, Hilfsfunktionen, Prototypen, globale Variablen, Definitionen
 * und main-Funktion zu einer C-Übersetzungseinheit. Bei aktivierter Quellabbildung
 * verbleiben zunächst interne Marker im Ergebnis.
 * @param program Zu übersetzendes Pseudo2-Programm.
 * @param context Gemeinsamer Generator-Kontext.
 * @param options Konfiguration der Runtime und des Moduls.
 * @param sourceMap Ob Quellzeilenmarker erzeugt werden sollen.
 * @returns Vollständige gegebenenfalls markierte C-Übersetzungseinheit.
 */
function generateCProgramInternal(
  program: Program,
  context: Pseudo2GeneratorContext,
  options: GenerateCProgramOptions,
  sourceMap: boolean
): string {
  if (hasCompactContract(program)) {
    throw new Error('Kompakte Heapverträge mit =, ?name oder new_Struct benötigen den C-Direkt-Generator (Direct C).');
  }
  const runtimePrelude = options.runtime === 'implementation' ? C_RUNTIME_IMPLEMENTATION : C_RUNTIME_CONTRACTS;
  if (options.runtime !== 'implementation' && AstUtils.streamAllContents(program).some(isNumberLimitExpr)) {
    throw new Error('MAX_Number und Min_Number benötigen ein endliches Gleitkomma-/undef-Modell. Die bisherigen VeriFast-Verträge bilden dieses Modell nicht ab; verwende JavaScript oder ausführbares Runtime-C.');
  }
  const moduleName = toCModuleName(options.moduleName ?? 'pseudo2_program');
  const declarations = program.instructions.filter(isTopLevelDeclaration);
  const globalVariables = program.instructions.filter(isVarDecl);
  const globalNames = globalVariables.map(variable => context.getVarName(variable));
  const arrayLiteralArities = collectArrayLiteralArities(program);
  const arrayFillDecls = collectArrayFillDeclarations(program);
  const arrayFillArities = collectArrayFillArities(arrayFillDecls);
  const stringLiterals = collectStringLiterals(program);
  const stringLiteralNames = new Map(stringLiterals.map((value, index) => [value, stringLiteralHelperName(index)]));
  const divisionLiterals = collectDivisionLiterals(program);
  const divisionLiteralNames = new Map(divisionLiterals.map(value => [value, divisionLiteralHelperName(value)]));
  const arrayLiteralHelpers = generateArrayLiteralHelpers(arrayLiteralArities, options.runtime ?? 'contracts');
  const arrayFillHelpers = generateArrayFillHelpers(arrayFillArities, options.runtime ?? 'contracts');
  const stringLiteralHelpers = generateStringLiteralHelpers(stringLiterals, options.runtime ?? 'contracts');
  const divisionLiteralHelpers = generateDivisionLiteralHelpers(divisionLiterals, options.runtime ?? 'contracts');
  const updateHelpers = AstUtils.streamAllContents(program).some(node => isPrefixUpdate(node) || isPostfixUpdate(node))
    ? generateCUpdateHelpers()
    : '';
  const guardedArithmetic = AstUtils.streamAllContents(program).some(node =>
    isMultiplication(node) && node.op.some(operator => operator === '/' || operator === '%' || operator === 'mod')
    || isAssignment(node) && node.operator === '/=');
  const verifastOptions = options.runtime !== 'implementation' && (hasMutatingStructLoop(program) || guardedArithmetic)
    ? '//verifast_options{prover:Z3v4.5}'
    : '';
  const rootState: CGeneratorState = {
    ...DEFAULT_STATE,
    sourceMap,
    runtimeMode: options.runtime ?? 'contracts',
    integerOverflowChecks: options.checkIntegerOverflow === true,
    globalNames,
    arrayFillDecls,
    stringLiteralNames,
    divisionLiteralNames,
    ownedHeapLocals: []
  };
  const statements = program.instructions.filter(instruction => !isTopLevelDeclaration(instruction) && !isVarDecl(instruction));

  const prototypes = [
    ...declarations.flatMap(declaration => generatePrototype(declaration, context))
  ].join('\n');
  const globals = globalVariables
    .map(variable => `static Ps2Value* ${context.getVarName(variable)};`)
    .join('\n');
  const definitions = declarations
    .map(declaration => generateInstruction(declaration, context, '', rootState))
    .filter(Boolean)
    .join('\n\n');
  const mainBody = [
    ...globalVariables.map(variable => generateGlobalVarInit(variable, context, '  ', { ...rootState, topLevel: true })),
    ...statements.map(statement => generateInstruction(statement, context, '  ', { ...rootState, topLevel: true }))
  ].filter(Boolean).join('\n');

  return [
    verifastOptions,
    runtimePrelude,
    arrayLiteralHelpers,
    arrayFillHelpers,
    stringLiteralHelpers,
    divisionLiteralHelpers,
    updateHelpers,
    prototypes,
    globals,
    definitions,
    generateMain(mainBody, globalVariables, context, moduleName, rootState.ownedHeapLocals ?? [])
  ].filter(Boolean).join('\n\n');
}

/**
 * Erkennt annotierte Schleifen, die Struct-Felder verändern und deshalb den Z3-Prover benötigen.
 * @param program Zu untersuchendes Programm.
 * @returns `true`, sobald eine passende Schleife mit Attributzuweisung gefunden wurde.
 */
function hasMutatingStructLoop(program: Program): boolean {
  for (const node of AstUtils.streamAllContents(program)) {
    if (!isWhileLoop(node) && !isForLoop(node) && !isDoWhileLoop(node)) {
      continue;
    }
    if ((node.annotations?.length ?? 0) === 0) {
      continue;
    }
    for (const bodyNode of AstUtils.streamAllContents(node.body)) {
      if (isAssignment(bodyNode) && isAttSelection(bodyNode.sel)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Sammelt alle von null verschiedenen ganzzahligen Divisoren, für die präzise Verträge erzeugt werden.
 * @param program Zu untersuchendes Programm.
 * @returns Eindeutige Divisoren in aufsteigender Reihenfolge.
 */
function collectDivisionLiterals(program: Program): number[] {
  const values = new Set<number>();
  for (const node of AstUtils.streamAllContents(program)) {
    if (!isMultiplication(node)) {
      continue;
    }
    for (let index = 0; index < (node.right?.length ?? 0); index++) {
      const right = unwrapSingletonSpecExpr(node.right[index]);
      if (node.op?.[index] === '/' && isIntLiteral(right) && right.value !== 0 && fitsCInt(right.value)) {
        values.add(right.value);
      }
    }
  }
  return [...values].sort((a, b) => a - b);
}

/** @param divisor Konstanter Divisor. @returns Kollisionsfreier C-Helfername für diesen Divisor. */
function divisionLiteralHelperName(divisor: number): string {
  return `ps2_divide_by_${divisor < 0 ? `neg_${Math.abs(divisor)}` : divisor}`;
}

/**
 * Erzeugt je konstantem Divisor entweder eine konkrete Funktion oder einen abstrakten VeriFast-Vertrag.
 * @param divisors Im Programm verwendete konstante Divisoren.
 * @param runtime Gewählter Runtime-Modus.
 * @returns Aneinandergereihte C-Helferdefinitionen beziehungsweise Deklarationen.
 */
function generateDivisionLiteralHelpers(divisors: number[], runtime: 'contracts' | 'implementation'): string {
  return divisors.map(divisor => runtime === 'implementation'
    ? [
        `static Ps2Value* ${divisionLiteralHelperName(divisor)}(Ps2Value* left) {`,
        `  return ps2_divide(left, ps2_int(${divisor}));`,
        '}'
      ].join('\n')
    : [
        `Ps2Value* ${divisionLiteralHelperName(divisor)}(Ps2Value* left);`,
        '    //@ requires true;',
        `    //@ ensures result != 0 &*& ps2_model_value(result) == true &*& (ps2_model_kind(left) == ps2_undefined_kind ? ps2_model_kind(result) == ps2_undefined_kind &*& ps2_model_undefined(result) == true : ps2_model_kind(result) == ps2_number_kind &*& ps2_model_integral(result) == (ps2_model_integral(left) && ps2_model_int(left) % ${divisor} == 0) &*& ps2_model_real(result) == ps2_model_real(left) / ${divisor}r &*& (ps2_model_integral(result) ? ps2_model_int(result) == ps2_model_int(left) / ${divisor} : true));`,
        '    //@ terminates;'
      ].join('\n')
  ).join('\n\n');
}

/** @param program Zu untersuchendes Programm. @returns Deduplizierte Stringliteralinhalte in stabiler Sortierung. */
function collectStringLiterals(program: Program): string[] {
  const values = new Set<string>();
  for (const node of AstUtils.streamAllContents(program)) {
    if (isStringLiteral(node)) {
      values.add(node.value);
    }
  }
  return [...values].sort();
}

/**
 * Erzeugt für jeden Stringinhalt eine Runtime-Implementierung oder einen inhaltlich präzisen Vertrag.
 * @param values Deduplizierte Literalinhalte.
 * @param runtime Gewählter Runtime-Modus.
 * @returns C-Helfer für alle Stringliterale.
 */
function generateStringLiteralHelpers(values: string[], runtime: 'contracts' | 'implementation'): string {
  return values
    .map((value, index) => runtime === 'implementation'
      ? generateStringLiteralImplementation(value, index)
      : generateStringLiteralContract(value, index)
    )
    .join('\n\n');
}

/** @param index Stabiler Literalindex. @returns C-Name des Stringliteralhelfers. */
function stringLiteralHelperName(index: number): string {
  return `ps2_string_literal_${index}`;
}

/**
 * Erzeugt den abstrakten VeriFast-Vertrag eines Stringliteralhelfers.
 * @param value Erwarteter Stringinhalt.
 * @param index Stabiler Literalindex.
 * @returns C-Deklaration mit vollständigen Modellzusicherungen.
 */
function generateStringLiteralContract(value: string, index: number): string {
  return [
    `Ps2Value* ${stringLiteralHelperName(index)}(void);`,
    '    //@ requires true;',
    `    //@ ensures result != 0 &*& ps2_model_value(result) == true &*& ps2_model_kind(result) == ps2_string_kind &*& ps2_model_string(result) == true &*& ps2_model_string_content(result) == ${genVeriFastStringContent(value)} &*& ps2_model_to_string_content(result) == ${genVeriFastStringContent(value)};`,
    '    //@ terminates;'
  ].join('\n');
}

/**
 * Erzeugt die konkrete C-Implementierung eines Stringliteralhelfers.
 * @param value Zu konstruierender Stringinhalt.
 * @param index Stabiler Literalindex.
 * @returns Statische C-Funktion.
 */
function generateStringLiteralImplementation(value: string, index: number): string {
  return [
    `static Ps2Value* ${stringLiteralHelperName(index)}(void) {`,
    `  return ps2_string(${JSON.stringify(value)});`,
    '}'
  ].join('\n');
}

/**
 * Kodiert einen JavaScript-String als VeriFast-Liste seiner Unicode-Codepoints.
 * @param value Zu kodierender String.
 * @returns Verschachtelter `cons`-Ausdruck mit `nil` als Listenende.
 */
function genVeriFastStringContent(value: string): string {
  return [...value]
    .map(character => character.codePointAt(0) ?? 0)
    .reduceRight((tail, codePoint) => `cons(${codePoint}, ${tail})`, 'nil');
}

/** @param program Zu untersuchendes Programm. @returns Eindeutige Arrayliteral-Längen in aufsteigender Reihenfolge. */
function collectArrayLiteralArities(program: Program): number[] {
  const arities = new Set<number>();
  for (const node of AstUtils.streamAllContents(program)) {
    if (isArrayLiteral(node)) {
      arities.add(node.elems?.length ?? 0);
    } else if (isStructAttDeclaration(node) && TYPES.typeForTypeRef(node.type).isArrayType()) {
      arities.add(1);
    }
  }
  return [...arities].sort((a, b) => a - b);
}

/**
 * Erzeugt aritätsspezifische Konstruktorhelfer für alle vorkommenden Arrayliterale.
 * @param arities Benötigte Elementanzahlen.
 * @param runtime Gewählter Runtime-Modus.
 * @returns C-Helferdeklarationen oder -implementierungen.
 */
function generateArrayLiteralHelpers(arities: number[], runtime: 'contracts' | 'implementation'): string {
  return arities
    .map(arity => runtime === 'implementation'
      ? generateArrayLiteralImplementation(arity)
      : generateArrayLiteralContract(arity)
    )
    .join('\n\n');
}

/**
 * Sammelt Arraydeklarationen mit statischer Größe und literalem Füllwert.
 * @param program Zu untersuchendes Programm.
 * @returns Deklarationen, die einen statischen Füllhelfer verwenden können.
 */
function collectArrayFillDeclarations(program: Program): Set<VarDecl> {
  const candidates = new Set<VarDecl>();
  for (const node of AstUtils.streamAllContents(program)) {
    if (isVarDecl(node) && arrayFillArityFor(node) !== undefined) {
      candidates.add(node);
    }
  }

  return candidates;
}

/** @param decls Geeignete Arraydeklarationen. @returns Benötigte statische Fülllängen in Sortierung. */
function collectArrayFillArities(decls: ReadonlySet<VarDecl>): number[] {
  const arities = new Set<number>();
  for (const decl of decls) {
    const arity = arrayFillArityFor(decl);
    if (arity !== undefined) {
      arities.add(arity);
    }
  }
  return [...arities].sort((a, b) => a - b);
}

/**
 * Bestimmt die statische Füllarität einer Arraydeklaration.
 * @param decl Zu untersuchende Deklaration.
 * @returns Nichtnegative konstante Größe oder `undefined`, wenn kein Spezialhelfer möglich ist.
 */
function arrayFillArityFor(decl: VarDecl): number | undefined {
  if (!decl.isArrayVariable || !isArrayFillInitializerEligible(decl.initializer)) {
    return undefined;
  }

  const size = constantIntValue(decl.size);
  return size !== undefined && fitsCInt(size) && size >= 0 ? size : undefined;
}

/** @param expr Initialisiererausdruck. @returns `true` für direkt wiederholbare skalare Literale. */
function isArrayFillInitializerEligible(expr: Expr | undefined): boolean {
  if (!expr) {
    return false;
  }

  const unwrapped = unwrapSingletonSpecExpr(expr);
  return isIntLiteral(unwrapped) || isBoolLiteral(unwrapped) || isStringLiteral(unwrapped) || isNullLiteral(unwrapped);
}

/** @param expr Zu untersuchender Ausdruck. @returns Ganzzahlliteralwert hinter Einzelhüllen oder `undefined`. */
function constantIntValue(expr: Expr | undefined): number | undefined {
  if (!expr) {
    return undefined;
  }

  const unwrapped = unwrapSingletonSpecExpr(expr);
  return isIntLiteral(unwrapped) ? unwrapped.value : undefined;
}

/** @param arity Anzahl der Arrayelemente. @returns C-Name des Arrayliteralhelfers. */
function arrayLiteralHelperName(arity: number): string {
  return `ps2_array_literal_${arity}`;
}

/** @param index Nullbasierter Parameterindex. @returns Stabiler C-Parametername. */
function arrayLiteralParamName(index: number): string {
  return `item_${index}`;
}

/** @param arity Anzahl der Elemente. @returns C-Parameterdeklarationen oder `void` für ein leeres Literal. */
function arrayLiteralParamDecls(arity: number): string[] {
  if (arity === 0) {
    return ['void'];
  }

  return Array.from({ length: arity }, (_, index) => `Ps2Value* ${arrayLiteralParamName(index)}`);
}

/** @param values C-Ausdrücke der Listenelemente. @returns VeriFast-Liste in `cons`-Notation. */
function veriFastPointerList(values: string[]): string {
  return values.reduceRight((tail, value) => `cons(${value}, ${tail})`, 'nil');
}

/**
 * Erzeugt den VeriFast-Vertrag eines Arrayliteralhelfers einschließlich exakter Zustandsliste.
 * @param arity Anzahl der Arrayelemente.
 * @returns C-Deklaration mit Arraymodellvertrag.
 */
function generateArrayLiteralContract(arity: number): string {
  const items = veriFastPointerList(Array.from({ length: arity }, (_, index) => arrayLiteralParamName(index)));
  const ensures = [
    'result != 0',
    'ps2_model_value(result) == true',
    'ps2_model_kind(result) == ps2_array_kind',
    'ps2_model_array(result) == true',
    `ps2_model_array_length(result) == ${arity}`,
    `ps2_array_state(result, ${items})`
  ].join(' &*& ');

  return [
    `Ps2Value* ${arrayLiteralHelperName(arity)}(${arrayLiteralParamDecls(arity).join(', ')});`,
    '    //@ requires true;',
    `    //@ ensures ${ensures};`,
    '    //@ terminates;'
  ].join('\n');
}

/**
 * Erzeugt einen konkreten Arrayliteralhelfer, der ein Array anlegt und nullbasiert befüllt.
 * @param arity Anzahl der Arrayelemente.
 * @returns Statische C-Implementierung.
 */
function generateArrayLiteralImplementation(arity: number): string {
  const params = arrayLiteralParamDecls(arity).join(', ');
  const setLines = Array.from(
    { length: arity },
    (_, index) => `  ps2_array_set_zero_based(array_value, ${index}, ${arrayLiteralParamName(index)});`
  );

  return [
    `static Ps2Value* ${arrayLiteralHelperName(arity)}(${params}) {`,
    `  Ps2Value* array_value = ps2_array_create(${arity});`,
    ...setLines,
    '  return array_value;',
    '}'
  ].join('\n');
}

/**
 * Erzeugt aritätsspezifische Helfer für mit einem skalaren Wert gefüllte Arrays.
 * @param arities Benötigte statische Arraylängen.
 * @param runtime Gewählter Runtime-Modus.
 * @returns C-Helferverträge oder -implementierungen.
 */
function generateArrayFillHelpers(arities: number[], runtime: 'contracts' | 'implementation'): string {
  return arities
    .map(arity => runtime === 'implementation'
      ? generateArrayFillImplementation(arity)
      : generateArrayFillContract(arity)
    )
    .join('\n\n');
}

/** @param arity Statische Arraylänge. @returns C-Name des Füllhelfers. */
function arrayFillHelperName(arity: number): string {
  return `ps2_array_filled_${arity}`;
}

/** @param arity Statische Arraylänge. @returns VeriFast-Vertrag mit einer aus dem Füllwert wiederholten Zustandsliste. */
function generateArrayFillContract(arity: number): string {
  const items = veriFastPointerList(Array.from({ length: arity }, () => 'item'));
  const ensures = [
    'result != 0',
    'ps2_model_value(result) == true',
    'ps2_model_kind(result) == ps2_array_kind',
    'ps2_model_array(result) == true',
    `ps2_model_array_length(result) == ${arity}`,
    `ps2_array_state(result, ${items})`
  ].join(' &*& ');

  return [
    `Ps2Value* ${arrayFillHelperName(arity)}(Ps2Value* item);`,
    '    //@ requires true;',
    `    //@ ensures ${ensures};`,
    '    //@ terminates;'
  ].join('\n');
}

/** @param arity Statische Arraylänge. @returns Konkrete C-Funktion zum Erzeugen und Befüllen des Arrays. */
function generateArrayFillImplementation(arity: number): string {
  const setLines = Array.from(
    { length: arity },
    (_, index) => `  ps2_array_set_zero_based(array_value, ${index}, item);`
  );

  return [
    `static Ps2Value* ${arrayFillHelperName(arity)}(Ps2Value* item) {`,
    `  Ps2Value* array_value = ps2_array_create(${arity});`,
    ...setLines,
    '  return array_value;',
    '}'
  ].join('\n');
}

/** @param instruction Pseudo2-Anweisung. @returns `true` für globale Struct- und Funktionsdeklarationen. */
function isTopLevelDeclaration(instruction: Instruction): boolean {
  return isStructDeclaration(instruction) || isFunctionDeclaration(instruction);
}

/**
 * Erzeugt die vorgezogenen C-Prototypen einer Funktion oder eines Structs einschließlich Methoden.
 * @param instruction Globale Deklaration.
 * @param context Namens- und Feldkontext.
 * @returns Null, eine oder mehrere C-Prototypzeilen.
 */
function generatePrototype(instruction: Instruction, context: Pseudo2GeneratorContext): string[] {
  if (isFunctionDeclaration(instruction)) {
    return [`Ps2Value* ${context.getFunctionName(instruction)}(${collectCParams(instruction, context).join(', ')});`];
  }

  if (isStructDeclaration(instruction)) {
    const methods = (instruction.children ?? [])
      .filter(isFunctionDeclaration)
      .filter(isMethodDecl)
      .map(method => `Ps2Value* ${context.getFunctionName(method)}(${collectMethodCParams(method, context).join(', ')});`);
    return [
      `Ps2Value* ${context.getStructFactoryName(instruction)}(void);`,
      ...methods
    ];
  }

  return [];
}

/**
 * Erzeugt die C-main-Funktion, initialisiert den VeriFast-Modulkontext und behandelt
 * am Programmende die abstrakte Ownership globaler und temporär erzeugter Heapwerte.
 * @param body Bereits erzeugter Hauptprogrammcode.
 * @param globalVariables Globale Pseudo2-Variablen.
 * @param context Namenskontext.
 * @param moduleName Gültiger VeriFast-Modulname.
 * @param generatedHeaps Im Hauptprogramm erzeugte lokale Heapwerte.
 * @returns Vollständige C-main-Funktion.
 */
function generateMain(
  body: string,
  globalVariables: VarDecl[],
  context: Pseudo2GeneratorContext,
  moduleName: string,
  generatedHeaps: Array<Omit<SpecHeapState, 'stateName'>>
): string {
  const globalNames = globalVariables.map(variable => context.getVarName(variable));
  const usesGlobals = globalNames.length > 0;
  const mainSignature = usesGlobals
    ? `int main(void) //@ : main_full(${moduleName})`
    : 'int main(void)';
  const contracts = usesGlobals
    ? [
        `//@ requires module(${moduleName}, true);`,
        '//@ ensures true;'
      ]
    : [
        '//@ requires true;',
        '//@ ensures true;'
      ];
  const moduleOpen = usesGlobals ? ['  //@ open_module();'] : [];
  const globalLeak = usesGlobals
    ? [`  //@ leak ${globalVariables.map((variable, index) => {
        const name = context.getVarName(variable);
        const heapKind = heapKindForVariable(variable);
        if (!heapKind) {
          return `${name} |-> _`;
        }
        const valueName = `__ps2_global_value_${index}`;
        const predicate = heapKind === 'array' ? 'ps2_array_state' : 'ps2_struct_state';
        return `${name} |-> ?${valueName} &*& ${predicate}(${valueName}, _)`;
      }).join(' &*& ')};`]
    : [];
  const generatedHeapLeaks = generateHeapLeaks(generatedHeaps, undefined, context, '  ', DEFAULT_STATE);

  return [
    mainSignature,
    ...contracts,
    '{',
    ...moduleOpen,
    body,
    ...generatedHeapLeaks,
    ...globalLeak,
    '  return 0;',
    '}'
  ].filter(line => line.length > 0).join('\n');
}

/**
 * Klassifiziert eine globale Variable anhand Deklaration und Initialisierertyp als Heapwert.
 * @param variable Zu untersuchende Variable.
 * @returns `array`, `struct` oder `undefined` für skalare Werte.
 */
function heapKindForVariable(variable: VarDecl): HeapKind | undefined {
  if (variable.isArrayVariable || (variable.initializer && TYPES.typeFor(variable.initializer).isArray)) {
    return 'array';
  }
  if (variable.initializer && TYPES.typeFor(variable.initializer).isStructType()) {
    return 'struct';
  }
  return undefined;
}

/**
 * Dispatcht einen Pseudo2-Instruction-Knoten an den passenden C-Generator und versieht
 * das Ergebnis optional mit Quellabbildungsmarkern.
 * @param instruction Zu übersetzende Anweisung.
 * @param context Gemeinsamer Generator-Kontext.
 * @param indent Aktuelle C-Einrückung.
 * @param state Aktueller Generatorzustand.
 * @returns C-Code der Anweisung.
 * @throws Error bei einem nicht unterstützten Instruction-Typ.
 */
function generateInstruction(
  instruction: Instruction,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  let generated: string;

  if (isBracedBlock(instruction) || isIndentedBlock(instruction)) {
    generated = generateBlock(instruction, context, indent, state);
  } else if (isIfStatement(instruction)) {
    generated = generateIfStatement(instruction, context, indent, state);
  } else if (isWhileLoop(instruction)) {
    generated = generateWhileLoop(instruction, context, indent, state);
  } else if (isForLoop(instruction)) {
    generated = generateForLoop(instruction, context, indent, state);
  } else if (isDoWhileLoop(instruction)) {
    generated = generateDoWhileLoop(instruction, context, indent, state);
  } else if (isStructDeclaration(instruction)) {
    generated = generateStructDeclaration(instruction, context, indent, state);
  } else if (isFunctionDeclaration(instruction)) {
    generated = generateFunctionDeclaration(instruction, context, indent, state);
  } else if (isVarDecl(instruction)) {
    generated = generateVarDecl(instruction, context, indent, state);
  } else if (isAssignment(instruction)) {
    generated = generateAssignment(instruction, context, indent, state);
  } else if (isFunctionCall(instruction)) {
    const updates = materializeRuntimeUpdates(instruction, context, indent, state);
    generated = [...updates.prelude, `${indent}${genFunctionCall(instruction, context, updates.state)};`].join('\n');
  } else if (isReturnStmt(instruction)) {
    generated = generateReturnStatement(instruction, context, indent, state);
  } else if (isExprStatement(instruction)) {
    generated = generateExprStatement(instruction, context, indent, state);
  } else if (isPrintCommand(instruction)) {
    generated = generatePrintCommand(instruction, context, indent, state);
  } else if (isThrowCommand(instruction)) {
    generated = generateThrowCommand(instruction, context, indent, state);
  } else if (isAssertCommand(instruction)) {
    const updates = materializeRuntimeUpdates(instruction.condition, context, indent, state);
    const name = context.getAnonymousVarName('__assert_condition');
    generated = [...updates.prelude,
      `${indent}int ${name} = ps2_condition(${genExpr(instruction.condition, context, updates.state)});`,
      `${indent}//@ assert ${name} != 0;`].join('\n');
  } else if (isVerificationStatement(instruction)) {
    generated = generateVerificationStatement(instruction, context, indent, state);
  } else {
    throw new Error(`Unsupported instruction type for C generator: ${(instruction as unknown as { $type: string }).$type}`);
  }

  return sourceMapped(instruction, generated, state);
}

/**
 * Erzeugt einen C-Block, erweitert dessen Ownership-Zustand um direkt deklarierte
 * Heaplokale und gibt deren abstrakte Prädikate bei normalem Blockabschluss frei.
 * @param block Pseudo2-Block.
 * @param context Generator-Kontext.
 * @param indent Einrückung der öffnenden Klammer.
 * @param state Geerbter Generatorzustand.
 * @returns C-Block einschließlich notwendiger leak-Annotationen.
 */
function generateBlock(block: Block, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const body = block.instructions ?? [];

  if (body.length === 0) {
    return `${indent}{}`;
  }

  const inner = `${indent}  `;
  const localHeaps = collectOwnedHeapLocals(body, context);
  const inheritedHeapCount = state.ownedHeapLocals?.length ?? 0;
  const blockState = {
    ...state,
    ownedHeapLocals: [...(state.ownedHeapLocals ?? []), ...localHeaps]
  };
  const nested = body
    .map(instruction => generateInstruction(instruction, context, inner, blockState))
    .filter(Boolean);
  const ownedInBlock = (blockState.ownedHeapLocals ?? []).slice(inheritedHeapCount);
  const cleanup = canCompleteNormally(body)
    ? generateHeapLeaks(ownedInBlock, undefined, context, inner, blockState)
    : [];

  return `${indent}{\n${[...nested, ...cleanup].join('\n')}\n${indent}}`;
}

/**
 * Übersetzt eine Pseudo2-Verzweigung und wertet ihre Bedingung über die Runtime-Truthiness aus.
 * @param ifStatement Zu übersetzende if-Anweisung.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns C-if mit optionalem else-Block.
 */
function generateIfStatement(
  ifStatement: IfStatement,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const condition = genExpr(ifStatement.condition, context, state);
  const thenBlock = generateBlock(ifStatement.thenBlock, context, indent, state);
  const elsePart = ifStatement.elseBlock
    ? `\n${indent}else ${generateBlock(ifStatement.elseBlock, context, indent, state)}`
    : '';

  return `${indent}if (ps2_condition(${condition})) ${thenBlock}${elsePart}`;
}

/**
 * Übersetzt eine while-Schleife und bindet die in ihren Annotationen benötigten Heapzustände.
 * @param loop Zu übersetzende while-Schleife.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns C-while-Schleife mit VeriFast-Invarianten.
 */
function generateWhileLoop(
  loop: Extract<Instruction, { $type: 'WhileLoop' }>,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const condition = genExpr(loop.condition, context, state);
  const loopState = withLoopSpecHeapStates(loop.annotations ?? [], context, state);
  const body = generateBlock(loop.body, context, indent, loopState);
  const scalarInvariants = generateAutomaticScalarLoopInvariants(loop.body, context, state);
  return [
    `${indent}while (ps2_condition(${condition}))`,
    ...generateLoopInvariants(loop.annotations ?? [], context, indent, state, scalarInvariants),
    body
  ].join('\n');
}

/**
 * Senkt eine Pseudo2-for-Schleife auf eine C-while-Schleife ab.
 *
 * Start, Ende und Schritt werden einmalig kopiert. Für dynamische Grenzen werden
 * VeriFast-Modellsnapshots erzeugt, eine nichtpositive Schrittweite wird zur Laufzeit
 * abgefangen und die Schleifenrichtung bestimmt Vergleichs- und Updatefunktion.
 *
 * @param loop Zu übersetzende for-Schleife.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns C-Deklarationen, Schutzprüfung und abgesenkte while-Schleife.
 */
function generateForLoop(loop: ForLoop, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const iterName = loop.iterator ? context.getVarName(loop.iterator) : context.getAnonymousVarName('__for');
  const endName = context.getAnonymousVarName('__forEnd');
  const stepName = context.getAnonymousVarName('__forStep');
  const endKindName = context.getAnonymousVarName('__forEndKind');
  const endIntegralName = context.getAnonymousVarName('__forEndIntegral');
  const endIntName = context.getAnonymousVarName('__forEndInt');
  const endRealName = context.getAnonymousVarName('__forEndReal');
  const stepKindName = context.getAnonymousVarName('__forStepKind');
  const stepIntegralName = context.getAnonymousVarName('__forStepIntegral');
  const stepIntName = context.getAnonymousVarName('__forStepInt');
  const stepRealName = context.getAnonymousVarName('__forStepReal');
  const from = genExpr(loop.from, context, state);
  const to = genExpr(loop.to, context, state);
  const step = loop.step ? genExpr(loop.step, context, state) : 'ps2_int(1)';
  const staticStep = loop.step ? constantIntValue(loop.step) : 1;
  const staticEnd = constantIntValue(loop.to);
  const directionFunction = loop.direction === 'to' ? 'ps2_less_equal' : 'ps2_greater_equal';
  const stepFunction = loop.direction === 'to' ? 'ps2_add' : 'ps2_subtract';
  const loopState = withLoopSpecHeapStates(loop.annotations ?? [], context, state);
  const body = generateForLoopBody(loop, context, indent, loopState, iterName, stepName, stepFunction);
  const stepGuard = staticStep !== undefined && staticStep > 0
    ? []
    : [
        `${indent}if (ps2_less_equal(${stepName}, ps2_int(0))) {`,
        `${indent}  ps2_throw(ps2_string("Invoked for-loop with negative step-size"));`,
        `${indent}}`
      ];
  const snapshotFacts = [
    ...(staticEnd === undefined
      ? [
          `ps2_model_kind(${endName}) == ${endKindName}`,
          `ps2_model_integral(${endName}) == ${endIntegralName}`,
          `ps2_model_int(${endName}) == ${endIntName}`,
          `ps2_model_real(${endName}) == ${endRealName}`
        ]
      : [
          `ps2_model_kind(${endName}) == ps2_number_kind`,
          `ps2_model_integral(${endName}) == true`,
          `ps2_model_int(${endName}) == ${staticEnd}`
        ]),
    ...(staticStep === undefined
      ? [
          `ps2_model_kind(${stepName}) == ${stepKindName}`,
          `ps2_model_integral(${stepName}) == ${stepIntegralName}`,
          `ps2_model_int(${stepName}) == ${stepIntName}`,
          `ps2_model_real(${stepName}) == ${stepRealName}`
        ]
      : [
          `ps2_model_kind(${stepName}) == ps2_number_kind`,
          `ps2_model_integral(${stepName}) == true`,
          `ps2_model_int(${stepName}) == ${staticStep}`
        ])
  ];
  const snapshotInvariant = snapshotFacts.join(' && ');
  const snapshotDeclarations = [
    ...(staticEnd === undefined
      ? [
          `${indent}//@ Ps2ModelKind ${endKindName} = ps2_model_kind(${endName});`,
          `${indent}//@ bool ${endIntegralName} = ps2_model_integral(${endName});`,
          `${indent}//@ int ${endIntName} = ps2_model_int(${endName});`,
          `${indent}//@ real ${endRealName} = ps2_model_real(${endName});`
        ]
      : []),
    ...(staticStep === undefined
      ? [
          `${indent}//@ Ps2ModelKind ${stepKindName} = ps2_model_kind(${stepName});`,
          `${indent}//@ bool ${stepIntegralName} = ps2_model_integral(${stepName});`,
          `${indent}//@ int ${stepIntName} = ps2_model_int(${stepName});`,
          `${indent}//@ real ${stepRealName} = ps2_model_real(${stepName});`
        ]
      : [])
  ];

  return [
    `${indent}Ps2Value* ${iterName} = ps2_copy_value(${from});`,
    `${indent}Ps2Value* ${endName} = ps2_copy_value(${to});`,
    `${indent}Ps2Value* ${stepName} = ps2_copy_value(${step});`,
    ...snapshotDeclarations,
    ...stepGuard,
    `${indent}while (${directionFunction}(${iterName}, ${endName}))`,
    ...generateLoopInvariants(
      loop.annotations ?? [],
      context,
      indent,
      state,
      [snapshotInvariant, ...generateAutomaticScalarLoopInvariants(loop.body, context, state)]
    ),
    body
  ].join('\n');
}

/**
 * Erzeugt den Rumpf einer abgesenkten for-Schleife einschließlich Iteratorupdate und
 * Ownership-Abschluss der im Rumpf erzeugten Heaplokalen.
 * @param loop Ursprüngliche for-Schleife.
 * @param context Generator-Kontext.
 * @param indent Einrückung der Schleife.
 * @param state Schleifenspezifischer Generatorzustand.
 * @param iterName C-Name des Iterators.
 * @param stepName C-Name der gespeicherten Schrittweite.
 * @param stepFunction Runtime-Funktion für auf- oder absteigende Iteration.
 * @returns Geklammerter C-Schleifenrumpf.
 */
function generateForLoopBody(
  loop: ForLoop,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState,
  iterName: string,
  stepName: string,
  stepFunction: 'ps2_add' | 'ps2_subtract'
): string {
  const body = loop.body.instructions ?? [];
  const inner = `${indent}  `;
  const localHeaps = collectOwnedHeapLocals(body, context);
  const inheritedHeapCount = state.ownedHeapLocals?.length ?? 0;
  const bodyState = {
    ...state,
    ownedHeapLocals: [...(state.ownedHeapLocals ?? []), ...localHeaps]
  };
  const nested = body
    .map(instruction => generateInstruction(instruction, context, inner, bodyState))
    .filter(Boolean);
  const update = `${inner}${iterName} = ps2_copy_value(${stepFunction}(${iterName}, ${stepName}));`;
  const ownedInBody = (bodyState.ownedHeapLocals ?? []).slice(inheritedHeapCount);
  const cleanup = canCompleteNormally(body)
    ? generateHeapLeaks(ownedInBody, undefined, context, inner, bodyState)
    : [];

  return `${indent}{\n${[...nested, update, ...cleanup].join('\n')}\n${indent}}`;
}

/**
 * Übersetzt eine do-while-Schleife mit annotierten Heapzuständen und VeriFast-Invarianten.
 * @param loop Zu übersetzende do-while-Schleife.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns C-do-while-Schleife.
 */
function generateDoWhileLoop(
  loop: DoWhileLoop,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const loopState = withLoopSpecHeapStates(loop.annotations ?? [], context, state);
  const body = generateBlock(loop.body, context, indent, loopState);
  const condition = genExpr(loop.condition, context, state);
  return [
    `${indent}do`,
    ...generateLoopInvariants(
      loop.annotations ?? [],
      context,
      indent,
      state,
      generateAutomaticScalarLoopInvariants(loop.body, context, state)
    ),
    `${body} while (ps2_condition(${condition}));`
  ].join('\n');
}

/**
 * Bewahrt automatisch Zahlenart und Ganzzahligkeit lokaler Integer-Variablen,
 * die innerhalb einer Schleife neu zugewiesen werden.
 *
 * Ein explizites `@invariant true` soll die vom Generator bereits sicher bekannte
 * Runtime-Typinformation nicht verwerfen. Die fachliche Beziehung zwischen den
 * Variablen wird weiterhin nicht erfunden; im Beispiel `multByAdd` bleibt daher
 * `res == (a-xa)*b` Sache einer expliziten Benutzerinvariante.
 *
 * @param body Schleifenrumpf, dessen Zuweisungsziele analysiert werden.
 * @param context Generator-Kontext für die C-Namen.
 * @param state Generatorzustand zur Unterscheidung lokaler und globaler Schleifen.
 * @returns Reine VeriFast-Bedingungen für sicher ganzzahlige, veränderte Lokale.
 */
function generateAutomaticScalarLoopInvariants(
  body: Block,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string[] {
  if (state.topLevel) {
    return [];
  }

  const declarations = new Set<VarDecl>();
  const nodes: AstNode[] = [...(body.instructions ?? []), ...AstUtils.streamAllContents(body)];
  for (const node of nodes) {
    if (!isAssignment(node)) {
      continue;
    }
    const target = unwrapSingletonSpecExpr(node.sel as Expr);
    if (!isVarRef(target) || target.index || !target.ref?.ref || !isVarDecl(target.ref.ref)) {
      continue;
    }
    if (isDefinitelyIntegerInitializer(target.ref.ref.initializer)) {
      declarations.add(target.ref.ref);
    }
  }

  return [...declarations].flatMap(declaration => {
    const name = context.getVarName(declaration);
    return [
      `ps2_model_kind(${name}) == ps2_number_kind`,
      `ps2_model_integral(${name}) == true`
    ];
  });
}

/**
 * Erkennt lokale Initialisierer, deren Runtime-Wert unabhängig von Typinferenz und
 * Aufrufstellen sicher als ganzzahlig bekannt ist.
 *
 * @param expr Optionaler Initialisierer einer lokalen Variablen.
 * @returns `true` für Integerliterale, C-Grenzen und daraus aufgebaute Integerarithmetik.
 */
function isDefinitelyIntegerInitializer(expr: Expr | undefined): boolean {
  if (!expr) {
    return false;
  }
  const unwrapped = unwrapSingletonSpecExpr(expr);
  if (isIntLiteral(unwrapped) || isSpecConstantExpr(unwrapped)) {
    return true;
  }
  if (isNeg(unwrapped)) {
    return isDefinitelyIntegerInitializer(unwrapped.value);
  }
  if (isAddition(unwrapped) || isMultiplication(unwrapped) || isExponentiation(unwrapped)) {
    return isDefinitelyIntegerInitializer(unwrapped.left) &&
      (unwrapped.right ?? []).every(isDefinitelyIntegerInitializer) &&
      !(unwrapped.op ?? []).includes('/');
  }
  return false;
}

/**
 * Erzeugt für einen Struct eine Factory mit typgerechten Anfangswerten sowie
 * die freien C-Funktionen aller darin deklarierten Methoden.
 * @param structDecl Zu übersetzender Struct.
 * @param context Namens- und Feld-ID-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns Struct-Factory und Methodendefinitionen.
 */
function generateStructDeclaration(
  structDecl: StructDeclaration,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const attributes = (structDecl.children ?? []).filter(isStructAttDeclaration);
  const methods = (structDecl.children ?? [])
    .filter(isFunctionDeclaration)
    .filter(isMethodDecl);
  const factoryName = context.getStructFactoryName(structDecl);
  const defaults = attributes.map(att => {
    const type = TYPES.typeForTypeRef(att.type);
    const kind = type.isArrayType() ? 'array' : type.isStructType() ? 'null' : 'undefined';
    const value = type.isStructType() ? 'ps2_null()' : 'ps2_undefined()';
    return { att, kind, value, depth: type.arrayDepth };
  });
  const defineLines = defaults.flatMap(({ att, value, depth }, index) => {
    const lines: string[] = [];
    for (let level = 1; level <= depth; level++) {
      const initial = `__ps2_initial_field_${index}_${level}`;
      lines.push(`${indent}  Ps2Value* ${initial} = ps2_array_literal_1(${value});`,
        `${indent}  //@ leak ps2_array_state(${initial}, _);`);
      value = initial;
    }
    lines.push(`${indent}  ps2_struct_define(__ps2_obj, ${index}, ${context.getStructFieldId(att)}, ${JSON.stringify(context.getVarName(att))}, ${value});`);
    return lines;
  });
  const defaultFieldFacts = defaults.map(({ att, kind }) => {
    const field = `ps2_struct_field_lookup(${context.getStructFieldId(att)}, __ps2_factory_fields)`;
    return `ps2_model_${kind}(${field}) == true &*& ps2_model_kind(${field}) == ps2_${kind}_kind`
      + (kind === 'array' ? ` &*& ps2_model_array_length(${field}) == 1` : '');
  });
  const factoryEnsures = [
    'result != 0',
    'ps2_model_value(result) == true',
    'ps2_model_kind(result) == ps2_struct_kind',
    'ps2_model_struct(result) == true',
    'ps2_struct_state(result, ?__ps2_factory_fields)',
    ...defaultFieldFacts
  ].join(' &*& ');
  const factory = [
    `${indent}Ps2Value* ${factoryName}(void)`,
    `${indent}//@ requires true;`,
    `${indent}//@ ensures ${factoryEnsures};`,
    `${indent}{`,
    `${indent}  Ps2Struct* __ps2_obj = ps2_struct_create(${attributes.length});`,
    ...defineLines,
    `${indent}  Ps2Value* __ps2_value = ps2_struct_value(__ps2_obj);`,
    `${indent}  return __ps2_value;`,
    `${indent}}`
  ].join('\n');
  const methodText = methods
    .map(method => generateMethodDeclaration(method, context, indent, state))
    .join('\n\n');

  return methodText ? `${factory}\n\n${methodText}` : factory;
}

/** @param fn Funktionsdeklaration. @returns `true`, wenn sie ohne `func` als Struct-Methode deklariert ist. */
function isMethodDecl(fn: FunctionDeclaration): boolean {
  return fn.keyword !== true;
}

/**
 * Erzeugt eine Methode als freie C-Funktion mit explizitem `mythis`-Parameter.
 * @param fn Methodendeklaration.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns C-Funktionsdefinition der Methode.
 */
function generateMethodDeclaration(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const params = collectMethodCParams(fn, context).join(', ');
  const body = generateFunctionBody(fn, context, indent, { ...state, thisName: METHOD_THIS_NAME });
  return `${indent}Ps2Value* ${context.getFunctionName(fn)}(${params})\n${body}`;
}

/**
 * Erzeugt die C-Definition einer globalen Pseudo2-Funktion.
 * @param fn Funktionsdeklaration.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns Vollständige C-Funktionsdefinition.
 */
function generateFunctionDeclaration(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const params = collectCParams(fn, context).join(', ');
  const body = generateFunctionBody(fn, context, indent, state);
  return `${indent}Ps2Value* ${context.getFunctionName(fn)}(${params})\n${body}`;
}

/**
 * Erzeugt Verträge und Rumpf einer Funktion oder Methode.
 *
 * Vor der Ausgabe werden lokale Ownership, Aliase, Heap-Containment und mögliche
 * Kindersetzungen analysiert. Parameter werden kopiert, Anweisungen rekursiv erzeugt
 * und Funktionen ohne explizites return erhalten einen abschließenden Nullwert.
 *
 * @param fn Zu übersetzende Funktion oder Methode.
 * @param context Generator-Kontext.
 * @param indent Einrückung der Funktionssignatur.
 * @param state Geerbter Generatorzustand.
 * @returns Verträge und geklammerter C-Funktionsrumpf.
 */
function generateFunctionBody(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const body = fn.body.instructions ?? [];
  const inner = `${indent}  `;
  const functionState = {
    ...state,
    integerOverflowChecks: state.integerOverflowChecks === true || functionUsesCIntegerBounds(fn),
    ownedHeapLocals: collectOwnedHeapLocals(body, context),
    heapAliases: collectHeapAliases(fn, context)
  };
  functionState.heapContainments = collectHeapContainments(fn, context, functionState);
  functionState.heapReplacements = collectHeapReplacements(fn, context, functionState);
  const prelude = generateParameterPrelude(fn, context, inner, state.runtimeMode);
  const contracts = generateFunctionContracts(fn, context, indent, state);
  const nested = [
    ...prelude,
    ...body.map(instruction => generateInstruction(instruction, context, inner, functionState)),
    ...(containsReturn(body) ? [] : [generateImplicitReturn(context, inner, functionState)])
  ].filter(Boolean);

  return [
    ...contracts,
    `${indent}{`,
    nested.join('\n'),
    `${indent}}`
  ].join('\n');
}

/**
 * Erkennt, ob ein Funktionsvertrag seine Ganzzahlarithmetik explizit durch
 * `INT_MAX` oder `INT_MIN` begrenzt.
 *
 * Ohne explizite Generatoroption werden nur in diesem Fall zusätzliche native
 * C-Arithmetikprüfungen erzeugt. Die allgemeine Prüfeinstellung kann diese
 * Beschränkung für eine bewusste Integer-Verifikation aufheben.
 *
 * @param fn Zu untersuchende Pseudo2-Funktion oder -Methode.
 * @returns `true`, wenn mindestens eine Vertragsbedingung eine C-Ganzzahlgrenze enthält.
 */
function functionUsesCIntegerBounds(fn: FunctionDeclaration): boolean {
  return (fn.annotations ?? []).some(annotation =>
    annotation.condition !== undefined &&
    (
      isSpecConstantExpr(annotation.condition) ||
      AstUtils.streamAllContents(annotation.condition).some(isSpecConstantExpr)
    )
  );
}

/**
 * Sammelt direkt im übergebenen Block deklarierte, neu besessene Array- und Struct-Werte.
 * @param body Anweisungen des betrachteten Blocks.
 * @param context Generator-Kontext für die C-Namen.
 * @returns Heapempfänger ohne noch gebundenen VeriFast-Zustandsnamen.
 */
function collectOwnedHeapLocals(
  body: Instruction[],
  context: Pseudo2GeneratorContext
): Array<Omit<SpecHeapState, 'stateName'>> {
  return body
    .filter(isVarDecl)
    .map(variable => {
      const kind = heapKindForOwnedVariable(variable);
      return kind ? { kind, receiver: context.getVarName(variable) } : undefined;
    })
    .filter((receiver): receiver is Omit<SpecHeapState, 'stateName'> => receiver !== undefined);
}

/**
 * Bestimmt, ob eine lokale Deklaration selbst Ownership an einem neu erzeugten Heapwert erhält.
 * Reine Aliase auf Variablen, `this` oder Attribute werden nicht als neue Besitzer behandelt.
 * @param variable Zu untersuchende Deklaration.
 * @returns Heapart oder `undefined` für Skalare und Aliase.
 */
function heapKindForOwnedVariable(variable: VarDecl): HeapKind | undefined {
  if (variable.isArrayVariable) {
    return 'array';
  }
  if (!variable.initializer) {
    return undefined;
  }
  const initializer = unwrapSingletonSpecExpr(variable.initializer);
  if (isVarRef(initializer) || isThisExpr(initializer) || isAttSelection(initializer)) {
    return undefined;
  }
  const type = TYPES.typeFor(initializer);
  if (type.isArrayType()) {
    return 'array';
  }
  return type.isStructType() ? 'struct' : undefined;
}

/**
 * Ermittelt direkte lokale Array-/Struct-Aliasdeklarationen einer Funktion und führt
 * transitive Aliasziele auf einen kanonischen Empfänger zurück.
 * @param fn Zu analysierende Funktion.
 * @param context Generator-Kontext.
 * @returns Abbildung generierter Aliasnamen auf ihre kanonischen Ziele.
 */
function collectHeapAliases(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext
): ReadonlyMap<string, string> {
  const aliases = new Map<string, string>();
  const declarations = [fn.body, ...AstUtils.streamAllContents(fn.body)].filter(isVarDecl);

  for (const variable of declarations) {
    if (!variable.initializer) {
      continue;
    }
    const initializer = unwrapSingletonSpecExpr(variable.initializer);
    if (!isVarRef(initializer) || initializer.index || !initializer.ref?.ref) {
      continue;
    }
    const type = TYPES.typeFor(initializer);
    if (!type.isArrayType() && !type.isStructType()) {
      continue;
    }
    const alias = context.getVarName(variable);
    const target = context.getVarName(initializer.ref.ref);
    aliases.set(alias, resolveHeapAlias(target, aliases));
  }

  return aliases;
}

/**
 * Analysiert, welche Heapobjekte in Arrays oder Struct-Feldern anderer Heapobjekte abgelegt werden.
 * @param fn Zu analysierende Funktion.
 * @param context Generator-Kontext.
 * @param state Zustand mit bereits ermittelten Aliasbeziehungen.
 * @returns Abbildung jedes direkten Kindes auf seinen besitzenden Empfänger.
 */
function collectHeapContainments(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): ReadonlyMap<string, string> {
  const containments = new Map<string, string>();
  for (const node of AstUtils.streamAllContents(fn.body)) {
    if (isVarDecl(node) && node.isArrayVariable && node.initializer) {
      const child = directHeapValueReceiver(node.initializer, context, state);
      if (child) {
        containments.set(child, context.getVarName(node));
      }
      continue;
    }
    if (!isAssignment(node)) {
      continue;
    }
    const child = directHeapValueReceiver(node.value, context, state);
    const parent = containmentTargetReceiver(node.sel as Expr, context, state);
    if (child && parent && child !== parent) {
      containments.set(child, parent);
    }
  }
  return containments;
}

/**
 * Führt eine vorwärtsgerichtete Slotanalyse für besessene Kind-Heapobjekte aus.
 *
 * Die Analyse verfolgt Struct-Felder und statisch beziehungsweise dynamisch adressierte
 * Arrayelemente. Beim Überschreiben des letzten bekannten Verweises wird die Zuweisung
 * als Ownership-Ersatz markiert. Verzweigungen werden durch Schnitt ihrer Ausgangszustände
 * vereinigt; Schleifen werden konservativ als bedingte Ausführung analysiert.
 *
 * @param fn Zu analysierende Funktion.
 * @param context Generator-Kontext.
 * @param state Zustand mit Alias- und Ausdrucksinformationen.
 * @returns Ersetzungsinformationen, indiziert durch die verursachende Zuweisung.
 */
function collectHeapReplacements(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): ReadonlyMap<Assignment, HeapReplacement> {
  const replacements = new Map<Assignment, HeapReplacement>();
  type Child = { receiver: string; kind: HeapKind };
  type Environment = Map<string, Child>;

  /** Vergleicht zwei optionale Kindbindungen anhand kanonischem Empfänger und Heapart. */
  const sameChild = (left: Child | undefined, right: Child | undefined) =>
    left?.receiver === right?.receiver && left?.kind === right?.kind;

  /**
   * Aktualisiert einen abstrakten Heap-Slot und registriert bei Verlust des letzten
   * Verweises die zugehörige unbedingte oder bedingte Ownership-Ersetzung.
   */
  const bindSlot = (
    environment: Environment,
    slot: string,
    child: Child | undefined,
    assignment?: Assignment,
    conditional = false
  ) => {
    const previous = environment.get(slot);
    if (previous && !sameChild(previous, child) && assignment) {
      const stillReferenced = [...environment.entries()].some(([candidateSlot, candidate]) =>
        candidateSlot !== slot && sameChild(candidate, previous)
      );
      if (!stillReferenced && (!conditional || child)) {
        replacements.set(assignment, {
          kind: previous.kind,
          replacementReceiver: child?.receiver,
          conditionalReceiver: conditional ? child?.receiver : undefined
        });
      }
    }
    if (child) {
      environment.set(slot, child);
    } else {
      environment.delete(slot);
    }
  };

  /** Behält nach einer Verzweigung nur in beiden Pfaden identische Slotbindungen. */
  const intersectEnvironments = (left: Environment, right: Environment): Environment => {
    const intersection = new Map<string, Child>();
    for (const [slot, child] of left) {
      if (sameChild(child, right.get(slot))) {
        intersection.set(slot, child);
      }
    }
    return intersection;
  };

  /** Ersetzt den Inhalt einer veränderlichen Analyseumgebung durch einen neuen Zustand. */
  const replaceEnvironment = (target: Environment, source: Environment) => {
    target.clear();
    for (const [slot, child] of source) {
      target.set(slot, child);
    }
  };

  /**
   * Simuliert Slotbindungen rekursiv über Deklarationen, Zuweisungen, Blöcke,
   * Verzweigungen und Schleifen und trägt erkannte Ersetzungen in die Ergebnismenge ein.
   */
  const analyzeInstructions = (
    instructions: Instruction[],
    environment: Environment,
    conditionalReplacements = false,
    freshReceivers: ReadonlySet<string> = new Set()
  ): void => {
    for (const instruction of instructions) {
      if (isVarDecl(instruction) && instruction.isArrayVariable && instruction.initializer) {
        const child = directHeapChild(instruction.initializer, context, state);
        const size = constantIntValue(instruction.size);
        if (child && size !== undefined && size >= 0) {
          const array = resolveHeapAlias(context.getVarName(instruction), state.heapAliases ?? new Map());
          for (let index = 1; index <= size; index++) {
            bindSlot(environment, `array:${array}:${index}`, child);
          }
        }
        continue;
      }

      if (isAssignment(instruction)) {
        const slot = heapSlotForAssignment(instruction.sel as Expr, context, state);
        if (slot) {
          const child = directHeapChild(instruction.value, context, state);
          bindSlot(
            environment,
            slot,
            child,
            instruction,
            conditionalReplacements && !freshReceivers.has(child?.receiver ?? '')
          );
        }
        continue;
      }

      if (isIfStatement(instruction)) {
        const thenEnvironment = new Map(environment);
        const elseEnvironment = new Map(environment);
        analyzeInstructions(instruction.thenBlock.instructions ?? [], thenEnvironment, conditionalReplacements, freshReceivers);
        if (instruction.elseBlock) {
          analyzeInstructions(instruction.elseBlock.instructions ?? [], elseEnvironment, conditionalReplacements, freshReceivers);
        }
        replaceEnvironment(environment, intersectEnvironments(thenEnvironment, elseEnvironment));
        continue;
      }

      if (isBracedBlock(instruction) || isIndentedBlock(instruction)) {
        analyzeInstructions(instruction.instructions ?? [], environment, conditionalReplacements, freshReceivers);
        continue;
      }

      if (isWhileLoop(instruction) || isForLoop(instruction) || isDoWhileLoop(instruction)) {
        const loopBody = instruction.body.instructions ?? [];
        const loopLocals = new Set(collectOwnedHeapLocals(loopBody, context).map(local => local.receiver));
        analyzeInstructions(loopBody, new Map(environment), true, loopLocals);
      }
    }
  };

  analyzeInstructions(fn.body.instructions ?? [], new Map());

  return replacements;
}

/**
 * Extrahiert einen direkt benannten Heapwert und seine Art aus einem Ausdruck.
 * @param expr Zu untersuchender Wertausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand mit Aliasinformationen.
 * @returns Kindbeschreibung oder `undefined` für nicht direkt verfolgbare Werte.
 */
function directHeapChild(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): { receiver: string; kind: HeapKind } | undefined {
  const receiver = directHeapValueReceiver(expr, context, state);
  if (!receiver) {
    return undefined;
  }
  const type = TYPES.typeFor(unwrapSingletonSpecExpr(expr));
  if (type.isArrayType()) {
    return { receiver, kind: 'array' };
  }
  return type.isStructType() ? { receiver, kind: 'struct' } : undefined;
}

/**
 * Kodiert ein beschreibbares Struct-Feld oder Arrayelement als stabilen abstrakten Slot.
 * @param expr Linke Seite einer Zuweisung.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Slot-Schlüssel oder `undefined` für nicht verfolgte Ziele.
 */
function heapSlotForAssignment(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const target = unwrapSingletonSpecExpr(expr);
  if (isVarRef(target)) {
    const declaration = target.ref?.ref;
    if (!declaration) {
      return undefined;
    }
    if (isStructAttDeclaration(declaration)) {
      const field = `field:${state.thisName}:${context.getStructFieldId(declaration)}`;
      return target.index ? arrayElementSlot(field, target.index, context, state) : field;
    }
    if (target.index) {
      const receiver = resolveHeapAlias(context.getVarName(declaration), state.heapAliases ?? new Map());
      return arrayElementSlot(`array:${receiver}`, target.index, context, state);
    }
    return undefined;
  }

  if (isAttSelection(target)) {
    const receiver = directHeapValueReceiver(target.receiver, context, state);
    const declaration = target.attref.ref?.ref;
    if (!receiver || !declaration) {
      return undefined;
    }
    const field = `field:${receiver}:${context.getStructFieldId(declaration)}`;
    return target.attref.index ? arrayElementSlot(field, target.attref.index, context, state) : field;
  }


  if (isIndexSelection(target)) {
    const receiver = directHeapValueReceiver(target.receiver, context, state);
    return receiver ? arrayElementSlot(`array:${receiver}`, target.index, context, state) : undefined;
  }

  return undefined;
}

/**
 * Ergänzt einen Heap-Slot-Schlüssel um den konstanten oder generierten Indexausdruck.
 * @param receiver Bereits kodierter Arrayempfänger.
 * @param index Pseudo2-Indexausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Eindeutiger Slot-Schlüssel.
 */
function arrayElementSlot(
  receiver: string,
  index: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string {
  const constant = constantIntValue(index);
  return `${receiver}:${constant ?? genExpr(index, context, state)}`;
}

/**
 * Liefert den direkten C-Empfänger eines als Array oder Struct typisierten Ausdrucks.
 * Unterstützt Variablen, `this`, Attribute und indexierte Zugriffe; Aliasnamen werden
 * auf ihr kanonisches Ziel reduziert.
 * @param expr Zu untersuchender Heapausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Direkter Empfängerausdruck oder `undefined`.
 */
function directHeapValueReceiver(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const unwrapped = unwrapSingletonSpecExpr(expr);
  const type = TYPES.typeFor(unwrapped);
  if (!type.isArrayType() && !type.isStructType()) {
    return undefined;
  }
  if (isVarRef(unwrapped) && !unwrapped.index) {
    const target = unwrapped.ref?.ref;
    return target
      ? resolveHeapAlias(context.getVarName(target), state.heapAliases ?? new Map())
      : undefined;
  }
  if (isThisExpr(unwrapped)) {
    return state.thisName;
  }
  if (isIndexSelection(unwrapped) || (isVarRef(unwrapped) && unwrapped.index) || isAttSelection(unwrapped)) {
    return genExpr(unwrapped, context, state);
  }
  return undefined;
}

/**
 * Bestimmt das besitzende Elternobjekt, in dessen Slot ein Wert geschrieben wird.
 * @param expr Zuweisungsziel.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Elternempfänger eines Feld- oder Arrayelementziels.
 */
function containmentTargetReceiver(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const target = unwrapSingletonSpecExpr(expr);
  if (isVarRef(target)) {
    const declaration = target.ref?.ref;
    if (declaration && isStructAttDeclaration(declaration)) {
      return state.thisName;
    }
    if (declaration && target.index) {
      return resolveHeapAlias(context.getVarName(declaration), state.heapAliases ?? new Map());
    }
  }
  if (isAttSelection(target)) {
    return directHeapValueReceiver(target.receiver, context, state);
  }
  if (isIndexSelection(target)) {
    return directHeapValueReceiver(target.receiver, context, state);
  }
  return undefined;
}

/**
 * Folgt einer Aliasabbildung bis zum kanonischen Ziel und bricht mögliche Zyklen sicher ab.
 * @param receiver Ausgangsempfänger.
 * @param aliases Bekannte Aliasbeziehungen.
 * @returns Letzter erreichbarer kanonischer Empfänger.
 */
function resolveHeapAlias(receiver: string, aliases: ReadonlyMap<string, string>): string {
  let current = receiver;
  const visited = new Set<string>();
  while (aliases.has(current) && !visited.has(current)) {
    visited.add(current);
    current = aliases.get(current) ?? current;
  }
  return current;
}

/**
 * Erzeugt für eine Funktion ohne explizites return die Ownership-Abschlüsse und `ps2_null()`.
 * @param context Generator-Kontext.
 * @param indent Einrückung des Funktionsrumpfs.
 * @param state Funktionszustand.
 * @returns Abschließende C-Zeilen.
 */
function generateImplicitReturn(
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): string {
  const leaks = generateOwnedHeapLeaks(undefined, context, indent, state);
  return [...leaks, `${indent}return ps2_null();`].join('\n');
}

/**
 * Übersetzt `requires`, `ensures` und `terminates` einer Funktion in VeriFast-Verträge.
 *
 * Arrayparameter und Methodenempfänger liefern automatische Heap-Prädikate. Zusätzliche
 * Empfänger werden aus Annotationen gewonnen, Aliasgleichheiten vereinigt und ein direkt
 * zurückgegebener Heapwert wird mit `result` verknüpft. Zuweisungsfreie Funktionen dürfen
 * denselben logischen Zustand in Vor- und Nachbedingung wiederverwenden.
 *
 * @param fn Funktion oder Methode mit Annotationen.
 * @param context Generator-Kontext.
 * @param indent Einrückung der Vertragszeilen.
 * @param state Generatorzustand.
 * @returns VeriFast-Vertragszeilen.
 */
function generateFunctionContracts(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string[] {
  const annotations = fn.annotations ?? [];
  const requires = annotations.filter(annotation => annotation.kind === 'requires');
  const ensures = annotations.filter(annotation => annotation.kind === 'ensures');
  const terminates = annotations.filter(annotation => annotation.kind === 'terminates');
  const automaticInputs = collectAutomaticFunctionHeapReceivers(fn, context);
  const requiredReceivers = mergeHeapReceivers(
    automaticInputs,
    collectAnnotationHeapReceivers(requires, context, state)
  );
  const ensuredReceivers = mergeHeapReceivers(
    requiredReceivers,
    collectAnnotationHeapReceivers(ensures, context, state)
  );
  const heapAliases = new Map(collectContractHeapAliases(requires, requiredReceivers, context, state));
  const returnedReceiver = collectDirectReturnedHeapReceiver(fn, context, state);
  if (returnedReceiver) {
    heapAliases.set('result', resolveHeapAlias(returnedReceiver, heapAliases));
  }
  const preservesHeapState = ![...AstUtils.streamAllContents(fn.body)].some(isAssignment);
  const requiredStates = createSpecHeapStates(requiredReceivers, 'requires', heapAliases, context, state);

  return [
    generateStatefulContractLine('requires', requires, requiredReceivers, fn, context, indent, state, heapAliases),
    generateStatefulContractLine(
      'ensures',
      ensures,
      ensuredReceivers,
      fn,
      context,
      indent,
      state,
      heapAliases,
      preservesHeapState ? requiredStates : undefined
    ),
    ...terminates.map(annotation => sourceMapped(annotation, `${indent}//@ terminates;`, state))
  ];
}

/**
 * Erkennt, ob alle return-Anweisungen denselben direkt benannten Heapempfänger zurückgeben.
 * @param fn Zu analysierende Funktion.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Gemeinsamer Empfänger oder `undefined` bei uneinheitlichen Rückgaben.
 */
function collectDirectReturnedHeapReceiver(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const returns = [...AstUtils.streamAllContents(fn.body)].filter(isReturnStmt);
  if (returns.length === 0) {
    return undefined;
  }
  const receivers = returns.map(ret => ret.retExpr
    ? directContractReceiver(ret.retExpr, context, state)
    : undefined
  );
  const first = receivers[0];
  return first && receivers.every(receiver => receiver === first) ? first : undefined;
}

/**
 * Sammelt implizit besessene Heap-Eingaben: `mythis` einer Methode und alle Arrayparameter.
 * @param fn Zu analysierende Funktion oder Methode.
 * @param context Generator-Kontext.
 * @returns Automatische Heapempfänger für Funktionsverträge.
 */
function collectAutomaticFunctionHeapReceivers(
  fn: FunctionDeclaration,
  context: Pseudo2GeneratorContext
): Array<Omit<SpecHeapState, 'stateName'>> {
  const receivers: Array<Omit<SpecHeapState, 'stateName'>> = [];
  if (isMethodDecl(fn)) {
    receivers.push({ kind: 'struct', receiver: METHOD_THIS_NAME });
  }
  for (const param of fn.params ?? []) {
    if (param.isArray) {
      receivers.push({ kind: 'array', receiver: context.getVarName(param) });
    }
  }
  return receivers;
}

/**
 * Erzeugt eine einzelne zustandsbehaftete requires- oder ensures-Zeile.
 * Heap-Prädikate werden dedupliziert, gegebenenfalls an logische Zustandsvariablen
 * gebunden und mit den übersetzten Pseudo2-Bedingungen per separierender Konjunktion verbunden.
 *
 * @param kind Art der Vertragszeile.
 * @param annotations Zugehörige Pseudo2-Annotationen.
 * @param receivers Benötigte Heapempfänger.
 * @param fallbackNode Source-Map-Knoten ohne explizite Annotation.
 * @param context Generator-Kontext.
 * @param indent Einrückung.
 * @param state Generatorzustand.
 * @param aliases Bekannte Vertragsaliase.
 * @param preservedStates Optional wiederverwendbare Zustände aus der Vorbedingung.
 * @returns Vollständige VeriFast-Vertragszeile.
 */
function generateStatefulContractLine(
  kind: 'requires' | 'ensures',
  annotations: VerificationAnnotation[],
  receivers: Array<Omit<SpecHeapState, 'stateName'>>,
  fallbackNode: AstNode,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState,
  aliases: ReadonlyMap<string, string> = new Map(),
  preservedStates?: ReadonlyMap<string, SpecHeapState>
): string {
  const heapStates = createSpecHeapStates(receivers, kind, aliases, context, state, preservedStates);
  const specState = { ...state, specHeapStates: heapStates };
  const preserved = new Set(uniqueHeapStates(preservedStates ?? new Map()).map(heapState =>
    heapStateKey(heapState.kind, `${heapState.receiver}:${heapState.stateName}`)
  ));
  const chunks = uniqueHeapStates(heapStates).map(heapState => heapStatePredicate(
    heapState,
    !preserved.has(heapStateKey(heapState.kind, `${heapState.receiver}:${heapState.stateName}`))
  ));
  const heapTypeConditions = uniqueHeapStates(heapStates).map(heapState => heapState.kind === 'array'
      ? `((ps2_model_kind(${heapState.receiver}) == ps2_array_kind) && (ps2_model_array(${heapState.receiver}) == true))`
      : `((ps2_model_kind(${heapState.receiver}) == ps2_struct_kind) && (ps2_model_struct(${heapState.receiver}) == true))`
    );
  const conditions = annotations
    .map(annotation => annotation.condition)
    .filter((condition): condition is Expr => condition !== undefined)
    .map(condition => genSpecExpr(condition, context, specState));
  const nonempty = kind === 'requires' && isFunctionDeclaration(fallbackNode)
    ? fallbackNode.params.filter(parameter => parameter.isArray).flatMap(parameter => {
      const receiver = context.getVarName(parameter);
      const heapState = getBoundHeapStateForReceiver('array', receiver, specState);
      const length = heapState ? `length(${heapState.stateName})` : `ps2_model_array_length(${receiver})`;
      const bound = [`1 <= ${length}`];
      if (parameter.len) {
        const name = context.getVarName(parameter.len);
        bound.push(`ps2_model_kind(${name}) == ps2_number_kind`, `ps2_model_integral(${name}) == true`, `ps2_model_int(${name}) == ps2_model_array_length(${receiver})`);
      }
      return bound;
    }) : [];
  const contract = [...chunks, ...heapTypeConditions, ...conditions, ...nonempty].join(' &*& ') || 'true';
  const sourceNode = annotations[0] ?? fallbackNode;
  return sourceMapped(sourceNode, `${indent}//@ ${kind} ${contract};`, state);
}

/**
 * Extrahiert Heap-Aliasbeziehungen aus `==` und `vf_same` in Vorbedingungen.
 * Nur Empfänger derselben Heapart werden vereinigt.
 * @param annotations Requires-Annotationen.
 * @param receivers Bekannte Heapempfänger und ihre Arten.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Kanonische Aliasabbildung für den Vertrag.
 */
function collectContractHeapAliases(
  annotations: VerificationAnnotation[],
  receivers: Array<Omit<SpecHeapState, 'stateName'>>,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): ReadonlyMap<string, string> {
  const kinds = new Map(receivers.map(receiver => [receiver.receiver, receiver.kind]));
  const aliases = new Map<string, string>();

  for (const annotation of annotations) {
    if (!annotation.condition) {
      continue;
    }
    for (const node of [annotation.condition, ...AstUtils.streamAllContents(annotation.condition)].filter(isEquality)) {
      let left = directContractReceiver(node.left, context, state);
      for (let index = 0; index < (node.right?.length ?? 0); index++) {
        const right = directContractReceiver(node.right[index], context, state);
        if (node.op?.[index] === '==' && left && right && kinds.get(left) === kinds.get(right)) {
          const canonicalLeft = resolveHeapAlias(left, aliases);
          aliases.set(right, canonicalLeft);
        }
        left = right;
      }
    }
    for (const node of [annotation.condition, ...AstUtils.streamAllContents(annotation.condition)].filter(isSpecPredicateExpr)) {
      if (canonicalSpecPredicateKind(node.kind) !== 'vf_same' || !node.args[0] || !node.args[1]) {
        continue;
      }
      const left = directContractReceiver(node.args[0], context, state);
      const right = directContractReceiver(node.args[1], context, state);
      if (left && right && kinds.get(left) === kinds.get(right)) {
        aliases.set(right, resolveHeapAlias(left, aliases));
      }
    }
  }

  return aliases;
}

/**
 * Erkennt in Verträgen direkt benennbare Variablen- und this-Empfänger.
 * @param expr Zu untersuchender Spezifikationsausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Empfänger oder `undefined`.
 */
function directContractReceiver(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const unwrapped = unwrapSingletonSpecExpr(expr);
  if (isVarRef(unwrapped) && !unwrapped.index) {
    return genSpecExpr(unwrapped, context, { ...state, specHeapStates: undefined });
  }
  if (isThisExpr(unwrapped)) {
    return state.thisName;
  }
  return undefined;
}

/**
 * Sammelt und vereinigt sämtliche Heapempfänger aus einer Liste von Verifikationsannotationen.
 * @param annotations Zu untersuchende Annotationen.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Eindeutige Array- und Struct-Empfänger.
 */
function collectAnnotationHeapReceivers(
  annotations: VerificationAnnotation[],
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): Array<Omit<SpecHeapState, 'stateName'>> {
  return mergeHeapReceivers(annotations.flatMap(annotation =>
    annotation.condition ? collectExprHeapReceivers(annotation.condition, context, state) : []
  ));
}

/**
 * Durchläuft einen Spezifikationsausdruck und erkennt indexierte Arrays sowie Empfänger
 * der heapbezogenen Prädikate `vf_array`, `vf_struct`, `vf_len`, `vf_elem`,
 * `vf_in_bounds` und `vf_field`.
 * @param expr Zu untersuchender Ausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Deduplizierte Heapempfänger mit optionalem AST-Ausdruck.
 */
function collectExprHeapReceivers(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): Array<Omit<SpecHeapState, 'stateName'>> {
  const receivers: Array<Omit<SpecHeapState, 'stateName'>> = [];
  const nodes = [expr, ...AstUtils.streamAllContents(expr)];
  for (const node of nodes) {
    if (isVarRef(node) && node.index) {
      const target = node.ref?.ref;
      receivers.push({
        kind: 'array',
        receiver: target ? context.getVarName(target) : '/* unresolved */'
      });
      continue;
    }

    if (isIndexSelection(node)) {
      receivers.push({
        kind: 'array',
        receiver: genSpecExpr(node.receiver, context, { ...state, specHeapStates: undefined }),
        expression: node.receiver
      });
      continue;
    }

    if (isAttSelection(node)) {
      receivers.push({
        kind: 'struct',
        receiver: genSpecExpr(node.receiver, context, { ...state, specHeapStates: undefined }),
        expression: node.receiver
      });
      if (node.attref.index) {
        receivers.push({
          kind: 'array',
          receiver: genSpecStructAttribute(node, context, { ...state, specHeapStates: undefined }),
          expression: node
        });
      }
      continue;
    }

    if (isSpecPredicateExpr(node) && node.args[0]) {
      const kind = heapKindForSpecPredicate(node.kind);
      if (kind) {
        receivers.push({
          kind,
          receiver: genSpecExpr(node.args[0], context, { ...state, specHeapStates: undefined }),
          expression: node.args[0]
        });
      }
    }
  }
  return mergeHeapReceivers(receivers);
}

/** @param kind Name eines `vf_*`-Prädikats. @returns Zugehörige Heapart oder `undefined`. */
function heapKindForSpecPredicate(kind: string): HeapKind | undefined {
  kind = canonicalSpecPredicateKind(kind);
  if (kind === 'vf_array' || kind === 'vf_len' || kind === 'vf_elem' || kind === 'vf_in_bounds') {
    return 'array';
  }
  if (kind === 'vf_struct' || kind === 'vf_field') {
    return 'struct';
  }
  return undefined;
}

/**
 * Vereinigt Empfängergruppen anhand Heapart und generiertem Empfängerausdruck.
 * @param groups Beliebig viele Empfängerlisten.
 * @returns Deduplizierte Empfänger in Einfügereihenfolge.
 */
function mergeHeapReceivers(
  ...groups: Array<Array<Omit<SpecHeapState, 'stateName'>>>
): Array<Omit<SpecHeapState, 'stateName'>> {
  const merged = new Map<string, Omit<SpecHeapState, 'stateName'>>();
  for (const receiver of groups.flat()) {
    merged.set(heapStateKey(receiver.kind, receiver.receiver), receiver);
  }
  return [...merged.values()];
}

/**
 * Bindet Heapempfänger an eindeutige logische VeriFast-Zustandsnamen.
 *
 * Aliase werden zuerst kanonisiert. Abhängige Empfängerausdrücke werden von einfachen
 * zu komplexen Ausdrücken aufgelöst, damit verschachtelte Zugriffe bereits gebundene
 * Elternzustände nutzen können. Erhaltene Zustände werden bei Bedarf wiederverwendet.
 *
 * @param receivers Zu bindende Heapempfänger.
 * @param phase Namensbestandteil für die Vertrags- oder Schleifenphase.
 * @param aliases Bekannte Aliasbeziehungen.
 * @param context Optionaler Generator-Kontext zur Ausdrucksauflösung.
 * @param generatorState Aktueller Generatorzustand.
 * @param preservedStates Optional zu übernehmende Zustandsbindungen.
 * @returns Schlüsselabbildung auf gebundene Heapzustände.
 */
function createSpecHeapStates(
  receivers: Array<Omit<SpecHeapState, 'stateName'>>,
  phase: string,
  aliases: ReadonlyMap<string, string> = new Map(),
  context?: Pseudo2GeneratorContext,
  generatorState: CGeneratorState = DEFAULT_STATE,
  preservedStates?: ReadonlyMap<string, SpecHeapState>
): ReadonlyMap<string, SpecHeapState> {
  const canonical = mergeHeapReceivers(receivers.map(receiver => ({
    ...receiver,
    receiver: resolveHeapAlias(receiver.receiver, aliases)
  })));
  const states = new Map<string, SpecHeapState>();
  canonical
    .sort((left, right) => expressionComplexity(left.expression) - expressionComplexity(right.expression))
    .forEach((receiver, index) => {
    const fallbackReceiver = receiver.receiver;
    const preserved = preservedStates?.get(heapStateKey(receiver.kind, fallbackReceiver));
    if (preserved) {
      states.set(heapStateKey(receiver.kind, preserved.receiver), preserved);
      states.set(heapStateKey(receiver.kind, fallbackReceiver), preserved);
      return;
    }
    const resolvedReceiver = receiver.expression && context
      ? receiver.kind === 'array' && isAttSelection(receiver.expression) && receiver.expression.attref.index
        ? genSpecStructAttribute(receiver.expression, context, { ...generatorState, specHeapStates: states })
        : genSpecExpr(receiver.expression, context, { ...generatorState, specHeapStates: states })
      : fallbackReceiver;
    const heapState: SpecHeapState = {
      ...receiver,
      receiver: resolvedReceiver,
      stateName: `__ps2_${receiver.kind}_${phase}_${index}`
    };
    states.set(heapStateKey(receiver.kind, resolvedReceiver), heapState);
    states.set(heapStateKey(receiver.kind, fallbackReceiver), heapState);
  });
  for (const receiver of receivers) {
    const canonicalReceiver = resolveHeapAlias(receiver.receiver, aliases);
    const heapState = states.get(heapStateKey(receiver.kind, canonicalReceiver));
    if (heapState) {
      states.set(heapStateKey(receiver.kind, receiver.receiver), heapState);
    }
  }
  return states;
}

/** @param expr Optionaler AST-Ausdruck. @returns Anzahl des Ausdrucksknotens und seiner Nachfahren. */
function expressionComplexity(expr: Expr | undefined): number {
  return expr ? 1 + [...AstUtils.streamAllContents(expr)].length : 0;
}

/** @param states Möglicherweise mehrfach indizierte Zustandsabbildung. @returns Nach Art und Empfänger eindeutige Zustände. */
function uniqueHeapStates(states: ReadonlyMap<string, SpecHeapState>): SpecHeapState[] {
  return [...new Map([...states.values()].map(state => [
    heapStateKey(state.kind, state.receiver),
    state
  ])).values()];
}

/** @param kind Heapart. @param receiver Empfängerausdruck. @returns Gemeinsamer Map-Schlüssel. */
function heapStateKey(kind: HeapKind, receiver: string): string {
  return `${kind}:${receiver}`;
}

/**
 * Formatiert das abstrakte Array- oder Struct-Prädikat eines gebundenen Zustands.
 * @param state Zu formatierender Zustand.
 * @param bindState Ob der Zustandsname mit `?` neu gebunden werden soll.
 * @returns VeriFast-Prädikatsausdruck.
 */
function heapStatePredicate(state: SpecHeapState, bindState = true): string {
  const predicate = state.kind === 'array' ? 'ps2_array_state' : 'ps2_struct_state';
  return `${predicate}(${state.receiver}, ${bindState ? '?' : ''}${state.stateName})`;
}

/**
 * Sucht rekursiv in Blöcken, Verzweigungen und Schleifen nach mindestens einer return-Anweisung.
 * @param instructions Zu untersuchende Anweisungen.
 * @returns `true`, sobald ein return vorkommt.
 */
function containsReturn(instructions: Instruction[]): boolean {
  for (const instruction of instructions) {
    if (isReturnStmt(instruction)) {
      return true;
    }
    if ((isBracedBlock(instruction) || isIndentedBlock(instruction)) && containsReturn(instruction.instructions ?? [])) {
      return true;
    }
    if (isIfStatement(instruction)) {
      if (containsReturn(instruction.thenBlock.instructions ?? [])) {
        return true;
      }
      if (instruction.elseBlock && containsReturn(instruction.elseBlock.instructions ?? [])) {
        return true;
      }
    }
    if (isWhileLoop(instruction) && containsReturn(instruction.body.instructions ?? [])) {
      return true;
    }
    if (isForLoop(instruction) && containsReturn(instruction.body.instructions ?? [])) {
      return true;
    }
    if (isDoWhileLoop(instruction) && containsReturn(instruction.body.instructions ?? [])) {
      return true;
    }
  }
  return false;
}

/**
 * Prüft konservativ, ob eine Anweisungsfolge ihren nachfolgenden Code erreichen kann.
 * @param instructions Zu untersuchende Anweisungen.
 * @returns `false`, sobald eine enthaltene Anweisung auf allen modellierten Pfaden zurückkehrt.
 */
function canCompleteNormally(instructions: Instruction[]): boolean {
  return !instructions.some(instruction => definitelyReturns(instruction));
}

/**
 * Erkennt direkte returns, vollständig zurückkehrende Blöcke und if-else-Anweisungen.
 * @param instruction Zu klassifizierende Anweisung.
 * @returns `true`, wenn die Anweisung garantiert zurückkehrt.
 */
function definitelyReturns(instruction: Instruction): boolean {
  if (isReturnStmt(instruction)) {
    return true;
  }
  if (isBracedBlock(instruction) || isIndentedBlock(instruction)) {
    return !canCompleteNormally(instruction.instructions ?? []);
  }
  if (isIfStatement(instruction) && instruction.elseBlock) {
    return !canCompleteNormally(instruction.thenBlock.instructions ?? []) &&
      !canCompleteNormally(instruction.elseBlock.instructions ?? []);
  }
  return false;
}

/**
 * Kopiert alle Funktionsparameter und impliziten Arraylängen in lokale Runtime-Werte.
 * @param fn Funktion oder Methode.
 * @param context Generator-Kontext.
 * @param indent Einrückung der erzeugten Zeilen.
 * @returns C-Zuweisungen für den Funktionsanfang.
 */
function generateParameterPrelude(fn: FunctionDeclaration, context: Pseudo2GeneratorContext, indent = '', runtime: 'contracts' | 'implementation' = 'contracts'): string[] {
  const out: string[] = [];

  for (const param of fn.params ?? []) {
    const paramName = context.getVarName(param);
    out.push(`${indent}${paramName} = ps2_copy_value(${paramName});`);
    if (param.isArray && param.len) {
      if (runtime === 'implementation') {
        out.push(`${indent}if (ps2_array_length(${paramName}) < 1) ps2_throw(ps2_string("Arrayparameter ${param.name} braucht mindestens ein Element."));`);
      } else {
        out.push(`${indent}//@ ps2_array_state_length(${paramName});`);
      }
      const lenName = context.getVarName(param.len);
      const lengthValue = runtime === 'implementation'
        ? `ps2_int(ps2_array_length(${paramName}))` : `ps2_copy_value(${lenName})`;
      out.push(`${indent}${lenName} = ${lengthValue};`);
    }
  }

  return out;
}

/**
 * Ergänzt die normalen C-Parameter einer Methode um den expliziten Empfänger.
 * @param fn Methodendeklaration.
 * @param context Generator-Kontext.
 * @returns Vollständige C-Parameterdeklarationen.
 */
function collectMethodCParams(fn: FunctionDeclaration, context: Pseudo2GeneratorContext): string[] {
  return [`Ps2Value* ${METHOD_THIS_NAME}`, ...(fn.params.length ? collectCParams(fn, context) : [])];
}

/**
 * Erzeugt C-Parameter für alle Pseudo2-Parameter und fügt nach jedem Array dessen
 * impliziten Längenparameter ein.
 * @param fn Funktion oder Methode.
 * @param context Generator-Kontext.
 * @returns Parameterdeklarationen oder `void` bei leerer Liste.
 */
function collectCParams(fn: FunctionDeclaration, context: Pseudo2GeneratorContext): string[] {
  const out: string[] = [];

  for (const param of fn.params ?? []) {
    out.push(`Ps2Value* ${context.getVarName(param)}`);
    if (param.isArray && param.len) {
      out.push(`Ps2Value* ${context.getVarName(param.len)}`);
    }
  }

  return out.length > 0 ? out : ['void'];
}

/**
 * Baut einen Funktions- oder Methodenaufruf auf und erweitert Arrayargumente automatisch
 * um ihre aktuelle Runtime-Länge. Fehlende tatsächliche Argumente werden defensiv zu null.
 * @param callee Generierter C-Name des Ziels.
 * @param formals Formale Pseudo2-Parameter.
 * @param actuals Tatsächliche Argumentausdrücke.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @param leadingArgs Voranzustellende Argumente, insbesondere der Methodenempfänger.
 * @returns Vollständiger C-Aufrufausdruck.
 */
function buildExpandedCall(
  callee: string,
  formals: ParameterDecl[] | undefined,
  actuals: Expr[] | undefined,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState,
  leadingArgs: string[] = []
): string {
  const params = formals ?? [];
  const args = actuals ?? [];
  const expandedArgs = [...leadingArgs];

  for (let i = 0; i < params.length; i++) {
    const actual = args[i];
    const actualExpr = actual ? genExpr(actual, context, state) : 'ps2_null()';
    expandedArgs.push(actualExpr);

    if (params[i].isArray && params[i].len) {
      expandedArgs.push(`ps2_int(ps2_array_length(${actualExpr}))`);
    }
  }

  return `${callee}(${expandedArgs.join(', ')})`;
}

/**
 * Erzeugt die Initialisierung einer bereits statisch deklarierten globalen C-Variable.
 * @param decl Globale Pseudo2-Variablendeklaration.
 * @param context Generator-Kontext.
 * @param indent Einrückung in main.
 * @param state Generatorzustand.
 * @returns Quellkartierter C-Initialisierungscode.
 */
function generateGlobalVarInit(
  decl: VarDecl,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  return sourceMapped(decl, generateVarDecl(decl, context, indent, { ...state, topLevel: true }), state);
}

/**
 * Hebt verschachtelte Arrayliterale und new-Ausdrücke in temporäre C-Variablen.
 * Dadurch erhalten ihre Heap-Prädikate stabile Empfänger, und neu erzeugte Werte
 * werden in die Ownership-Liste des aktuellen Blocks aufgenommen.
 *
 * @param expr Zu materialisierender Gesamtausdruck.
 * @param context Generator-Kontext.
 * @param indent Einrückung der temporären Deklarationen.
 * @param state Generatorzustand.
 * @param includeRoot Ob auch der äußerste Heapausdruck materialisiert werden soll.
 * @returns Voranzustellende C-Zeilen und der danach verwendbare Wertausdruck.
 */
function materializeNestedHeapCreations(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState,
  includeRoot: boolean
): { prelude: string[]; value: string } {
  const expressionTemps = new Map(state.expressionTemps ?? []);
  const prelude: string[] = [];
  const rootHeap = unwrapSingletonSpecExpr(expr);
  const nodes = eagerExpressionNodes(expr)
    .filter((node): node is Expr => isArrayLiteral(node) || isNewExpr(node))
    .reverse();

  for (const node of nodes) {
    if (node === rootHeap && !includeRoot) {
      continue;
    }
    const kind: HeapKind = isArrayLiteral(node) ? 'array' : 'struct';
    const tempName = context.getAnonymousVarName('__nestedHeap');
    const value = genExpr(node, context, { ...state, expressionTemps });
    prelude.push(`${indent}Ps2Value* ${tempName} = ${value};`);
    expressionTemps.set(node, tempName);
    state.ownedHeapLocals?.push({ kind, receiver: tempName });
  }

  return {
    prelude,
    value: genExpr(expr, context, { ...state, expressionTemps })
  };
}

/**
 * Übersetzt eine lokale oder globale Variablendeklaration.
 *
 * Normale Werte werden über `ps2_copy_value` übernommen. Arrayvariablen verwenden bei
 * statischer Länge einen spezialisierten Füllhelfer oder andernfalls eine verifizierbare
 * Initialisierungsschleife mit Präfixinvariante. Verschachtelte Heapkonstruktionen werden
 * vor der eigentlichen Deklaration materialisiert.
 *
 * @param decl Zu übersetzende Variablendeklaration.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns C-Deklarations- und Initialisierungscode.
 */
function generateVarDecl(decl: VarDecl, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const name = context.getVarName(decl);
  const prefix = state.topLevel ? '' : 'Ps2Value* ';
  const updates = decl.initializer
    ? materializeRuntimeUpdates(decl.initializer, context, indent, state)
    : { prelude: [] as string[], state };
  const materializedInitializer = decl.initializer
    ? materializeNestedHeapCreations(decl.initializer, context, indent, updates.state, decl.isArrayVariable)
    : { prelude: [] as string[], value: 'ps2_null()' };

  if (decl.isArrayVariable) {
    const sizeExpr = decl.size ? genExpr(decl.size, context, state) : 'ps2_int(0)';
    const initExpr = materializedInitializer.value;
    const fillArity = state.arrayFillDecls?.has(decl) ? arrayFillArityFor(decl) : undefined;
    if (fillArity !== undefined) {
      return [...updates.prelude, ...materializedInitializer.prelude, `${indent}${prefix}${name} = ${arrayFillHelperName(fillArity)}(${initExpr});`].join('\n');
    }

    const indexName = context.getAnonymousVarName('__arrInit');
    const lengthName = context.getAnonymousVarName('__arrLength');
    const initializerName = context.getAnonymousVarName('__arrValue');
    const stateName = '__ps2_array_loop_0';
    const proofIndexes = new Set(AstUtils.streamAllContents(AstUtils.findRootNode(decl))
      .filter(isVarRef)
      .filter(reference => reference.ref.ref === decl && reference.index !== undefined)
      .map(reference => constantIntValue(reference.index))
      .filter((index): index is number => index !== undefined && index >= 1));
    return [
      ...updates.prelude,
      ...materializedInitializer.prelude,
      `${indent}Ps2Value* ${initializerName} = ps2_copy_value(${initExpr});`,
      `${indent}${prefix}${name} = ps2_array_create(ps2_array_size(${sizeExpr}));`,
      `${indent}int ${lengthName} = ps2_array_length(${name});`,
      `${indent}for (int ${indexName} = 0; ${indexName} < ${lengthName}; ${indexName}++)`,
      ...generateLoopInvariants(
        [],
        context,
        indent,
        state,
        [
          `0 <= ${indexName} && ${indexName} <= ${lengthName} && ${lengthName} == length(${stateName})`,
          `take(${indexName}, ${stateName}) == ps2_repeat_value(nat_of_int(${indexName}), ${initializerName})`
        ],
        [{ kind: 'array', receiver: name }]
      ),
      `${indent}{`,
      `${indent}  ps2_array_set_zero_based(${name}, ${indexName}, ${initializerName});`,
      `${indent}  //@ ps2_repeat_update_prefix(${stateName}, ${indexName}, ${initializerName});`,
      `${indent}}`,
      // Erhaelt Inhaltsfakten fuer verwendete Indizes, ohne ungueltige Grenzen anzunehmen.
      ...[...proofIndexes].map(index => `${indent}//@ if (${index - 1} < ${lengthName}) ps2_repeat_value_nth(nat_of_int(${lengthName}), ${initializerName}, ${index - 1});`)
    ].join('\n');
  }

  return [
    ...updates.prelude,
    ...materializedInitializer.prelude,
    `${indent}${prefix}${name} = ps2_copy_value(${materializedInitializer.value});`
  ].join('\n');
}

/**
 * Übersetzt eine Zuweisung in geordnete Schritte: Heap-Lesezugriffe materialisieren,
 * eine erkannte Ownership-Ersetzung vorbereiten, das Ziel stabilisieren, schreiben und
 * anschließend erforderliche logische Zustandsfakten wiederherstellen.
 * @param assign Zu übersetzende Zuweisung.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns Mehrzeiliger C-Code der Zuweisung.
 */
function generateAssignment(assign: Assignment, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const hasUpdate = [assign.sel, assign.value, ...AstUtils.streamAllContents(assign.sel), ...AstUtils.streamAllContents(assign.value)]
    .some(node => isPrefixUpdate(node) || isPostfixUpdate(node));
  const evaluatedTarget = assign.operator !== '=' || hasUpdate
    ? materializeTargetEvaluation(assign.sel as Expr, context, indent, state)
    : { prelude: [] as string[], state };
  const orderedState = evaluatedTarget.state;
  if (assign.operator !== '=') {
    const oldValue = materializeHeapReads(assign.sel as Expr, context, indent, orderedState);
    const oldName = context.getAnonymousVarName('__oldValue');
    const updates = materializeRuntimeUpdates(assign.value, context, indent, orderedState);
    const rhs = materializeHeapReads(assign.value, context, indent, updates.state);
    const rightName = context.getAnonymousVarName('__rightValue');
    const nextName = context.getAnonymousVarName('__nextValue');
    const operator = assign.operator.slice(0, -1);
    const next = `${binaryRuntimeFunction(operator)}(${oldName}, ${rightName})`;
    const target = materializeAssignmentTarget(assign.sel as Expr, nextName, context, indent, orderedState);
    const numeric = TYPES.typeFor(assign.sel as Expr).name !== 'string';
    const overflow = state.runtimeMode === 'contracts' && state.integerOverflowChecks && numeric && ['+', '-', '*'].includes(operator)
      ? [`${indent}(void)(ps2_as_int(${oldName}) ${operator} ps2_as_int(${rightName}));`]
      : [];
    return [
      ...evaluatedTarget.prelude,
      ...oldValue.prelude,
      `${indent}Ps2Value* ${oldName} = ps2_copy_value(${oldValue.value});`,
      ...updates.prelude,
      ...rhs.prelude,
      `${indent}Ps2Value* ${rightName} = ps2_copy_value(${rhs.value});`,
      ...overflow,
      `${indent}Ps2Value* ${nextName} = ${next};`,
      ...target.prelude,
      `${indent}${target.statement};`
    ].join('\n');
  }
  const updates = materializeRuntimeUpdates(assign.value, context, indent, orderedState);
  const materialized = materializeHeapReads(assign.value, context, indent, updates.state);
  const replacement = materializeHeapReplacement(assign, context, indent, orderedState);
  const target = materializeAssignmentTarget(assign.sel as Expr, materialized.value, context, indent, orderedState);
  return [
    ...evaluatedTarget.prelude,
    ...updates.prelude,
    ...materialized.prelude,
    ...generateIntegerOverflowChecks(assign.value, context, indent, orderedState),
    ...replacement.prelude,
    ...target.prelude,
    `${indent}${target.statement};`,
    ...replacement.postlude
  ].join('\n');
}

/**
 * Wertet Empfaenger und Index eines Zuweisungsziels vor der rechten Seite aus.
 * Die AST-zu-Temp-Abbildung wird beim spaeteren Lesen und Schreiben wiederverwendet.
 */
function materializeTargetEvaluation(
  target: Expr,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): { prelude: string[]; state: CGeneratorState } {
  const expressionTemps = new Map(state.expressionTemps ?? []);
  const prelude: string[] = [];
  const orderedState = { ...state, expressionTemps };
  const capture = (expression: Expr, label: string): void => {
    if (expressionTemps.has(expression)) return;
    const read = materializeHeapReads(expression, context, indent, orderedState);
    const name = context.getAnonymousVarName(label);
    prelude.push(...read.prelude, `${indent}Ps2Value* ${name} = ps2_copy_value(${read.value});`);
    expressionTemps.set(expression, name);
  };
  if (isAttSelection(target)) {
    capture(target.receiver, '__targetReceiver');
    if (target.attref.index) capture(target.attref.index, '__targetIndex');
  } else if (isIndexSelection(target)) {
    capture(target.receiver, '__targetReceiver');
    capture(target.index, '__targetIndex');
  } else if (isVarRef(target) && target.index) {
    capture(target.index, '__targetIndex');
  }
  return { prelude, state: orderedState };
}

/**
 * Erzeugt bei aktivierter Integerprüfung native C-Ausdrücke, deren Überlauf
 * VeriFast vor dem abstrakten Runtime-Aufruf beweisen muss.
 *
 * Die Pseudo2-Runtime modelliert `+`, `-` und `*` ansonsten als abstrakte
 * `Ps2Value`-Operationen. Eine zusätzliche verworfene C-Berechnung macht deshalb
 * genau die Maschineninteger-Grenze sichtbar, ohne das Laufzeitverhalten zu ändern.
 * Die Zeile liegt innerhalb des Source-Map-Bereichs der ursprünglichen Zuweisung.
 *
 * @param expr Rechte Seite der Pseudo2-Zuweisung.
 * @param context Generator-Kontext.
 * @param indent Einrückung der erzeugten Prüfanweisung.
 * @param state Generatorzustand mit Runtime- und Vertragsmodus.
 * @returns Null oder mehrere native C-Overflowprüfungen.
 */
function generateIntegerOverflowChecks(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): string[] {
  if (state.runtimeMode !== 'contracts' || state.integerOverflowChecks !== true) {
    return [];
  }

  const unwrapped = unwrapSingletonSpecExpr(expr);
  if (
    (!isAddition(unwrapped) && !isMultiplication(unwrapped)) ||
    (unwrapped.right?.length ?? 0) === 0
  ) {
    return [];
  }

  const expressionType = TYPES.typeFor(unwrapped);
  if (expressionType.name === 'string' || expressionType.isArrayType() || expressionType.isStructType()) {
    return [];
  }

  const checks: string[] = [];
  let previous = unwrapped.left;
  for (let index = 0; index < unwrapped.right.length; index++) {
    const operator = unwrapped.op[index] ?? unwrapped.op[0];
    const right = unwrapped.right[index];
    if (operator === '+' || operator === '-' || operator === '*') {
      checks.push(
        `${indent}(void)(ps2_as_int(${genExpr(previous, context, state)}) ${operator} ps2_as_int(${genExpr(right, context, state)}));`
      );
    }
    previous = right;
  }
  return checks;
}

/**
 * Erzeugt die Ownership-Behandlung für das Überschreiben eines bereits belegten Heap-Slots.
 * Das alte Prädikat wird geleakt; bei bedingten Schleifenersetzungen bleibt Ownership
 * des neuen Empfängers über einen Runtime-Vertrag erhalten.
 * @param assignment Analysierte Zuweisung.
 * @param context Generator-Kontext.
 * @param indent Einrückung.
 * @param state Zustand mit Ersetzungsanalyse.
 * @returns Vor- und Nachspann um die eigentliche Schreiboperation.
 */
function materializeHeapReplacement(
  assignment: Assignment,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): { prelude: string[]; postlude: string[] } {
  const replacement = state.heapReplacements?.get(assignment);
  if (!replacement) {
    return { prelude: [], postlude: [] };
  }

  const oldValue = context.getAnonymousVarName('__replacedHeap');
  const predicate = replacement.kind === 'array' ? 'ps2_array_state' : 'ps2_struct_state';
  if (replacement.conditionalReceiver) {
    const preserveFunction = replacement.kind === 'array'
      ? 'ps2_preserve_array_ownership'
      : 'ps2_preserve_struct_ownership';
    return {
      prelude: [
        `${indent}Ps2Value* ${oldValue} = ${genExpr(assignment.sel as Expr, context, state)};`,
        `${indent}if (${oldValue} != ${replacement.conditionalReceiver}) {`,
        `${indent}  //@ leak ${predicate}(${oldValue}, _);`,
        `${indent}}`,
        `${indent}${preserveFunction}(${replacement.conditionalReceiver});`
      ],
      postlude: generateReplacementStateFacts(assignment, replacement.conditionalReceiver, context, indent, state)
    };
  }
  return {
    prelude: [
      `${indent}Ps2Value* ${oldValue} = ${genExpr(assignment.sel as Expr, context, state)};`,
      `${indent}//@ leak ${predicate}(${oldValue}, _);`
    ],
    postlude: replacement.replacementReceiver
      ? generateReplacementStateFacts(assignment, replacement.replacementReceiver, context, indent, state)
      : []
  };
}

/**
 * Erzeugt nach einer Struct-Feldersetzung VeriFast-Lemmas, die den aktualisierten
 * Feldwert im bereits gebundenen Struct-Zustand festhalten.
 * @param assignment Ausgeführte Zuweisung.
 * @param replacementReceiver Neuer direkter Heapempfänger.
 * @param context Generator-Kontext.
 * @param indent Einrückung.
 * @param state Generatorzustand mit gebundenen Spezifikationszuständen.
 * @returns Null oder mehrere Lemma-Aufrufe.
 */
function generateReplacementStateFacts(
  assignment: Assignment,
  replacementReceiver: string,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): string[] {
  const target = unwrapSingletonSpecExpr(assignment.sel as Expr);
  if (isAttSelection(target) && !target.attref.index) {
    const declaration = target.attref.ref?.ref;
    const heapState = getBoundHeapState('struct', target.receiver, context, state);
    if (declaration && heapState) {
      return [
        `${indent}//@ ps2_struct_field_lookup_update_same(${context.getStructFieldId(declaration)}, ${replacementReceiver}, ${heapState.stateName});`
      ];
    }
  }
  if (isVarRef(target) && !target.index) {
    const declaration = target.ref?.ref;
    const heapState = state.specHeapStates?.get(heapStateKey('struct', state.thisName));
    if (declaration && isStructAttDeclaration(declaration) && heapState) {
      return [
        `${indent}//@ ps2_struct_field_lookup_update_same(${context.getStructFieldId(declaration)}, ${replacementReceiver}, ${heapState.stateName});`
      ];
    }
  }
  return [];
}

/**
 * Stabilisiert komplexe Zuweisungsziele und erzeugt die passende Array- oder Struct-Schreiboperation.
 * Verschachtelte Attributarrays und Arrayempfänger werden zuerst in temporäre Werte gelesen.
 * @param target Linker Pseudo2-Ausdruck.
 * @param value Bereits erzeugter rechter C-Ausdruck.
 * @param context Generator-Kontext.
 * @param indent Einrückung temporärer Werte.
 * @param state Generatorzustand.
 * @returns Vorbereitungszeilen und C-Anweisung ohne Semikolon.
 */
function materializeAssignmentTarget(
  target: Expr,
  value: string,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): { prelude: string[]; statement: string } {
  if (isAttSelection(target) && target.attref.index) {
    const declaration = target.attref.ref?.ref;
    const fieldName = declaration ? context.getVarName(declaration) : '/* unresolved */';
    const fieldId = declaration ? context.getStructFieldId(declaration) : -1;
    const fieldTemp = context.getAnonymousVarName('__heapField');
    return {
      prelude: [`${indent}Ps2Value* ${fieldTemp} = ${genStructGet(genExpr(target.receiver, context, state), fieldName, fieldId)};`],
      statement: genArraySet(fieldTemp, target.attref.index, value, context, state)
    };
  }


  if (isIndexSelection(target)) {
    const receiver = materializeHeapReads(target.receiver, context, indent, state);
    return {
      prelude: receiver.prelude,
      statement: genArraySet(receiver.value, target.index, value, context, state)
    };
  }

  if (isVarRef(target) && target.index) {
    const declaration = target.ref?.ref;
    if (declaration && isStructAttDeclaration(declaration)) {
      const fieldTemp = context.getAnonymousVarName('__heapField');
      return {
        prelude: [`${indent}Ps2Value* ${fieldTemp} = ${genStructGet(state.thisName, context.getVarName(declaration), context.getStructFieldId(declaration))};`],
        statement: genArraySet(fieldTemp, target.index, value, context, state)
      };
    }
  }

  return { prelude: [], statement: genAssignmentTarget(target, value, context, state) };
}

/**
 * Hebt sämtliche verschachtelten Array- und Struct-Lesezugriffe eines Ausdrucks in
 * temporäre C-Variablen, damit jeder Runtime-Zugriff nur einmal ausgewertet wird.
 * @param expr Zu materialisierender Ausdruck.
 * @param context Generator-Kontext.
 * @param indent Einrückung.
 * @param state Generatorzustand.
 * @returns Vorbereitungszeilen und auf temporäre Werte umgeschriebener Ausdruck.
 */
function materializeHeapReads(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): { prelude: string[]; value: string } {
  const reads = eagerExpressionNodes(expr)
    .filter((node): node is Expr => isVarRef(node) && node.index !== undefined || isAttSelection(node) || isIndexSelection(node));
  const expressionTemps = new Map<AstNode, string>(state.expressionTemps ?? []);
  const prelude: string[] = [];

  for (const read of reads.reverse()) {
    if (expressionTemps.has(read)) {
      continue;
    }
    const tempName = context.getAnonymousVarName('__heapRead');
    const readState = { ...state, expressionTemps };
    const readExpression = materializeHeapReadExpression(read, context, indent, readState, prelude);
    prelude.push(`${indent}Ps2Value* ${tempName} = ${readExpression};`);
    expressionTemps.set(read, tempName);
  }

  return {
    prelude,
    value: genExpr(expr, context, { ...state, expressionTemps })
  };
}

/** Legt Updates vor der umgebenden Runtime-Operation in eigenen C-Anweisungen ab. */
function materializeRuntimeUpdates(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): { prelude: string[]; state: CGeneratorState } {
  const expressionTemps = new Map<AstNode, string>(state.expressionTemps ?? []);
  const prelude: string[] = [];
  for (const node of eagerExpressionNodes(expr)) {
    const conditionalUpdate = isConditionalExpr(node)
      && AstUtils.streamAllContents(node).some(part => isPrefixUpdate(part) || isPostfixUpdate(part));
    if (!conditionalUpdate && !isPrefixUpdate(node) && !isPostfixUpdate(node)) continue;
    const name = context.getAnonymousVarName('__update');
    prelude.push(`${indent}Ps2Value* ${name} = ${genExpr(node, context, { ...state, expressionTemps })};`);
    expressionTemps.set(node, name);
  }
  return { prelude, state: { ...state, expressionTemps } };
}

/**
 * Erzeugt einen einzelnen materialisierten Heap-Leseausdruck und legt bei einem
 * indexierten Struct-Attribut den gelesenen Feldwert zusätzlich temporär ab.
 * @param read Zu lesender AST-Ausdruck.
 * @param context Generator-Kontext.
 * @param indent Einrückung.
 * @param state Zustand mit bereits materialisierten Teilausdrücken.
 * @param prelude Veränderliche Liste zusätzlicher Vorbereitungszeilen.
 * @returns C-Ausdruck des Heapzugriffs.
 */
function materializeHeapReadExpression(
  read: Expr,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState,
  prelude: string[]
): string {
  if (isAttSelection(read) && read.attref.index) {
    const declaration = read.attref.ref?.ref;
    const fieldName = declaration ? context.getVarName(declaration) : '/* unresolved */';
    const fieldId = declaration ? context.getStructFieldId(declaration) : -1;
    const fieldTemp = context.getAnonymousVarName('__heapField');
    prelude.push(`${indent}Ps2Value* ${fieldTemp} = ${genStructGet(genExpr(read.receiver, context, state), fieldName, fieldId)};`);
    return genArrayGet(fieldTemp, read.attref.index, context, state);
  }


  if (isIndexSelection(read)) {
    return genArrayGet(genExpr(read.receiver, context, state), read.index, context, state);
  }

  if (isVarRef(read) && read.index) {
    const declaration = read.ref?.ref;
    if (declaration && isStructAttDeclaration(declaration)) {
      const fieldTemp = context.getAnonymousVarName('__heapField');
      prelude.push(`${indent}Ps2Value* ${fieldTemp} = ${genStructGet(state.thisName, context.getVarName(declaration), context.getStructFieldId(declaration))};`);
      return genArrayGet(fieldTemp, read.index, context, state);
    }
  }

  return genExpr(read, context, state);
}

/**
 * Übersetzt return, materialisiert Rückgabezugriffe und schließt alle nicht mit dem
 * Rückgabewert entweichenden lokalen Heap-Prädikate ab. Der Wert wird vor den
 * leak-Annotationen kopiert, damit seine C-Referenz stabil bleibt.
 * @param ret Zu übersetzende return-Anweisung.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Funktionszustand.
 * @returns C-Rückgabecode einschließlich Ownership-Abschluss.
 */
function generateReturnStatement(ret: ReturnStmt, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const leaks = generateOwnedHeapLeaks(ret.retExpr, context, indent, state);
  if (!ret.retExpr) {
    return [...leaks, `${indent}return ps2_null();`].join('\n');
  }

  const updates = materializeRuntimeUpdates(ret.retExpr, context, indent, state);
  const materialized = materializeHeapReads(ret.retExpr, context, indent, updates.state);
  const returnExpr = `ps2_copy_value(${materialized.value})`;
  if (leaks.length === 0) {
    return [...updates.prelude, ...materialized.prelude, `${indent}return ${returnExpr};`].join('\n');
  }

  const resultName = context.getAnonymousVarName('__return');
  return [
    ...updates.prelude,
    ...materialized.prelude,
    `${indent}Ps2Value* ${resultName} = ${returnExpr};`,
    ...leaks,
    `${indent}return ${resultName};`
  ].join('\n');
}

/**
 * Delegiert die Freigabe aller aktuell besessenen lokalen Heap-Prädikate.
 * @param returnedExpr Optionaler Rückgabeausdruck, dessen Eigentum entweichen darf.
 * @param context Generator-Kontext.
 * @param indent Einrückung.
 * @param state Generatorzustand.
 * @returns VeriFast-leak-Zeilen.
 */
function generateOwnedHeapLeaks(
  returnedExpr: Expr | undefined,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): string[] {
  return generateHeapLeaks(state.ownedHeapLocals ?? [], returnedExpr, context, indent, state);
}

/**
 * Erzeugt leak-Annotationen für besessene Heapwerte, ausgenommen der direkt oder
 * transitiv im Rückgabewert enthaltenen Objekte. Enthaltene Kinder werden nur zusammen
 * mit einem ebenfalls behandelten Elternobjekt abgeschlossen.
 * @param heaps Zu behandelnde Heapempfänger.
 * @param returnedExpr Optionaler Rückgabeausdruck.
 * @param context Generator-Kontext.
 * @param indent Einrückung.
 * @param state Zustand mit Alias- und Containmentinformationen.
 * @returns Gefilterte VeriFast-leak-Zeilen.
 */
function generateHeapLeaks(
  heaps: Array<Omit<SpecHeapState, 'stateName'>>,
  returnedExpr: Expr | undefined,
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState
): string[] {
  const returned = returnedExpr ? directSpecReceiver(returnedExpr, context, state) : undefined;
  const heapReceivers = new Set(heaps.map(heap => heap.receiver));
  return heaps
    .filter(heap => {
      if (returned && isHeapContainedBy(heap.receiver, returned, state)) {
        return false;
      }
      const parent = state.heapContainments?.get(heap.receiver);
      return returned !== undefined || !parent || heapReceivers.has(parent);
    })
    .map(heap => {
      const predicate = heap.kind === 'array' ? 'ps2_array_state' : 'ps2_struct_state';
      return `${indent}//@ leak ${predicate}(${heap.receiver}, _);`;
    });
}

/**
 * Folgt Containment- und Aliasbeziehungen, um transitiven Besitz zu prüfen.
 * @param receiver Mögliches Kindobjekt.
 * @param container Erwartetes direktes oder transitives Elternobjekt.
 * @param state Generatorzustand mit Ownership-Graph.
 * @returns `true`, wenn der Empfänger im Container enthalten ist.
 */
function isHeapContainedBy(receiver: string, container: string, state: CGeneratorState): boolean {
  let current = resolveHeapAlias(receiver, state.heapAliases ?? new Map());
  const target = resolveHeapAlias(container, state.heapAliases ?? new Map());
  const visited = new Set<string>();
  while (!visited.has(current)) {
    if (current === target) {
      return true;
    }
    visited.add(current);
    const parent = state.heapContainments?.get(current);
    if (!parent) {
      return false;
    }
    current = resolveHeapAlias(parent, state.heapAliases ?? new Map());
  }
  return false;
}

/**
 * Extrahiert einen direkt benennbaren, für Verträge geeigneten Rückgabeempfänger.
 * @param expr Zu untersuchender Ausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Kanonischer Variablen- oder this-Empfänger, sonst `undefined`.
 */
function directSpecReceiver(expr: Expr, context: Pseudo2GeneratorContext, state: CGeneratorState): string | undefined {
  const unwrapped = unwrapSingletonSpecExpr(expr);
  if (isVarRef(unwrapped) && !unwrapped.index) {
    return resolveHeapAlias(genSpecExpr(unwrapped, context, state), state.heapAliases ?? new Map());
  }
  if (isThisExpr(unwrapped)) {
    return state.thisName;
  }
  return undefined;
}

/** @returns C-Ausdrucksanweisung für ein Pseudo2-ExprStatement. */
function generateExprStatement(stmt: ExprStatement, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const updates = materializeRuntimeUpdates(stmt.expr, context, indent, state);
  return [...updates.prelude, `${indent}${genExpr(stmt.expr, context, updates.state)};`].join('\n');
}

/** @returns Runtime-Aufruf für `print` mit standardmäßigem oder explizitem Abschluss. */
function generatePrintCommand(cmd: PrintCommand, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const updates = materializeRuntimeUpdates(cmd.param, context, indent, state);
  const value = genExpr(cmd.param, context, updates.state);
  const output = cmd.ending === undefined
    ? `${indent}ps2_print(${value});`
    : `${indent}ps2_write(${value}, ${JSON.stringify(cmd.ending)});`;
  return [...updates.prelude, output].join('\n');
}

/** @returns Runtime-Aufruf von `ps2_throw` für das Pseudo2-throw-Kommando. */
function generateThrowCommand(cmd: ThrowCommand, context: Pseudo2GeneratorContext, indent = '', state = DEFAULT_STATE): string {
  const updates = materializeRuntimeUpdates(cmd.param, context, indent, state);
  return [...updates.prelude, `${indent}ps2_throw(${genExpr(cmd.param, context, updates.state)});`].join('\n');
}

/**
 * Übersetzt `@assume`, `@assert`, `@open`, `@close` und `@leak` in VeriFast-Syntax.
 * Für Assertions werden benötigte Heapzustände automatisch gebunden. Heap-Prädikate
 * in `@assume` bleiben verboten, weil eine Annahme keine Ownership erzeugen darf.
 * @param statement Zu übersetzende Verifikationsanweisung.
 * @param context Generator-Kontext.
 * @param indent Aktuelle Einrückung.
 * @param state Generatorzustand.
 * @returns VeriFast-Kommentarzeile.
 * @throws Error bei nicht unterstützter Art oder ownership-unsicherem assume.
 */
function generateVerificationStatement(
  statement: VerificationStatement,
  context: Pseudo2GeneratorContext,
  indent = '',
  state = DEFAULT_STATE
): string {
  const receivers = collectExprHeapReceivers(statement.condition, context, state);
  const phase = context.getAnonymousVarName('assert').replace(/[^a-zA-Z0-9_]/g, '_');
  const heapStates = createSpecHeapStates(receivers, phase, new Map(), context, state);
  const spec = genSpecExpr(statement.condition, context, { ...state, specHeapStates: heapStates });
  const heapChunks = uniqueHeapStates(heapStates).map(heapState => heapStatePredicate(heapState));
  const statefulSpec = [...heapChunks, spec].join(' &*& ');

  switch (statement.kind) {
    case 'assume':
      if (heapChunks.length > 0) {
        throw new Error('Heap model helpers are not supported in @assume. Establish an owned state with a function contract or loop invariant.');
      }
      return `${indent}//@ assume(${spec});`;
    case 'assert':
      return `${indent}//@ assert ${statefulSpec};`;
    case 'open':
    case 'close':
    case 'leak':
      return `${indent}//@ ${statement.kind} ${spec};`;
    default:
      throw new Error(`Unsupported VeriFast statement kind: ${statement.kind}`);
  }
}

/**
 * Übersetzt einen ausführbaren Pseudo2-Ausdruck in einen Ausdruck der C-Runtime.
 *
 * Literale werden als `Ps2Value` konstruiert, Variablen und Selektionen auf Runtime-
 * Zugriffe abgebildet, Methoden als freie Funktionen aufgerufen und Operatoren über
 * semantikerhaltende Runtime-Helfer verkettet. Bereits materialisierte AST-Knoten
 * werden durch ihren temporären Namen ersetzt. Spezifikationsausdrücke sind hier verboten.
 *
 * @param expr Zu übersetzender Pseudo2-Ausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Ausdruck mit `Ps2Value`-Semantik.
 * @throws Error bei Spezifikations- oder unbekannten Ausdruckstypen.
 */
function genExpr(expr: Expr, context: Pseudo2GeneratorContext, state = DEFAULT_STATE): string {
  const materialized = state.expressionTemps?.get(expr);
  if (materialized) return materialized;
  if (isConditionalExpr(expr)) {
    return `(ps2_condition(${genExpr(expr.condition, context, state)}) ? ${genExpr(expr.thenExpr, context, state)} : ${genExpr(expr.elseExpr, context, state)})`;
  }
  if (isIntLiteral(expr)) {
    if (fitsCInt(expr.value)) return `ps2_int(${expr.value})`;
    if (state.runtimeMode === 'contracts') {
      throw new Error('Dieses Zahlenliteral liegt außerhalb des VeriFast-Ganzzahlmodells. Verwende JavaScript oder ausführbares Runtime-C.');
    }
    return Number.isFinite(expr.value) ? `ps2_num(${cDoubleLiteral(expr.value)})` : 'ps2_undefined()';
  }
  if (isNumberLimitExpr(expr)) return `ps2_num(${expr.value === 'MAX_Number' ? 'DBL_MAX' : '-DBL_MAX'})`;
  if (isSpecConstantExpr(expr)) return `ps2_int(${expr.value})`;
  if (isBoolLiteral(expr)) return `ps2_bool(${expr.value === 'true' ? 1 : 0})`;
  if (isStringLiteral(expr)) {
    const helperName = state.stringLiteralNames?.get(expr.value);
    return helperName ? `${helperName}()` : `ps2_string(${JSON.stringify(expr.value)})`;
  }
  if (isNullLiteral(expr)) return 'ps2_null()';
  if (isUndefLiteral(expr)) return 'ps2_undefined()';
  if (isResultExpr(expr)) throw new Error('result is only supported inside VeriFast annotations.');
  if (isSpecPredicateExpr(expr)) throw new Error(`${expr.kind} is only supported inside VeriFast annotations.`);
  if (isArrayLiteral(expr)) return genArrayLiteral(expr, context, state);

  if (isNewExpr(expr)) {
    const type = expr.type?.ref;
    return type ? `${context.getStructFactoryName(type)}()` : 'ps2_null()';
  }

  if (isThisExpr(expr)) return state.thisName;
  if (isVarRef(expr)) return genVarRef(expr, context, state);
  if (isPrefixUpdate(expr) || isPostfixUpdate(expr)) {
    const target = unwrapSingletonSpecExpr(expr.target);
    if (!isVarRef(target) || target.index || !target.ref?.ref) {
      throw new Error('++ und -- erwarten eine einfache Variable.');
    }
    const operation = expr.op === '++' ? 'inc' : 'dec';
    return `ps2_${isPrefixUpdate(expr) ? 'pre' : 'post'}_${operation}(&${context.getVarName(target.ref.ref)})`;
  }
  if (isAttSelection(expr)) return genAttSelection(expr, context, state);
  if (isIndexSelection(expr)) return genArrayGet(genExpr(expr.receiver, context, state), expr.index, context, state);
  if (isMethSelection(expr)) return genMethSelectionCall(expr, context, state);
  if (isGrouping(expr)) return genExpr(expr.value, context, state);
  if (isNot(expr)) return `ps2_bool(!ps2_condition(${genExpr(expr.value, context, state)}))`;
  if (isNeg(expr)) {
    const operand = unwrapSingletonSpecExpr(expr.value);
    if (isIntLiteral(operand) && operand.value === 2147483648) return 'ps2_int(INT_MIN)';
    return `ps2_subtract(ps2_int(0), ${genExpr(expr.value, context, state)})`;
  }

  if (isOr(expr)) {
    return (expr.right?.length ?? 0) === 0
      ? genExpr(expr.left, context, state)
      : genBooleanChain(expr.left, '||', expr.right ?? [], context, state);
  }

  if (isAnd(expr)) {
    return (expr.right?.length ?? 0) === 0
      ? genExpr(expr.left, context, state)
      : genBooleanChain(expr.left, '&&', expr.right ?? [], context, state);
  }

  if (isEquality(expr)) {
    return (expr.right?.length ?? 0) === 0
      ? genExpr(expr.left, context, state)
      : genEqualityChain(expr.left, expr.op ?? [], expr.right ?? [], context, state);
  }

  if (isComparison(expr)) {
    return (expr.right?.length ?? 0) === 0
      ? genExpr(expr.left, context, state)
      : genComparisonChain(expr.left, expr.op ?? [], expr.right ?? [], context, state);
  }

  if (isAddition(expr) || isMultiplication(expr) || isExponentiation(expr)) {
    return (expr.right?.length ?? 0) === 0
      ? genExpr(expr.left, context, state)
      : genOpChain(expr.left, expr.op ?? [], expr.right ?? [], context, state);
  }

  if (isFunctionCall(expr)) {
    return genFunctionCall(expr, context, state);
  }

  throw new Error(`Unsupported expression type for C generator: ${expr.$type}`);
}

/**
 * Übersetzt einen Pseudo2-Annotationsausdruck in reine VeriFast-Logik.
 * Anders als `genExpr` entstehen keine Runtime-Aufrufe zur Ausführung, sondern Zugriffe
 * auf das abstrakte Wertmodell und gegebenenfalls gebundene Heap-Zustandslisten.
 * Direkte sowie verschachtelte Arrayindizes verwenden dieselbe 1-basierte Abbildung.
 *
 * @param expr Zu übersetzender Spezifikationsausdruck.
 * @param context Generator-Kontext.
 * @param state Zustand mit optional gebundenen Heapzuständen.
 * @returns VeriFast-Ausdruck.
 * @throws Error bei einem in Annotationen nicht unterstützten Ausdruck.
 */
function genSpecExpr(expr: Expr, context: Pseudo2GeneratorContext, state = DEFAULT_STATE): string {
  if (isConditionalExpr(expr)) {
    const integer = genNaturalIntegerSpec(expr, context, state);
    if (integer) return integer.expression;
    const condition = genSpecExpr(expr.condition, context, state);
    const test = isSpecRuntimeValue(expr.condition) ? genSpecTruthiness(condition) : condition;
    return `(${test} ? ${genSpecExpr(expr.thenExpr, context, state)} : ${genSpecExpr(expr.elseExpr, context, state)})`;
  }
  if (isStringLiteral(expr)) return expr.value;
  if (isIntLiteral(expr)) return String(expr.value);
  if (isSpecConstantExpr(expr)) return expr.value;
  if (isBoolLiteral(expr)) return expr.value;
  if (isNullLiteral(expr)) return '0';
  if (isUndefinedSpecExpr(expr) || isUndefLiteral(expr)) return '0';
  if (isResultExpr(expr)) return 'result';
  if (isSpecPredicateExpr(expr)) return genSpecPredicate(expr, context, state);
  if (isThisExpr(expr)) return state.thisName;
  if (isVarRef(expr)) {
    const target = expr.ref?.ref;
    const receiver = target ? context.getVarName(target) : '/* unresolved */';
    return expr.index
      ? genSpecArrayElementAccess(receiver, expr.index, context, state)
      : receiver;
  }
  if (isIndexSelection(expr)) {
    const receiver = genSpecExpr(expr.receiver, context, { ...state, specHeapStates: undefined });
    return genSpecArrayElementAccess(receiver, expr.index, context, state);
  }
  if (isAttSelection(expr)) {
    const value = genSpecStructAttribute(expr, context, state);
    return expr.attref.index
      ? genSpecArrayElementAccess(value, expr.attref.index, context, state)
      : value;
  }
  if (isGrouping(expr)) return `(${genSpecExpr(expr.value, context, state)})`;
  if (isNot(expr)) {
    const operand = unwrapSingletonSpecExpr(expr.value);
    return isSpecRuntimeValue(operand)
      ? `(!${genSpecTruthiness(genSpecExpr(operand, context, state))})`
      : `(!${genSpecExpr(expr.value, context, state)})`;
  }
  if (isNeg(expr)) return `(-${genSpecExpr(expr.value, context, state)})`;

  if (isOr(expr)) return genSpecRepeated(expr.left, ['||'], expr.right ?? [], context, state);
  if (isAnd(expr)) return genSpecRepeated(expr.left, expr.op ?? [], expr.right ?? [], context, state);
  if (isEquality(expr)) return genSpecEquality(expr.left, expr.op ?? [], expr.right ?? [], context, state);
  if (isComparison(expr)) return genSpecComparison(expr.left, expr.op ?? [], expr.right ?? [], context, state);
  if (isAddition(expr) || isMultiplication(expr) || isExponentiation(expr)) {
    return genSpecRepeated(expr.left, expr.op ?? [], expr.right ?? [], context, state);
  }

  throw new Error(`Unsupported VeriFast annotation expression: ${expr.$type}. Use a string literal for raw C/VeriFast specs.`);
}

/** Skalare Literalkategorien, die natürliche Pseudo2-Verträge automatisch modellieren. */
type NaturalSpecLiteral =
  | { kind: 'number'; value: number }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'string'; value: string }
  | { kind: 'null' }
  | { kind: 'undefined' };

/**
 * Übersetzt eine Gleichheitskette und vereinfacht einen einzelnen Vergleich zwischen
 * einem Runtime-Wert und einem skalaren Pseudo2-Literal.
 *
 * Dadurch wird beispielsweise `result == 5` intern zu einer Prüfung von Zahlenart,
 * Ganzzahligkeit und `ps2_model_int(result)`. Entsprechende Abbildungen existieren
 * für Boolean-, String- und Null-Literale. Explizite `vf_*`-Ausdrücke und komplexe
 * Vergleichsketten verwenden weiterhin die allgemeine Spezifikationsübersetzung.
 *
 * @param left Erster Gleichheitsoperand.
 * @param ops Gleichheitsoperatoren.
 * @param rights Nachfolgende Operanden.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns VeriFast-Ausdruck der Gleichheitsprüfung.
 */
function genSpecEquality(
  left: Expr,
  ops: string[],
  rights: Expr[],
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string {
  if (rights.length === 1) {
    const leftReceiver = genSpecExpr(left, context, { ...state, specHeapStates: undefined });
    const rightReceiver = genSpecExpr(rights[0], context, { ...state, specHeapStates: undefined });
    if (['array', 'struct'].some(kind =>
      getBoundHeapStateForReceiver(kind as HeapKind, leftReceiver, state) &&
      getBoundHeapStateForReceiver(kind as HeapKind, rightReceiver, state)
    )) {
      return `(${leftReceiver} ${specOperator(ops[0] ?? '==')} ${rightReceiver})`;
    }
    const rational = genNaturalRationalComparison(left, ops[0] ?? '==', rights[0], context, state);
    if (rational) {
      return rational;
    }
    const natural = genNaturalScalarComparison(left, ops[0] ?? '==', rights[0], context, state);
    if (natural) {
      return natural;
    }
    const integerComparison = genNaturalIntegerComparison(left, ops[0] ?? '==', rights[0], context, state);
    if (integerComparison) {
      return integerComparison;
    }
  }
  return genSpecRepeated(left, ops, rights, context, state);
}

/**
 * Übersetzt einen einzelnen numerischen Ordnungsvergleich mit natürlichem Literal.
 *
 * Ein Ausdruck wie `x < 10` projiziert `x` automatisch auf sein ganzzahliges
 * Runtime-Modell. Andere Ausdrücke und Vergleichsketten fallen auf die allgemeine
 * Übersetzung zurück.
 *
 * @param left Erster Vergleichsoperand.
 * @param ops Vergleichsoperatoren.
 * @param rights Nachfolgende Operanden.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns VeriFast-Ausdruck des Ordnungsvergleichs.
 */
function genSpecComparison(
  left: Expr,
  ops: string[],
  rights: Expr[],
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string {
  if (rights.length === 1) {
    const natural = genNaturalScalarComparison(left, ops[0] ?? '<', rights[0], context, state);
    if (natural) {
      return natural;
    }
    const integerComparison = genNaturalIntegerComparison(left, ops[0] ?? '<', rights[0], context, state);
    if (integerComparison) {
      return integerComparison;
    }
  }
  return genSpecRepeated(left, ops, rights, context, state);
}

/** Ganzzahliges VeriFast-Modell eines natürlichen Pseudo2-Spezifikationsausdrucks. */
type NaturalIntegerSpec = {
  /** Reiner mathematischer Ganzzahlausdruck für den eigentlichen Vergleich. */
  expression: string;
  /** Typ- und Ganzzahligkeitsbedingungen aller enthaltenen Runtime-Werte. */
  guards: string[];
};

/**
 * Übersetzt einen direkten arithmetischen Vergleich in das abstrakte Zahlenmodell.
 *
 * Runtime-Werte wie Parameter und `result` werden automatisch über
 * `ps2_model_int` projiziert. Damit kann Pseudo2 beispielsweise
 * `@ensures result == a*b` statt der technischeren `vf_int`-Schreibweise verwenden.
 * Die Projektion ergänzt für jeden dynamischen Operanden die notwendige Prüfung auf
 * Zahlenart und Ganzzahligkeit.
 *
 * @param left Linker Vergleichsoperand.
 * @param op Gleichheits- oder Ordnungsoperator.
 * @param right Rechter Vergleichsoperand.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Projizierter Vergleich oder `undefined` für nicht ganzzahlige Ausdrücke.
 */
function genNaturalIntegerComparison(
  left: Expr,
  op: string,
  right: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const leftInteger = genNaturalIntegerSpec(left, context, state);
  const rightInteger = genNaturalIntegerSpec(right, context, state);
  if (!leftInteger || !rightInteger) {
    return undefined;
  }

  const guards = [...new Set([...leftInteger.guards, ...rightInteger.guards])];
  if (guards.length === 0) {
    return undefined;
  }

  const comparison = `(${leftInteger.expression} ${specOperator(op)} ${rightInteger.expression})`;
  return `((${guards.join(' && ')}) && ${comparison})`;
}

/**
 * Erzeugt rekursiv einen mathematischen Ganzzahlausdruck aus natürlicher Pseudo2-Syntax.
 *
 * Unterstützt werden Literale, `INT_MAX`/`INT_MIN`, dynamische skalare Werte,
 * Gruppierungen, Negation sowie `+`, `-`, `*`, `%`, `mod` und `^`. Die allgemeine
 * Division bleibt bewusst beim expliziten Real-/Rationalmodell, da Pseudo2-Division
 * nicht grundsätzlich ganzzahlig ist.
 *
 * @param expr Zu projizierender Spezifikationsausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Ganzzahlausdruck samt Schutzbedingungen oder `undefined`.
 */
function genNaturalIntegerSpec(
  expr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): NaturalIntegerSpec | undefined {
  const unwrapped = unwrapSingletonSpecExpr(expr);
  if (isConditionalExpr(unwrapped)) {
    const left = genNaturalIntegerSpec(unwrapped.thenExpr, context, state);
    const right = genNaturalIntegerSpec(unwrapped.elseExpr, context, state);
    if (!left || !right) return undefined;
    const condition = genSpecExpr(unwrapped.condition, context, state);
    const test = isSpecRuntimeValue(unwrapped.condition) ? genSpecTruthiness(condition) : condition;
    return {
      expression: `(${test} ? ${left.expression} : ${right.expression})`,
      guards: [`(${test} ? (${left.guards.join(' && ') || 'true'}) : (${right.guards.join(' && ') || 'true'}))`]
    };
  }
  if (isIntLiteral(unwrapped)) {
    return { expression: String(unwrapped.value), guards: [] };
  }
  if (isSpecConstantExpr(unwrapped)) {
    return { expression: unwrapped.value, guards: [] };
  }
  if (isNeg(unwrapped)) {
    const value = genNaturalIntegerSpec(unwrapped.value, context, state);
    return value
      ? { expression: `(-${value.expression})`, guards: value.guards }
      : undefined;
  }
  if (isSpecPredicateExpr(unwrapped) && (
    canonicalSpecPredicateKind(unwrapped.kind) === 'vf_int' ||
    canonicalSpecPredicateKind(unwrapped.kind) === 'vf_len'
  )) {
    return { expression: genSpecExpr(unwrapped, context, state), guards: [] };
  }
  if (isSpecRuntimeValue(unwrapped)) {
    const runtimeValue = genSpecExpr(unwrapped, context, state);
    return {
      expression: `ps2_model_int(${runtimeValue})`,
      guards: [
        `ps2_model_kind(${runtimeValue}) == ps2_number_kind`,
        `ps2_model_integral(${runtimeValue}) == true`
      ]
    };
  }
  if (isAddition(unwrapped) || isMultiplication(unwrapped) || isExponentiation(unwrapped)) {
    const rights = unwrapped.right ?? [];
    const ops = unwrapped.op ?? [];
    let result = genNaturalIntegerSpec(unwrapped.left, context, state);
    if (!result) {
      return undefined;
    }

    for (let index = 0; index < rights.length; index++) {
      const operator = ops[index] ?? ops[0];
      if (!operator || operator === '/') {
        return undefined;
      }
      const right = genNaturalIntegerSpec(rights[index], context, state);
      if (!right) {
        return undefined;
      }
      result = {
        expression: operator === '^'
          ? `ps2_model_power(${result.expression}, ${right.expression})`
          : `(${result.expression} ${specOperator(operator)} ${right.expression})`,
        guards: [...result.guards, ...right.guards]
      };
    }
    return result;
  }

  return undefined;
}

/**
 * Erzeugt die automatische Modellprojektion für einen Vergleich aus Runtime-Wert
 * und Zahl-, Boolean-, String- oder Null-Literal.
 *
 * Die Reihenfolge der Operanden bleibt bei Ordnungsvergleichen erhalten. `!=`
 * negiert die vollständige typgesicherte Gleichheit, sodass ein Wert eines anderen
 * Pseudo2-Typs ebenfalls als ungleich gilt.
 *
 * @param left Linker Pseudo2-Ausdruck.
 * @param op Vergleichsoperator.
 * @param right Rechter Pseudo2-Ausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Automatisch projizierter Vergleich oder `undefined`, wenn keine sichere Abbildung möglich ist.
 */
function genNaturalScalarComparison(
  left: Expr,
  op: string,
  right: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const leftLiteral = naturalSpecLiteral(left);
  const rightLiteral = naturalSpecLiteral(right);

  if (rightLiteral && isSpecRuntimeValue(left)) {
    return genRuntimeValueLiteralComparison(left, op, rightLiteral, false, context, state);
  }
  if (leftLiteral && isSpecRuntimeValue(right)) {
    return genRuntimeValueLiteralComparison(right, op, leftLiteral, true, context, state);
  }
  return undefined;
}

/**
 * Übersetzt einen Runtime-Wertvergleich gegen ein erkanntes skalares Literal.
 *
 * @param runtimeExpr Ausdruck, der im C-Modell als `Ps2Value*` vorliegt.
 * @param op Vergleichsoperator in ursprünglicher Schreibweise.
 * @param literal Erkanntes Pseudo2-Literal.
 * @param literalOnLeft Gibt an, ob das Literal im Quelltext links stand.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Typgesicherter boolescher VeriFast-Ausdruck.
 */
function genRuntimeValueLiteralComparison(
  runtimeExpr: Expr,
  op: string,
  literal: NaturalSpecLiteral,
  literalOnLeft: boolean,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const runtimeValue = genSpecExpr(runtimeExpr, context, state);
  const equality = op === '==' || op === '!=';

  let positive: string;
  switch (literal.kind) {
    case 'number': {
      const projected = `ps2_model_int(${runtimeValue})`;
      const positiveOperator = op === '!=' ? '==' : specOperator(op);
      const comparison = literalOnLeft
        ? `${literal.value} ${positiveOperator} ${projected}`
        : `${projected} ${positiveOperator} ${literal.value}`;
      positive = `((ps2_model_kind(${runtimeValue}) == ps2_number_kind) && (ps2_model_integral(${runtimeValue}) == true) && (${comparison}))`;
      break;
    }
    case 'boolean': {
      if (!equality) {
        return undefined;
      }
      positive = `((ps2_model_kind(${runtimeValue}) == ps2_bool_kind) && (ps2_model_bool(${runtimeValue}) == ${literal.value ? 'true' : 'false'}))`;
      break;
    }
    case 'string': {
      if (!equality) {
        return undefined;
      }
      positive = `((ps2_model_kind(${runtimeValue}) == ps2_string_kind) && (ps2_model_string_content(${runtimeValue}) == ${genVeriFastStringContent(literal.value)}))`;
      break;
    }
    case 'null': {
      if (!equality) {
        return undefined;
      }
      positive = `(ps2_model_kind(${runtimeValue}) == ps2_null_kind)`;
      break;
    }
    case 'undefined': {
      if (!equality) {
        return undefined;
      }
      positive = `(ps2_model_kind(${runtimeValue}) == ps2_undefined_kind)`;
      break;
    }
  }

  return op === '!=' ? `(!${positive})` : positive;
}

/**
 * Erkennt ein gegebenenfalls gruppiertes oder negativ notiertes skalares Literal.
 *
 * @param expr Zu untersuchender Ausdruck.
 * @returns Normalisierte Literalkategorie oder `undefined`.
 */
function naturalSpecLiteral(expr: Expr): NaturalSpecLiteral | undefined {
  const unwrapped = unwrapSingletonSpecExpr(expr);
  if (isIntLiteral(unwrapped)) {
    return { kind: 'number', value: unwrapped.value };
  }
  if (isNeg(unwrapped)) {
    const value = unwrapSingletonSpecExpr(unwrapped.value);
    if (isIntLiteral(value)) {
      return { kind: 'number', value: -value.value };
    }
  }
  if (isBoolLiteral(unwrapped)) {
    return { kind: 'boolean', value: unwrapped.value === 'true' };
  }
  if (isStringLiteral(unwrapped)) {
    return { kind: 'string', value: unwrapped.value };
  }
  if (isNullLiteral(unwrapped)) {
    return { kind: 'null' };
  }
  if (isUndefinedSpecExpr(unwrapped) || isUndefLiteral(unwrapped)) {
    return { kind: 'undefined' };
  }
  return undefined;
}

/**
 * Prüft, ob ein Spezifikationsausdruck einen dynamischen Pseudo2-Runtime-Wert liefert.
 *
 * Direkte Variablen, `result`, `this`, Arrayelemente sowie die kompatiblen
 * `vf_elem`- und `vf_field`-Zugriffe werden in C als `Ps2Value*` modelliert.
 *
 * @param expr Zu klassifizierender Ausdruck.
 * @returns `true`, wenn für Literale eine `ps2_model_*`-Projektion erforderlich ist.
 */
function isSpecRuntimeValue(expr: Expr): boolean {
  const unwrapped = unwrapSingletonSpecExpr(expr);
  return isResultExpr(unwrapped)
    || isThisExpr(unwrapped)
    || isVarRef(unwrapped)
    || isIndexSelection(unwrapped)
    || isAttSelection(unwrapped)
    || (isSpecPredicateExpr(unwrapped) && (canonicalSpecPredicateKind(unwrapped.kind) === 'vf_elem' || canonicalSpecPredicateKind(unwrapped.kind) === 'vf_field'));
}

/**
 * Übersetzt eine mehrgliedrige logische, vergleichende oder arithmetische Spezifikationskette.
 * Potenzen werden schrittweise über `ps2_model_power` aufgebaut; alle anderen Operatoren
 * bleiben als geklammerte VeriFast-Ausdrücke erhalten.
 * @param left Erster Operand.
 * @param ops Operatoren zwischen den Operanden.
 * @param rights Nachfolgende Operanden.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns VeriFast-Ausdruck der gesamten Kette.
 */
function genSpecRepeated(
  left: Expr,
  ops: string[],
  rights: Expr[],
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string {
  if (rights.length === 0) {
    return genSpecExpr(left, context, state);
  }

  if (!ops.includes('^')) {
    let chain = `(${genSpecExpr(left, context, state)}`;
    for (let i = 0; i < rights.length; i++) {
      chain += ` ${specOperator(ops[i] ?? ops[0] ?? '?')} ${genSpecExpr(rights[i], context, state)}`;
    }
    return `${chain})`;
  }

  let out = genSpecExpr(left, context, state);
  for (let i = 0; i < rights.length; i++) {
    const op = ops[i] ?? ops[0] ?? '?';
    const right = genSpecExpr(rights[i], context, state);
    out = op === '^'
      ? `ps2_model_power(${out}, ${right})`
      : `(${out} ${specOperator(op)} ${right})`;
  }
  return out;
}

/** @param op Pseudo2-Operator. @returns Entsprechender VeriFast-Operator, insbesondere `%` für `mod`. */
function specOperator(op: string): string {
  if (op === 'mod') {
    return '%';
  }
  return op;
}

/**
 * Dispatcht ein eingebautes `vf_*`-Prädikat an seine modellspezifische Übersetzung.
 * @param expr Prädikatausdruck einschließlich Art und Argumenten.
 * @param context Generator-Kontext.
 * @param state Spezifikationszustand.
 * @returns Boolescher oder wertliefernder VeriFast-Ausdruck.
 * @throws Error bei einem unbekannten Prädikat.
 */
function genSpecPredicate(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  switch (canonicalSpecPredicateKind(expr.kind)) {
    case 'vf_value':
      return `(ps2_model_value(${genSingleSpecArg(expr, context, state)}) == true)`;
    case 'vf_number':
      return `(ps2_model_kind(${genSingleSpecArg(expr, context, state)}) == ps2_number_kind)`;
    case 'vf_integer':
      return genSpecInteger(expr, context, state);
    case 'vf_array':
      return genSpecHeapKind(expr, context, state, 'array');
    case 'vf_struct':
      return genSpecHeapKind(expr, context, state, 'struct');
    case 'vf_len':
      return genSpecArrayLength(expr, context, state);
    case 'vf_int':
      return `ps2_model_int(${genSingleSpecArg(expr, context, state)})`;
    case 'vf_real':
      return `ps2_model_real(${genSingleSpecArg(expr, context, state)})`;
    case 'vf_ratio':
      return genSpecRatio(expr, context, state);
    case 'vf_bool':
      return `(ps2_model_bool(${genSingleSpecArg(expr, context, state)}) == true)`;
    case 'vf_truthy':
      return genSpecTruthy(expr, context, state);
    case 'vf_string':
      return genSpecString(expr, context, state);
    case 'vf_null':
      return `(ps2_model_null(${genSingleSpecArg(expr, context, state)}) == true)`;
    case 'vf_undefined':
      return `(ps2_model_undefined(${genSingleSpecArg(expr, context, state)}) == true)`;
    case 'vf_elem':
      return genSpecArrayElement(expr, context, state);
    case 'vf_field':
      return genSpecStructField(expr, context, state);
    case 'vf_in_bounds':
      return genSpecArrayBounds(expr, context, state);
    case 'vf_same':
      return genSpecSame(expr, context, state);
    default:
      throw new Error(`Unsupported VeriFast spec helper: ${expr.kind}`);
  }
}

/**
 * Erzeugt die Modelltypprüfung für `vf_array` oder `vf_struct`.
 * @param expr Prädikatausdruck mit genau einem Wertargument.
 * @param context Generator-Kontext.
 * @param state Spezifikationszustand.
 * @param kind Erwartete Heapart.
 * @returns Konjunktion aus Modell-Kind und spezialisiertem Modellprädikat.
 */
function genSpecHeapKind(
  expr: SpecPredicateExpr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState,
  kind: HeapKind
): string {
  const value = genSingleSpecArg(expr, context, state);
  const modelKind = kind === 'array' ? 'ps2_array_kind' : 'ps2_struct_kind';
  const modelPredicate = kind === 'array' ? 'ps2_model_array' : 'ps2_model_struct';
  return `((ps2_model_kind(${value}) == ${modelKind}) && (${modelPredicate}(${value}) == true))`;
}

/**
 * Übersetzt `vf_same(a, b)` als Identität der beiden modellierten Empfänger.
 * @throws Error, wenn nicht genau zwei Argumente angegeben sind.
 */
function genSpecSame(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 2) {
    throw new Error('vf_same expects exactly two arguments.');
  }
  return `(${genSpecExpr(args[0], context, state)} == ${genSpecExpr(args[1], context, state)})`;
}

/**
 * Übersetzt `vf_integer(x)` als Zahlenart plus gesetztes Integralitätsmerkmal.
 * @returns Boolescher VeriFast-Modellausdruck.
 */
function genSpecInteger(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const value = genSingleSpecArg(expr, context, state);
  return `((ps2_model_kind(${value}) == ps2_number_kind) && (ps2_model_integral(${value}) == true))`;
}

/**
 * Übersetzt `vf_ratio(z, n)` in eine exakte reelle Division mit literalem, nichtnulligem Nenner.
 * @throws Error bei falscher Stelligkeit oder ungültigem Nenner.
 */
function genSpecRatio(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 2) {
    throw new Error('vf_ratio expects exactly two arguments.');
  }
  const denominator = unwrapSingletonSpecExpr(args[1]);
  if (!isIntLiteral(denominator) || denominator.value === 0) {
    throw new Error('vf_ratio expects a non-zero integer literal as its second argument.');
  }
  return `(real_of_int(${genSpecExpr(args[0], context, state)}) / ${denominator.value}r)`;
}

/**
 * Bildet die Pseudo2-Truthiness vollständig auf die abstrakten Modellarten von VeriFast ab.
 * Null und undefined sind falsch; bool, Zahl und String verwenden ihren Inhalt;
 * Arrays und Structs sind wahr.
 * @returns Boolescher VeriFast-Ausdruck.
 */
function genSpecTruthy(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const value = genSingleSpecArg(expr, context, state);
  return genSpecTruthiness(value);
}

/** Erkennt einen konstanten Bruch als exakte VeriFast-Realzahl. */
function naturalRationalLiteral(expr: Expr): string | undefined {
  const value = unwrapSingletonSpecExpr(expr);
  if (!isMultiplication(value) || value.op?.length !== 1 || value.op[0] !== '/' || value.right?.length !== 1) {
    return undefined;
  }
  const numerator = unwrapSingletonSpecExpr(value.left);
  const denominator = unwrapSingletonSpecExpr(value.right[0]);
  return isIntLiteral(numerator) && isIntLiteral(denominator) && denominator.value !== 0
    ? `(real_of_int(${numerator.value}) / ${denominator.value}r)`
    : undefined;
}

/** Projiziert einen direkten Vergleich mit einem konstanten Bruch auf das Real-Modell. */
function genNaturalRationalComparison(
  left: Expr,
  op: string,
  right: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string | undefined {
  const rightRatio = naturalRationalLiteral(right);
  const leftRatio = naturalRationalLiteral(left);
  const runtimeExpr = rightRatio && isSpecRuntimeValue(left) ? left : leftRatio && isSpecRuntimeValue(right) ? right : undefined;
  const ratio = rightRatio ?? leftRatio;
  if (!runtimeExpr || !ratio) {
    return undefined;
  }
  const runtime = genSpecExpr(runtimeExpr, context, state);
  const comparison = rightRatio
    ? `ps2_model_real(${runtime}) ${specOperator(op === '!=' ? '==' : op)} ${ratio}`
    : `${ratio} ${specOperator(op === '!=' ? '==' : op)} ps2_model_real(${runtime})`;
  const positive = `((ps2_model_kind(${runtime}) == ps2_number_kind) && (${comparison}))`;
  return op === '!=' ? `(!${positive})` : positive;
}

/** Interne Wahrheitswert-Projektion fuer ein direktes `!x` in Annotationen. */
function genSpecTruthiness(value: string): string {
  return `(ps2_model_kind(${value}) == ps2_undefined_kind || ps2_model_kind(${value}) == ps2_null_kind ? false : ps2_model_kind(${value}) == ps2_bool_kind ? ps2_model_bool(${value}) : ps2_model_kind(${value}) == ps2_number_kind ? ps2_model_real(${value}) != 0 : ps2_model_kind(${value}) == ps2_string_kind ? ps2_model_string_content(${value}) != nil : true)`;
}

/**
 * Übersetzt `vf_string(x)` als Stringtypprüfung und optional `vf_string(x, "text")`
 * zusätzlich als exakte Gleichheit der Codepoint-Liste.
 * @throws Error bei falscher Stelligkeit oder nichtliteralem erwartetem Inhalt.
 */
function genSpecString(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 1 && args.length !== 2) {
    throw new Error('vf_string expects one or two arguments.');
  }

  const value = genSpecExpr(args[0], context, state);
  const typeFact = `(ps2_model_string(${value}) == true)`;
  if (args.length === 1) {
    return typeFact;
  }

  const expected = unwrapSingletonSpecExpr(args[1]);
  if (!isStringLiteral(expected)) {
    throw new Error('vf_string expects a string literal as its second argument.');
  }
  return `(${typeFact} && (ps2_model_string_content(${value}) == ${genVeriFastStringContent(expected.value)}))`;
}

/**
 * Prüft die gemeinsame Einstelligkeit einfacher `vf_*`-Prädikate und übersetzt ihr Argument.
 * @param expr Einstelliger Prädikatausdruck.
 * @param context Generator-Kontext.
 * @param state Spezifikationszustand.
 * @returns Übersetztes einziges Argument.
 * @throws Error bei abweichender Argumentanzahl.
 */
function genSingleSpecArg(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 1) {
    throw new Error(`${expr.kind} expects exactly one argument.`);
  }
  return genSpecExpr(args[0], context, state);
}

/**
 * Ermittelt den gebundenen Heapzustand für einen AST-Empfängerausdruck.
 * @param kind Erwartete Heapart.
 * @param receiverExpr Empfängerausdruck.
 * @param context Generator-Kontext.
 * @param state Spezifikationszustand.
 * @returns Passender Zustand oder `undefined`.
 */
function getBoundHeapState(
  kind: HeapKind,
  receiverExpr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): SpecHeapState | undefined {
  const receiver = genSpecExpr(receiverExpr, context, { ...state, specHeapStates: undefined });
  return getBoundHeapStateForReceiver(kind, receiver, state);
}

/**
 * Schlägt einen gebundenen Heapzustand direkt über Art und bereits erzeugten Empfänger nach.
 * @param kind Erwartete Heapart.
 * @param receiver C-/VeriFast-Empfängerausdruck.
 * @param state Spezifikationszustand.
 * @returns Passender Zustand oder `undefined`.
 */
function getBoundHeapStateForReceiver(
  kind: HeapKind,
  receiver: string,
  state: CGeneratorState
): SpecHeapState | undefined {
  return state.specHeapStates?.get(heapStateKey(kind, receiver));
}

/**
 * Übersetzt `vf_len(array)` über die Länge der gebundenen Zustandsliste oder als
 * abstrakten Modellzugriff, wenn noch kein Ownership-Prädikat vorliegt.
 * @throws Error bei falscher Stelligkeit.
 */
function genSpecArrayLength(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 1) {
    throw new Error('vf_len expects exactly one argument.');
  }
  const heapState = getBoundHeapState('array', args[0], context, state);
  return heapState
    ? `length(${heapState.stateName})`
    : `ps2_model_array_length(${genSpecExpr(args[0], context, state)})`;
}

/**
 * Übersetzt `vf_elem(array, index)` über die gemeinsame natürliche Arrayzugriffsabbildung.
 * @throws Error bei falscher Stelligkeit.
 */
function genSpecArrayElement(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 2) {
    throw new Error('vf_elem expects exactly two arguments.');
  }

  const receiver = genSpecExpr(args[0], context, { ...state, specHeapStates: undefined });
  return genSpecArrayElementAccess(receiver, args[1], context, state);
}

/**
 * Übersetzt einen 1-basierten Pseudo2-Arrayzugriff in das VeriFast-Modell.
 *
 * Ist für den Empfänger ein Heap-Prädikat gebunden, wird direkt aus dessen
 * Zustandsliste gelesen. Ohne gebundenen Zustand bleibt der abstrakte
 * Fixpunktzugriff erhalten. Diese gemeinsame Abbildung wird sowohl für
 * `vf_elem(A, i)` als auch für die natürliche Schreibweise `A[i]` genutzt.
 *
 * @param receiver Bereits übersetzter Arrayempfänger.
 * @param indexExpr Einsbasierter Pseudo2-Index.
 * @param context Generator-Kontext.
 * @param state Spezifikationszustand.
 * @returns Zugriff auf die Zustandsliste oder das abstrakte Arraymodell.
 */
function genSpecArrayElementAccess(
  receiver: string,
  indexExpr: Expr,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string {
  const heapState = getBoundHeapStateForReceiver('array', receiver, state);
  const index = genSpecIndexExpr(indexExpr, context, state);
  return heapState
    ? `nth(${index} - 1, ${heapState.stateName})`
    : `ps2_model_array_item(${receiver}, ${index})`;
}

/**
 * Übersetzt `vf_in_bounds(array, index)` als einsbasierte Bereichsprüfung gegen
 * gebundene Zustandslistenlänge oder abstrakte Modelllänge.
 * @throws Error bei falscher Stelligkeit.
 */
function genSpecArrayBounds(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 2) {
    throw new Error('vf_in_bounds expects exactly two arguments.');
  }

  const array = genSpecExpr(args[0], context, state);
  const index = genSpecIndexExpr(args[1], context, state);
  const heapState = getBoundHeapState('array', args[0], context, state);
  const length = heapState ? `length(${heapState.stateName})` : `ps2_model_array_length(${array})`;
  return `((1 <= ${index}) && (${index} <= ${length}))`;
}

/**
 * Übersetzt einen Pseudo2-Index in eine VeriFast-Ganzzahl. Literale und `vf_int`
 * bleiben direkt, andere Werte werden über `ps2_model_int` projiziert.
 * @param expr Indexausdruck.
 * @param context Generator-Kontext.
 * @param state Spezifikationszustand.
 * @returns Ganzzahliger VeriFast-Ausdruck.
 */
function genSpecIndexExpr(expr: Expr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const unwrapped = unwrapSingletonSpecExpr(expr);
  if (isIntLiteral(unwrapped)) {
    return String(unwrapped.value);
  }
  if (isSpecPredicateExpr(unwrapped) && canonicalSpecPredicateKind(unwrapped.kind) === 'vf_int') {
    return genSpecExpr(unwrapped, context, state);
  }

  return `ps2_model_int(${genSpecExpr(expr, context, state)})`;
}

/**
 * Übersetzt `vf_field(receiver, "name")` in einen Zugriff auf den gebundenen
 * Struct-Zustand oder das abstrakte Struct-Modell.
 * @throws Error bei falscher Stelligkeit, nichtliteralem oder nicht auflösbarem Feldnamen.
 */
function genSpecStructField(expr: SpecPredicateExpr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const args = expr.args ?? [];
  if (args.length !== 2) {
    throw new Error('vf_field expects exactly two arguments.');
  }
  const fieldNameExpr = unwrapSingletonSpecExpr(args[1]);
  if (!isStringLiteral(fieldNameExpr)) {
    throw new Error('vf_field expects a string literal field name as its second argument.');
  }
  const field = resolveSpecStructField(args[0], fieldNameExpr.value, context);
  if (!field) {
    throw new Error(`vf_field could not resolve struct field '${fieldNameExpr.value}'. Use a receiver with a concrete struct type or a unique field name.`);
  }

  const fieldId = context.getStructFieldId(field);
  const heapState = getBoundHeapState('struct', args[0], context, state);
  return heapState
    ? `ps2_struct_field_lookup(${fieldId}, ${heapState.stateName})`
    : `ps2_model_struct_field(${genSpecExpr(args[0], context, state)}, ${fieldId})`;
}

/** Übersetzt einen direkten Pseudo2-Feldzugriff innerhalb einer Annotation. */
function genSpecStructAttribute(
  expr: AttSelection,
  context: Pseudo2GeneratorContext,
  state: CGeneratorState
): string {
  const field = expr.attref.ref?.ref;
  if (!field) {
    throw new Error('Unresolved struct attribute in VeriFast annotation.');
  }
  const fieldId = context.getStructFieldId(field);
  const heapState = getBoundHeapState('struct', expr.receiver, context, state);
  return heapState
    ? `ps2_struct_field_lookup(${fieldId}, ${heapState.stateName})`
    : `ps2_model_struct_field(${genSpecExpr(expr.receiver, context, state)}, ${fieldId})`;
}

/**
 * Löst einen Feldnamen bevorzugt im statisch bekannten Empfänger-Struct auf und fällt
 * nur bei fehlender Typinformation auf einen global eindeutigen Quellfeldnamen zurück.
 * @param receiver Struct-Empfängerausdruck.
 * @param fieldName Feldname aus der Pseudo2-Annotation.
 * @param context Generator-Kontext.
 * @returns Aufgelöste Struct-Attributdeklaration oder `undefined`.
 */
function resolveSpecStructField(
  receiver: Expr,
  fieldName: string,
  context: Pseudo2GeneratorContext
) {
  const structName = structNameForSpecReceiver(receiver);
  if (structName) {
    const field = context.getStructFieldByStructNameAndSourceName(structName, fieldName);
    if (field) {
      return field;
    }
  }

  return context.getUniqueStructFieldBySourceName(fieldName);
}

/**
 * Bestimmt den Struct-Namen eines Spezifikationsempfängers aus seinem Typ oder, bei
 * `result`, aus den Rückgabeausdrücken der umgebenden Funktion.
 * @param receiver Zu untersuchender Empfänger.
 * @returns Struct-Quellname oder `undefined`.
 */
function structNameForSpecReceiver(receiver: Expr): string | undefined {
  const unwrapped = unwrapSingletonSpecExpr(receiver);
  if (isResultExpr(unwrapped)) {
    return structNameForEnclosingFunctionResult(unwrapped);
  }

  const receiverType = TYPES.typeFor(receiver);
  return receiverType.isStructType() && receiverType.name ? receiverType.name : undefined;
}

/**
 * Inferiert den Struct-Typ von `result`, indem die wertliefernden returns der
 * umgebenden Funktion nach einem benannten Struct-Typ durchsucht werden.
 * @param expr Result-Ausdruck innerhalb einer Funktionsannotation.
 * @returns Erster gefundener Struct-Name oder `undefined`.
 */
function structNameForEnclosingFunctionResult(expr: Expr): string | undefined {
  const fn = AstUtils.getContainerOfType(expr, isFunctionDeclaration);
  if (!fn) {
    return undefined;
  }

  for (const node of AstUtils.streamAllContents(fn)) {
    if (!isReturnStmt(node) || !node.retExpr) {
      continue;
    }
    const type = TYPES.typeFor(node.retExpr);
    if (type.isStructType() && type.name) {
      return type.name;
    }
  }

  return undefined;
}

/**
 * Entfernt rekursiv Gruppierungen und operatorische AST-Hüllen ohne rechten Operanden.
 * @param expr Zu reduzierender Ausdruck.
 * @returns Semantischer Kernausdruck.
 */
function unwrapSingletonSpecExpr(expr: Expr): Expr {
  if ((isOr(expr) || isAnd(expr) || isEquality(expr) || isComparison(expr) || isAddition(expr) || isMultiplication(expr) || isExponentiation(expr)) && (expr.right?.length ?? 0) === 0) {
    return unwrapSingletonSpecExpr(expr.left);
  }
  if (isGrouping(expr)) {
    return unwrapSingletonSpecExpr(expr.value);
  }
  return expr;
}

/**
 * Erzeugt einen globalen Funktionsaufruf mit automatisch ergänzten Arraylängen.
 * @param expr Funktionsaufruf.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Aufrufausdruck.
 */
function genFunctionCall(expr: FunctionCall, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const target = expr.f?.ref;
  const fnName = target ? context.getFunctionName(target) : 'ps2_null';
  return buildExpandedCall(fnName, target?.params, expr.params ?? [], context, state);
}

/**
 * Erzeugt einen Methodenaufruf als freien C-Funktionsaufruf mit Empfänger als erstem Argument.
 * @param expr Methodenselektion.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Aufrufausdruck einschließlich impliziter Arraylängen.
 */
function genMethSelectionCall(expr: MethSelection, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const receiver = genExpr(expr.receiver, context, state);
  const target = expr.methref.f?.ref;
  const methName = target ? context.getFunctionName(target) : 'ps2_null';
  return buildExpandedCall(methName, target?.params, expr.methref.params ?? [], context, state, [receiver]);
}

/**
 * Erzeugt den aritätsspezifischen C-Helferaufruf für ein Arrayliteral.
 * @param expr Arrayliteral.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Ausdruck des konstruierten Arrays.
 */
function genArrayLiteral(expr: ArrayLiteral, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const elems = (expr.elems ?? []).map(elem => genExpr(elem, context, state));
  return `${arrayLiteralHelperName(elems.length)}(${elems.join(', ')})`;
}

/**
 * Übersetzt eine Variablenreferenz, einen impliziten this-Feldzugriff und optionale Arrayindizes.
 * @param expr Variablenreferenz.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Leseausdruck.
 */
function genVarRef(expr: VarRef, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const target = expr.ref?.ref;
  const name = target ? context.getVarName(target) : '/* unresolved */';

  if (target && isStructAttDeclaration(target)) {
    const attribute = genStructGet(state.thisName, name, context.getStructFieldId(target));
    return expr.index ? genArrayGet(attribute, expr.index, context, state) : attribute;
  }

  return expr.index ? genArrayGet(name, expr.index, context, state) : name;
}

/**
 * Übersetzt eine explizite Struct-Attributselektion und einen optionalen Feldarrayindex.
 * @param expr Attributselektion.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Runtime-Leseausdruck.
 */
function genAttSelection(expr: AttSelection, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const receiver = genExpr(expr.receiver, context, state);
  const target = expr.attref.ref?.ref;
  const attName = target ? context.getVarName(target) : '/* unresolved */';
  const attribute = target ? genStructGet(receiver, attName, context.getStructFieldId(target)) : genStructGet(receiver, attName, -1);
  return expr.attref.index ? genArrayGet(attribute, expr.attref.index, context, state) : attribute;
}

/**
 * Erzeugt die direkte Schreiboperation für Variable, implizites oder explizites
 * Struct-Feld sowie Arrayelement.
 * @param target Zuweisungsziel.
 * @param value Rechter C-Wertausdruck.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns C-Ausdruck ohne abschließendes Semikolon.
 * @throws Error bei einem nicht unterstützten Zieltyp.
 */
function genAssignmentTarget(target: Expr, value: string, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  if (isVarRef(target)) {
    const decl = target.ref?.ref;
    const name = decl ? context.getVarName(decl) : '/* unresolved */';

    if (decl && isStructAttDeclaration(decl)) {
      if (target.index) {
        return genArraySet(genStructGet(state.thisName, name, context.getStructFieldId(decl)), target.index, value, context, state);
      }
      return genStructSet(state.thisName, name, context.getStructFieldId(decl), value);
    }

    if (target.index) {
      return genArraySet(name, target.index, value, context, state);
    }

    return `${name} = ps2_copy_value(${value})`;
  }

  if (isAttSelection(target)) {
    const receiver = genExpr(target.receiver, context, state);
    const decl = target.attref.ref?.ref;
    const attName = decl ? context.getVarName(decl) : '/* unresolved */';
    const fieldId = decl ? context.getStructFieldId(decl) : -1;

    if (target.attref.index) {
      return genArraySet(genStructGet(receiver, attName, fieldId), target.attref.index, value, context, state);
    }
    return genStructSet(receiver, attName, fieldId, value);
  }


  if (isIndexSelection(target)) {
    return genArraySet(genExpr(target.receiver, context, state), target.index, value, context, state);
  }

  throw new Error(`Unsupported assignment target for C generator: ${target.$type}`);
}

/** @returns C-Runtime-Aufruf für einen einsbasierten Array-Lesezugriff. */
function genArrayGet(array: string, index: Expr, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  return `ps2_array_get(${array}, ${genExpr(index, context, state)})`;
}

/** @returns C-Runtime-Aufruf für einen einsbasierten Array-Schreibzugriff. */
function genArraySet(array: string, index: Expr, value: string, context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  return `ps2_array_set(${array}, ${genExpr(index, context, state)}, ${value})`;
}

/** @returns Modellgestützter C-Runtime-Aufruf zum Lesen eines Struct-Feldes. */
function genStructGet(receiver: string, field: string, fieldId: number): string {
  return `ps2_struct_get_model(${receiver}, ${JSON.stringify(field)}, ${fieldId})`;
}

/** @returns Modellgestützter C-Runtime-Aufruf zum Schreiben eines Struct-Feldes. */
function genStructSet(receiver: string, field: string, fieldId: number, value: string): string {
  return `ps2_struct_set_model(${receiver}, ${JSON.stringify(field)}, ${fieldId}, ${value})`;
}

/**
 * Erzeugt VeriFast-Invarianten und decreases-Klauseln einer Schleife.
 *
 * Explizite Annotationen werden mit automatisch gebundenen Heap-Prädikaten,
 * generatorinternen Zusatzinvarianten und bei globalem Kontrollfluss mit den
 * points-to-Prädikaten globaler Variablen kombiniert.
 *
 * @param annotations Pseudo2-Schleifenannotationen.
 * @param context Generator-Kontext.
 * @param indent Einrückung der Schleife.
 * @param state Generatorzustand.
 * @param additionalInvariants Interne zusätzliche logische Bedingungen.
 * @param additionalHeapReceivers Interne zusätzliche Heapempfänger.
 * @returns VeriFast-invariant- und decreases-Zeilen.
 */
function generateLoopInvariants(
  annotations: LoopAnnotation[],
  context: Pseudo2GeneratorContext,
  indent: string,
  state: CGeneratorState,
  additionalInvariants: string[] = [],
  additionalHeapReceivers: Array<Omit<SpecHeapState, 'stateName'>> = []
): string[] {
  const invariantAnnotations = annotations.filter(annotation => annotation.kind === 'invariant');
  const decreasesAnnotations = annotations.filter(annotation => annotation.kind === 'decreases');
  const heapStates = createLoopSpecHeapStates(annotations, context, state, additionalHeapReceivers);
  const specState = { ...state, specHeapStates: heapStates };
  const generatedInvariant = state.topLevel && state.globalNames.length > 0
    ? state.globalNames.map(name => `${name} |-> _`).join(' &*& ')
    : 'true';
  const invariants = [
    ...uniqueHeapStates(heapStates).map(heapState => heapStatePredicate(heapState)),
    ...uniqueHeapStates(heapStates).map(heapState => heapState.kind === 'array'
      ? `ps2_model_kind(${heapState.receiver}) == ps2_array_kind && ps2_model_array(${heapState.receiver}) == true`
      : `ps2_model_kind(${heapState.receiver}) == ps2_struct_kind && ps2_model_struct(${heapState.receiver}) == true`),
    ...invariantAnnotations.map(annotation => genSpecExpr(annotation.condition, context, specState)),
    ...additionalInvariants,
    generatedInvariant
  ];
  const combined = invariants.length > 1
    ? invariants.map(invariant => `(${invariant})`).join(' &*& ')
    : invariants[0] ?? 'true';
  const invariantLine = `${indent}  //@ invariant ${combined};`;
  const invariantOutput = invariantAnnotations[0]
    ? [sourceMapped(invariantAnnotations[0], invariantLine, state)]
    : [invariantLine];
  const decreasesOutput = decreasesAnnotations.map(annotation =>
    sourceMapped(annotation, `${indent}  //@ decreases ${genSpecExpr(annotation.condition, context, specState)};`, state)
  );

  return [...invariantOutput, ...decreasesOutput];
}

/**
 * Erzeugt eine Zustandskopie mit den für eine Schleife gebundenen Heapzuständen.
 * @param annotations Schleifenannotationen.
 * @param context Generator-Kontext.
 * @param state Ausgangszustand.
 * @param additionalHeapReceivers Zusätzliche interne Empfänger.
 * @returns Erweiterter Generatorzustand.
 */
function withLoopSpecHeapStates(
  annotations: LoopAnnotation[],
  context: Pseudo2GeneratorContext,
  state: CGeneratorState,
  additionalHeapReceivers: Array<Omit<SpecHeapState, 'stateName'>> = []
): CGeneratorState {
  return {
    ...state,
    specHeapStates: createLoopSpecHeapStates(annotations, context, state, additionalHeapReceivers)
  };
}

/**
 * Sammelt Heapempfänger aus Schleifeninvarianten und bindet sie an logische `loop`-Zustände.
 * @param annotations Schleifenannotationen.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @param additionalHeapReceivers Zusätzliche interne Empfänger.
 * @returns Gebundene Schleifen-Heapzustände.
 */
function createLoopSpecHeapStates(
  annotations: LoopAnnotation[],
  context: Pseudo2GeneratorContext,
  state: CGeneratorState,
  additionalHeapReceivers: Array<Omit<SpecHeapState, 'stateName'>> = []
): ReadonlyMap<string, SpecHeapState> {
  const invariantAnnotations = annotations.filter(annotation => annotation.kind === 'invariant');
  const heapReceivers = mergeHeapReceivers(
    additionalHeapReceivers,
    invariantAnnotations.flatMap(annotation => collectExprHeapReceivers(annotation.condition, context, state))
  );
  return createSpecHeapStates(heapReceivers, 'loop', new Map(), context, state);
}

/**
 * Übersetzt eine boolesche Operandenfolge mit Runtime-Truthiness und kapselt das Ergebnis als Ps2Value.
 * @param left Erster Operand.
 * @param op Logischer C-Operator.
 * @param rights Weitere Operanden.
 * @param context Generator-Kontext.
 * @param state Generatorzustand.
 * @returns Boolescher Runtime-Wert.
 */
function genBooleanChain(left: Expr, op: '&&' | '||', rights: Expr[], context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const parts = [left, ...rights].map(expr => `ps2_condition(${genExpr(expr, context, state)})`);
  return `ps2_bool(${parts.join(` ${op} `)})`;
}

/**
 * Übersetzt verkettete Gleichheitsvergleiche paarweise über `ps2_equals` und verknüpft sie mit UND.
 * @returns Boolescher Runtime-Wert der gesamten Vergleichskette.
 */
function genEqualityChain(left: Expr, ops: string[], rights: Expr[], context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const parts: string[] = [];
  let previous = left;

  for (let i = 0; i < rights.length; i++) {
    const op = ops[i] === '!=' ? '!' : '';
    parts.push(`${op}ps2_equals(${genExpr(previous, context, state)}, ${genExpr(rights[i], context, state)})`);
    previous = rights[i];
  }

  return `ps2_bool(${parts.join(' && ')})`;
}

/**
 * Übersetzt verkettete Ordnungsvergleiche paarweise über die passende Runtime-Funktion.
 * @returns Boolescher Runtime-Wert der gesamten Vergleichskette.
 */
function genComparisonChain(left: Expr, ops: string[], rights: Expr[], context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  const parts: string[] = [];
  let previous = left;

  for (let i = 0; i < rights.length; i++) {
    parts.push(`${comparisonRuntimeFunction(ops[i] ?? '<')}(${genExpr(previous, context, state)}, ${genExpr(rights[i], context, state)})`);
    previous = rights[i];
  }

  return `ps2_bool(${parts.join(' && ')})`;
}

/**
 * Faltet eine arithmetische Operatorfolge linksassoziativ in Runtime-Aufrufe.
 * Divisionen durch bekannte Ganzzahlliterale verwenden ihren präziseren Spezialhelfer.
 * @returns C-Ausdruck des gefalteten Runtime-Werts.
 */
function genOpChain(left: Expr, ops: string[], rights: Expr[], context: Pseudo2GeneratorContext, state: CGeneratorState): string {
  let out = genExpr(left, context, state);

  for (let i = 0; i < rights.length; i++) {
    const op = ops[i] ?? '+';
    const right = unwrapSingletonSpecExpr(rights[i]);
    const literalDivision = op === '/' && isIntLiteral(right)
      ? state.divisionLiteralNames?.get(right.value)
      : undefined;
    out = literalDivision
      ? `${literalDivision}(${out})`
      : `${binaryRuntimeFunction(op)}(${out}, ${genExpr(rights[i], context, state)})`;
  }

  return out;
}

/**
 * Ordnet einen arithmetischen Pseudo2-Operator seiner C-Runtime-Funktion zu.
 * @param op Pseudo2-Operator.
 * @returns Name der Runtime-Funktion.
 * @throws Error bei einem unbekannten Operator.
 */
function binaryRuntimeFunction(op: string): string {
  switch (op) {
    case '+': return 'ps2_add';
    case '-': return 'ps2_subtract';
    case '*': return 'ps2_multiply';
    case '/': return 'ps2_divide';
    case '%':
    case 'mod': return 'ps2_modulo';
    case '^': return 'ps2_power';
    default: throw new Error(`Unsupported binary operator for C generator: ${op}`);
  }
}

/**
 * Ordnet einen ordnenden Pseudo2-Vergleich seiner C-Runtime-Funktion zu.
 * @param op Vergleichsoperator.
 * @returns Name der Runtime-Funktion.
 * @throws Error bei einem unbekannten Operator.
 */
function comparisonRuntimeFunction(op: string): string {
  switch (op) {
    case '<': return 'ps2_less';
    case '<=': return 'ps2_less_equal';
    case '>': return 'ps2_greater';
    case '>=': return 'ps2_greater_equal';
    default: throw new Error(`Unsupported comparison operator for C generator: ${op}`);
  }
}
