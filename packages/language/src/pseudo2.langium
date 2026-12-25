/**
 * @file pseudo2.langium
 * @brief Definiert konkrete Syntax, AST-Struktur und Operatorpräzedenz der Pseudo2-Sprache.
 *
 * Die Grammatik unterstützt eingerückte und geklammerte Blöcke, Variablen, Arrays,
 * Structs, Funktionen, Methoden, Kontrollfluss, Ausdrücke sowie die in Pseudo2
 * eingebettete Annotationssyntax für VeriFast.
 *
 * @author Abdul
 */
grammar Pseudo2

import './pseudo2-verifast'

// ======================================================
// Program structure
// ======================================================

/**
 * Einstiegspunkt eines Pseudo2-Dokuments.
 * Ein Programm besteht aus einer beliebig langen Folge globaler oder ausführbarer Anweisungen.
 */
entry Program:
  instructions+=Instruction*;

/** Vereinigt zusammengesetzte und einfache Anweisungen zum gemeinsamen Instruction-AST-Typ. */
Instruction:
    CompoundInstruction
  | SimpleStatement
;

/** Fasst Anweisungen mit eigenem Block oder verschachtelter Struktur zusammen. */
CompoundInstruction:
    Block
  | IfStatement
  | WhileLoop
  | ForLoop
  | DoWhileLoop
  | FunctionDeclaration
;

/** Fasst deklarative und direkt ausführbare Einzelanweisungen ohne eigenen Folgeblock zusammen. */
SimpleStatement:
    ImportDeclaration
  | VarDeclaration
  | Assignment
  | StructDeclaration
  | VerificationStatementRule
  //| FunctionCall
  | ReturnStatement
  | ExprStatement
  | GlobalCommand
;

/** Bindet eine Pseudo2-Datei explizit ueber einen relativen Pfad ein. */
ImportDeclaration:
  'import' path=STRING
;

/** Erlaubt einen beliebigen Ausdruck als eigenständige Anweisung, etwa einen wertlosen Methodenaufruf. */
ExprStatement:
  expr=Expression
;


// ======================================================
// Blocks
// ======================================================

/** Abstrakte Blockregel für geklammerte und durch Einrückung begrenzte Anweisungsfolgen. */
Block:
    BracedBlock
  | IndentedBlock
;

/** Liest eine gegebenenfalls leere Anweisungsfolge zwischen geschweiften Klammern. */
BracedBlock:
  '{' instructions+=Instruction* '}'
;

/** Liest mindestens eine Anweisung zwischen synthetischem INDENT und DEDENT. */
IndentedBlock:
  INDENT instructions+=Instruction+ DEDENT
;


// ======================================================
// Variable base type (VarDecl + Parameters + StructAtt are Variables)
// ======================================================

/**
 * Gemeinsame AST-Schnittstelle aller benannten Variablenarten.
 * Der Name wird als Quellbezeichner gespeichert und durch Scoping aufgelöst.
 */
interface Variable {
  name: string    //Soll ID sein, wird auch so in Weboberfö#äche betrachtet
}

/** AST-Schnittstelle einer lokalen oder globalen Variablendeklaration einschließlich Arraymetadaten. */
interface VarDecl extends Variable {
  /** Initialwert einer var-Deklaration; bei impliziten Schleifen- und Längenvariablen nicht vorhanden. */
  initializer?: Expr
  /** Kennzeichnet die Deklarationsform `var name[size]`. */
  isArrayVariable: boolean
  /** Optionaler Größenausdruck einer Arrayvariablen. */
  size?: Expr
}

/** AST-Schnittstelle eines formalen Funktions- oder Methodenparameters. */
interface ParameterDecl extends Variable {
  /** Kennzeichnet einen Arrayparameter. */
  isArray: boolean
  /** Deklarierter Startindex des Arraybereichs. */
  start?: number
  /** Implizit deklarierter Parameter für die logische Arraylänge. */
  len?: VarDecl
}

/** AST-Schnittstelle eines benannten und explizit typisierten Struct-Attributs. */
interface StructAttDeclaration extends Variable {
  /** Deklarierter skalarer, Struct- oder Arraytyp des Attributs. */
  type: TypeRef
  
}

// =====================================================
// Variables: declaration & assignment
// =====================================================

/**
 * Liest `var`, einen Namen, eine optionale Arraygröße und einen verpflichtenden Initialisierer.
 * Die Regel erzeugt direkt einen VarDecl-Knoten.
 */
VarDeclaration returns VarDecl:
  'var' name=Identifier
  (isArrayVariable?='[' size=Expression ']')?
  '=' initializer=Expression
;

/** Liest einfache und zusammengesetzte Zuweisungen an eine Selection. */
Assignment:
  sel=Selection<spec=false> operator=('=' | '+=' | '-=' | '*=' | '/=') value=Expression
;

// ======================================================
// If
// ======================================================

/** Liest if mit obligatorischem then-Block und optionalem else-Block. */
IfStatement:
  'if' condition=Expression thenBlock=Block
  ('else' elseBlock=Block)?
;

// ======================================================
// While Loop
// ======================================================

/** Liest optionale Schleifenannotationen, Bedingung und Rumpf einer while-Schleife. */
WhileLoop:
  annotations+=LoopAnnotationRule*
  'while' condition=Expression body=Block
;


// ======================================================
// For / DoWhile
// ======================================================

/**
 * Liest eine auf- oder absteigende for-Schleife.
 * Iterator, Schrittweite und Einrückungs- beziehungsweise Klammerblock sind optional
 * beziehungsweise über die Blockregel vereinheitlicht.
 */
ForLoop:
  annotations+=LoopAnnotationRule*
  'for'
  (iterator=LengthParameter '=' )?
  from=Expression
  direction=('to' | 'downto')
  to=Expression
  ('by' step=Expression)?
  body=Block
;

/** Erzeugt den als VarDecl modellierten Iterator oder Längenparameter aus einem Bezeichner. */
LengthParameter returns VarDecl:
  name=Identifier
;

/** Liest eine do-while-Schleife mit vorangestellten VeriFast-Annotationen. */
DoWhileLoop:
  annotations+=LoopAnnotationRule*
  'do' body=Block 'while' condition=Expression
;


// ======================================================
// Structs
// ======================================================

/**
 * Liest eine Struct-Deklaration mit geklammerten oder eingerückten Attributen und Methoden.
 */
StructDeclaration:
  'struct' name=Identifier
  (
    '{' children+=StructDeclarationChild* '}'
    |
    INDENT children+=StructDeclarationChild+ DEDENT
  )
;

/** Gemeinsame Regel für ein Struct-Attribut oder eine im Struct definierte Methode. */
StructDeclarationChild:
    StructAttDeclarationRule
  | FunctionDeclaration
;

/** Liest Typ und Namen eines Struct-Attributs und erzeugt dessen AST-Schnittstelle. */
StructAttDeclarationRule returns StructAttDeclaration:
  type=TypeRef name=Identifier
;

// -------------------- Types --------------------

/** Marker-Schnittstelle aller in Pseudo2 zulässigen Typreferenzen. */
interface TypeRef {}
/** Marker-Schnittstelle für skalare und benannte Struct-Typen ohne Arraydimension. */
interface NonArrayTypeRef extends TypeRef {}

/** AST-Schnittstelle eines Arraytyps mit Basistyp und einer oder mehreren Dimensionen. */
interface ArrayType extends TypeRef {
  /** Nichtarrayförmiger Elementtyp. */
  base: NonArrayTypeRef
  /** Geordnete Liste der leeren `[]`-Dimensionsmarkierungen. */
  dimensions: ArrayDimension[]
}
/** AST-Marker einer einzelnen Arraydimension. */
interface ArrayDimension {}

/** AST-Marker des numerischen Basistyps `num`. */
interface NumType extends NonArrayTypeRef {}
/** AST-Marker des Basistyps `string`. */
interface StringType extends NonArrayTypeRef {}
/** AST-Marker des booleschen Basistyps `bool`. */
interface BoolType extends NonArrayTypeRef {}
/** AST-Typreferenz auf eine anhand ihres Namens aufgelöste Struct-Deklaration. */
interface StructType extends NonArrayTypeRef { struct: @StructDeclaration }

/** Wählt zwischen einer nichtarrayförmigen Typreferenz und einem Arraytyp. */
TypeRef returns TypeRef:
    NonArrayTypeRefRule
  | ArrayTypeRule
;

/** Erzeugt einen Arraytyp aus Basistyp und mindestens einer Dimension. */
ArrayTypeRule returns ArrayType:
  {ArrayType} base=NonArrayTypeRefRule dimensions+=ArrayDimensionRule+
;

/** Liest das leere Klammerpaar einer Arraydimension. */
ArrayDimensionRule returns ArrayDimension:
  {ArrayDimension} '[' ']'
;

/** Wählt einen eingebauten Basistyp oder einen benannten Struct-Typ. */
NonArrayTypeRefRule returns NonArrayTypeRef:
    NumTypeRule
  | StringTypeRule
  | BoolTypeRule
  | StructTypeRule
;

/** Liest das Schlüsselwort des numerischen Typs. */
NumTypeRule returns NumType:
  {NumType} 'num'
;

/** Liest das Schlüsselwort des Stringtyps. */
StringTypeRule returns StringType:
  {StringType} 'string'
;

/** Liest das Schlüsselwort des booleschen Typs. */
BoolTypeRule returns BoolType:
  {BoolType} 'bool'
;

/** Löst einen Typbezeichner auf eine vorhandene Struct-Deklaration auf. */
StructTypeRule returns StructType:
  {StructType} struct=[StructDeclaration:Identifier]
;


// ======================================================
// Functions
// ======================================================

/** AST-Schnittstelle für globale Funktionen und methodenartige Struct-Deklarationen. */
interface FunctionDeclaration {
  /** Vorangestellte Funktionsverträge. */
  annotations: VerificationAnnotation[]
  /** `true` bei vorhandenem `func`-Schlüsselwort, andernfalls Struct-Methode. */
  keyword: boolean
  /** Quellname der Funktion oder Methode. */
  name: string
  /** Geordnete formale Parameter. */
  params: ParameterDecl[]
  /** Funktions- beziehungsweise Methodenrumpf. */
  body: Block
}

/**
 * Liest Verträge, optionales `func`, Namen, Parameterliste und Rumpf einer Funktion oder Methode.
 */
FunctionDeclaration returns FunctionDeclaration:
  annotations+=VerificationAnnotationRule*
  (keyword?='func')?
  name=Identifier
  '(' (params+=Parameter (',' params+=Parameter)*)? ')'
  body=Block
;


/** Liest einen skalaren Parameter oder einen Arrayparameter der Form `A[start..length]`. */
Parameter returns ParameterDecl:
  name=Identifier
  (
    isArray?='[' start=INT '..' len=LengthParameter ']' //start zu 1
  )?
;

/** Löst einen globalen Funktionsnamen auf und liest die tatsächlichen Argumente. */
interface FunctionCall extends Expr { f: @FunctionDeclaration params: Expr[] }

FunctionCall<spec> returns FunctionCall:
  f=[FunctionDeclaration:Identifier]
  '(' (params+=ModeExpression<spec> (',' params+=ModeExpression<spec>)*)? ')'
;

/** Liest return mit optionalem Rückgabeausdruck. */
ReturnStatement returns ReturnStmt:
  'return' retExpr=Expression?
;

/** AST-Schnittstelle einer return-Anweisung mit optionalem Wert. */
interface ReturnStmt {
  /** Zurückgegebener Ausdruck oder kein Wert bei einem leeren return. */
  retExpr?: Expr
}

// ======================================================
// print, throw und assert
// ======================================================

/** AST-Schnittstelle des globalen print-Kommandos. */
interface PrintCommand {
  /** Auszugebender Pseudo2-Ausdruck. */
  param: Expr
  /** Optionaler Abschluss; standardmäßig wird ein Zeilenumbruch ausgegeben. */
  ending?: string
}

/** AST-Schnittstelle des globalen throw-Kommandos. */
interface ThrowCommand {
  /** Als Fehler zu werfender Stringausdruck. */
  param: Expr
}

/** Prüft zur Laufzeit einen booleschen Ausdruck. */
interface AssertCommand {
  condition: Expr
}

/** Wählt ein globales Kommando ohne eigenen Folgeblock. */
GlobalCommand:
    PrintCommandRule
  | ThrowCommandRule
  | AssertCommandRule
;

/** Liest ein print-Kommando mit Ausdruck und optionalem Abschlussstring. */
PrintCommandRule returns PrintCommand:
  'print' param=Expression ('end' '=' ending=STRING)?
;

/** Liest ein throw-Kommando mit genau einem Ausdruck. */
ThrowCommandRule returns ThrowCommand:
  'throw' param=Expression
;

/** Äußere Klammern sind wie bei if nicht erforderlich. */
AssertCommandRule returns AssertCommand:
  'assert' condition=Expression
;

// ======================================================
// Expressions
// ======================================================

/** Gemeinsame Marker-Schnittstelle aller Pseudo2-Ausdrucksknoten. */
interface Expr {}

// ---- Selection / Access chain ----

// "this"
/** AST-Marker des aktuellen Methodenempfängers. */
interface ThisExpr extends Expr {}
/** Liest das Schlüsselwort `this`. */
This returns ThisExpr:
  {ThisExpr} 'this'
;

// VarRef with optional array access: x or x[i]
/** Referenziert eine sichtbare Variable und enthält optional einen direkten Arrayindex. */
interface VarRef extends Expr { ref: @Variable index?: Expr }
/** Löst einen Variablennamen auf und liest optional einen einsbasierten Indexausdruck. */
VarRefRule<spec> returns VarRef:
  {VarRef} ref=[Variable:Identifier] ('[' index=ModeExpression<spec> ']')?
;

// Attribute ref: field or field[i]
/** Referenziert ein Struct-Attribut und enthält optional dessen Arrayindex. */
interface AttRef { ref: @StructAttDeclaration index?: Expr }
/** Löst einen Attributnamen im Struct-Kontext auf und liest optional einen Index. */
AttRefRule<spec> returns AttRef:
  {AttRef} ref=[StructAttDeclaration:Identifier] ('[' index=ModeExpression<spec> ']')?
;

// Method ref: method(args...)
/** Referenziert eine Methode und speichert ihre tatsächlichen Argumente. */
interface MethRef { f: @FunctionDeclaration params: Expr[] }
/** Löst einen Methodennamen auf und liest dessen Argumentliste. */
MethRefRule<spec> returns MethRef:
  {MethRef} f=[FunctionDeclaration:Identifier]
  '(' (params+=ModeExpression<spec> (',' params+=ModeExpression<spec>)*)? ')'
;

// Selection chain node types
/** AST-Knoten eines Attributzugriffs auf einen vorhergehenden Empfängerausdruck. */
interface AttSelection extends Expr { receiver: Expr attref: AttRef }
/** AST-Knoten eines Methodenaufrufs auf einen vorhergehenden Empfängerausdruck. */
interface MethSelection extends Expr { receiver: Expr methref: MethRef }
/** AST-Knoten eines zusätzlichen Indexzugriffs auf einen vorhergehenden Ausdruck. */
interface IndexSelection extends Expr { receiver: Expr index: Expr }
/** Aendert eine numerische Variable nach dem Lesen und liefert den alten Wert. */
interface PostfixUpdate extends Expr { target: Expr op: string }
/** Aendert eine numerische Variable vor dem Lesen und liefert den neuen Wert. */
interface PrefixUpdate extends Expr { target: Expr op: string }

// Selection starts with VarRef or This, then .att / .meth(...) chain
/**
 * Baut aus Variable oder `this` eine beliebig lange Zugriffs- und Aufrufkette.
 * Langium-Actions übernehmen jeweils den bisher gelesenen Ausdruck als Empfänger des
 * neu erzeugten IndexSelection-, AttSelection- oder MethSelection-Knotens.
 */
Selection<spec> returns Expr:
  (VarRefRule<spec> | This | ResultRule)
  (
      ({IndexSelection.receiver=current} '[' index=ModeExpression<spec> ']')
    | ({AttSelection.receiver=current} '.' attref=AttRefRule<spec>)
    | ({MethSelection.receiver=current} '.' methref=MethRefRule<spec>)
  )*
  (<!spec> {PostfixUpdate.target=current} op=('++' | '--'))?
;

// ---- Primary literals etc ----

/** AST-Knoten eines geklammerten Ausdrucks. */
interface Grouping extends Expr { value: Expr }
/** AST-Knoten eines nichtnegativen Ganzzahlliterals. */
interface IntLiteral extends Expr { value: number }
/** Benannte Grenzen des endlichen num-Bereichs. */
interface NumberLimitExpr extends Expr { value: 'MAX_Number' | 'Min_Number' }
/** AST-Knoten eines booleschen Literals. */
interface BoolLiteral extends Expr { value: 'true' | 'false' }
/** AST-Knoten eines ein- oder doppelt gequoteten Stringliterals. */
interface StringLiteral extends Expr { value: string }

/** AST-Marker des Nullwerts. */
interface NullLiteral extends Expr {
  /** Optionaler Struct-Typ fuer einen typisierten Nullwert, etwa `null as Edge`. */
  type?: @StructDeclaration
}
/** Nicht definierter Wert eines primitiven Typs; Arraytypen werden vom Validator abgewiesen. */
interface UndefLiteral extends Expr { type?: TypeRef }
/** AST-Knoten der Konstruktion einer referenzierten Struct-Deklaration. */
interface NewExpr extends Expr { type: @StructDeclaration }
/** AST-Knoten eines gegebenenfalls leeren Arrayliterals. */
interface ArrayLiteral extends Expr { elems: Expr[] }

/** Liest einen geklammerten Ausdruck und erhält die Gruppierung explizit im AST. */
GroupingRule<spec> returns Grouping:
  '(' value=ModeExpression<spec> ')'
;

/** Liest ein Ganzzahlliteral über das INT-Terminal. */
IntLit returns IntLiteral:
  value=INT
;

/** Liest die festen Zahlengrenzen ohne Variablenauflösung. */
NumberLimitRule returns NumberLimitExpr:
  value=('MAX_Number' | 'Min_Number')
;

/** Liest die booleschen Schlüsselwörter true und false. */
BoolLit returns BoolLiteral:
  value=('true' | 'false')
;

/** Liest ein Stringliteral über das STRING-Terminal. */
StringLit returns StringLiteral:
  value=STRING
;

/** Liest den Nullwert. Eine optionale Struct-Angabe bestimmt nur seinen statischen Typ. */
NullLit returns NullLiteral:
  {NullLiteral} 'null' ('as' type=[StructDeclaration:Identifier])?
;

/** Eine Typangabe erlaubt die Deklaration eines zunächst nicht definierten Werts. */
UndefLit returns UndefLiteral:
  {UndefLiteral} 'undef' ('as' type=TypeRef)?
;

/** Liest `new` und löst den folgenden Namen auf eine Struct-Deklaration auf. */
NewRule returns NewExpr:
  {NewExpr} 'new' type=[StructDeclaration:Identifier]
;

/** Liest ein leeres oder kommasepariertes Arrayliteral. */
ArrayLiteralRule<spec> returns ArrayLiteral:
  {ArrayLiteral} '[' (elems+=ModeExpression<spec> (',' elems+=ModeExpression<spec>)*)? ']'
;

// ======================================================
// Precedence ladder
// ======================================================

/** AST-Knoten einer ODER-Kette mit erstem und nachfolgenden Operanden. */
interface Or extends Expr { left: Expr right: Expr[] }
/** AST-Knoten einer UND-Kette mit erstem und nachfolgenden Operanden. */
interface And extends Expr { left: Expr op: string[] right: Expr[] }

/** AST-Knoten eines optionalen Gleichheitsvergleichs. */
interface Equality extends Expr { left: Expr op: string[] right: Expr[] }
/** AST-Knoten eines optionalen ordnenden Vergleichs. */
interface Comparison extends Expr { left: Expr op: string[] right: Expr[] }
/** AST-Knoten einer Additions-/Subtraktionskette. */
interface Addition extends Expr { left: Expr op: string[] right: Expr[] }
/** AST-Knoten einer Multiplikations-, Divisions- oder Modulo-Kette. */
interface Multiplication extends Expr { left: Expr op: string[] right: Expr[] }
/** AST-Knoten einer Potenz mit optionalem, rekursivem rechten Operanden. */
interface Exponentiation extends Expr { left: Expr op: string[] right: Expr[] }

/** AST-Knoten der logischen Negation. */
interface Not extends Expr { value: Expr }
/** AST-Knoten des unären numerischen Minus. */
interface Neg extends Expr { value: Expr }

/** Waehlt nach einer booleschen Bedingung genau einen der beiden Ergebniszweige. */
interface ConditionalExpr extends Expr { condition: Expr thenExpr: Expr elseExpr: Expr }

/** Einstiegspunkt fuer normale Ausdruecke; ?: bindet schwaecher als Or. */
Expression returns Expr:
  Or ({ConditionalExpr.condition=current} '?' thenExpr=Expression ':' elseExpr=Expression)?
;

/** Waehlt fuer verschachtelte Ausdruecke die passende Sprach- oder Annotationsgrammatik, ist einen Schalter zwi. verifast und pseudo2 */
ModeExpression<spec> returns Expr:
    <spec> VerificationExpression
  | <!spec> Expression
;

/** Liest linksassoziative logische ODER-Verknüpfungen. */
Or returns Or:
  left=And ( '||' right+=And )*
;

/** Liest beliebig viele logische UND-Verknuepfungen, etwa `a && b && c`. */
And returns And:
  left=NotExpression<spec=false> ( op+='&&' right+=NotExpression<spec=false> )*
;

/** Die Negation bindet stärker als UND, aber schwächer als Gleichheit und Vergleiche. */
NotExpression<spec> returns Expr:
    NotRule<spec>
  | Equality<spec>
;

/** Liest hoechstens einen Gleichheitsoperator; weitere sind Syntaxfehler. */
Equality<spec> returns Equality:
  left=Comparison<spec> ( op+=('==' | '!=') right+=Comparison<spec> )?
;

/** Liest hoechstens einen Ordnungsoperator; weitere sind Syntaxfehler. */
Comparison<spec> returns Comparison:
  left=Addition<spec> ( op+=('<' | '<=' | '>' | '>=') right+=Addition<spec> )?
;

/** Liest Additionen und Subtraktionen. */
Addition<spec> returns Addition:
  left=Multiplication<spec> ( op+=('+' | '-') right+=Multiplication<spec> )*
;

/** Liest Multiplikation, Division sowie `%` und `mod`. */
Multiplication<spec> returns Multiplication:
  left=Unary<spec> ( op+=('*' | '/' | '%' | 'mod') right+=Unary<spec> )*
;

/** Liest rechtsassoziative Potenzen und erlaubt negative Exponenten. */
Exponentiation<spec> returns Exponentiation:
  left=PowerBase<spec> ( op+='^' right+=Unary<spec> )?
;

/** Ein Vorzeichen vor einer Potenz bezieht sich auf die gesamte Potenz. */
Unary<spec> returns Expr:
    NegRule<spec>
  | Exponentiation<spec>
;

/** Zugriffe und Updates bilden die Basis; geklammerte Ausdruecke bleiben erlaubt. */
PowerBase<spec> returns Expr:
    <!spec> PrefixUpdateRule<spec>
  | Primary<spec>
;

/** Liest Praefix-Inkrement oder -Dekrement vor einer variablen Selection. */
PrefixUpdateRule<spec> returns PrefixUpdate:
  {PrefixUpdate} op=('++' | '--') target=Selection<spec>
;

/** Liest eine rekursive logische Negation. */
NotRule<spec> returns Not:
  {Not} '!' value=NotExpression<spec>
;

/** Liest ein rekursives unäres Minus. */
NegRule<spec> returns Neg:
  {Neg} '-' value=Unary<spec>
;

/**
 * Wählt Literale, Gruppierungen, Konstruktionen, Selektionen und globale Aufrufe als
 * atomare Ausdrücke der Präzedenzleiter.
 */
Primary<spec> returns Expr:
    <spec> VerificationPrimary
  | <!spec> ProgramPrimary
;

ProgramPrimary returns Expr:
    CommonPrimary<spec=false>
  | Selection<spec=false>
  | FunctionCall<spec=false>
;

/** Gemeinsame Literale ohne die unterschiedlichen Bezeichnerregeln beider Modi. */
CommonPrimary<spec> returns Expr:
    GroupingRule<spec>
  | IntLit
  | NumberLimitRule
  | BoolLit
  | StringLit
  | NullLit
  | UndefLit
  | UndefinedSpecRule
  | SpecPredicateRule<spec>
  | SpecConstantRule
  | NewRule
  | ArrayLiteralRule<spec>
;


// ======================================================
// Terminals
// ======================================================

/**
 * Liest normale Bezeichner und erlaubt `end` weiterhin als kontextuellen Namen.
 * Dadurch bleibt vorhandener Code mit Parametern namens `end` kompatibel, obwohl
 * dasselbe Wort den optionalen Abschluss eines print-Kommandos einleitet.
 */
Identifier returns string:
  // Auch `as` bleibt ausserhalb von `null as Structname` ein moeglicher Bezeichner.
  ID | SPEC_ALLOCATION | 'end' | 'as'
;

/** Synthetisches Terminal, das der Indentation-Aware-Lexer beim Einrücken einfügt. */
terminal INDENT: 'synthetic:indent';
/** Synthetisches Terminal, das der Indentation-Aware-Lexer beim Ausrücken einfügt. */
terminal DEDENT: 'synthetic:dedent';

/** Verstecktes Terminal für mehrzeilige Kommentare, einschließlich Doxygen-Blöcken. */
hidden terminal ML_COMMENT: /\/\*[\s\S]*?\*\//;
/** Ignoriert horizontale Leerzeichen; Zeilenumbrüche werden separat verarbeitet. */
hidden terminal WS: /[\t ]+/;
/** Ignoriert einen oder mehrere Windows- oder Unix-Zeilenumbrüche. */
hidden terminal NL: /[\r\n]+/;

/** Liest eine Folge dezimaler Ziffern und konvertiert sie in eine Zahl. */
terminal INT returns number: /[0-9]+/;
/** Liest ein- oder doppelt gequotete Strings einschließlich Escape-Sequenzen. */
terminal STRING: /"(\\.|[^"\\])*"|'(\\.|[^'\\])*'/;
/** Liest Pseudo2-Bezeichner mit Buchstabe oder Unterstrich am Anfang. */
terminal ID: /(?!new_[a-zA-Z_])[_a-zA-Z][\w_]*/;
