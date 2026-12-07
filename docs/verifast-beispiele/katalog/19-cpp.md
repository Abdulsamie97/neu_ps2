# C++-Frontend und Sprachtests

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Konstruktoren, Destruktoren, Vererbung, virtuelle Methoden, Referenzen, new/delete und Templates.

**71 Dateien: 65 Programmquellen, 6 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## C++-Sprach- und Regressionstests

Bereich: `tests/cxx`

Positive und negative Fälle; die zentrale testsuite.mysh enthält Compilerziel und Prüfoptionen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/Overloads.cpp](../../../verifast-26.01/tests/cxx/Overloads.cpp) | Funktionen/Methoden: isTrue, main. Stichworte: Verträge. | — |
| [tests/cxx/arrays.cpp](../../../verifast-26.01/tests/cxx/arrays.cpp) | Funktionen/Methoden: firstElement, main. Stichworte: Verträge, Invarianten, Terminierung. | — |
| [tests/cxx/casts.cpp](../../../verifast-26.01/tests/cxx/casts.cpp) | Funktionen/Methoden: alignmentRest. Stichworte: Verträge. | — |
| [tests/cxx/constructors.cpp](../../../verifast-26.01/tests/cxx/constructors.cpp) | Typen: MyInt, Test, Delegating. Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/declarations.cpp](../../../verifast-26.01/tests/cxx/declarations.cpp) | Funktionen/Methoden: multiple_unnamed_arguments, default_valued_arguments, main. Stichworte: Verträge. | — |
| [tests/cxx/destructors.cpp](../../../verifast-26.01/tests/cxx/destructors.cpp) | Typen: Empty, IntContainer, IntPtr, Nested. Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/ghost_field.cpp](../../../verifast-26.01/tests/cxx/ghost_field.cpp) | Typen: Foo. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/literals.cpp](../../../verifast-26.01/tests/cxx/literals.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/loops.cpp](../../../verifast-26.01/tests/cxx/loops.cpp) | Funktionen/Methoden: f, g. Stichworte: Verträge, Invarianten, Terminierung. | — |
| [tests/cxx/main_implicit_return.cpp](../../../verifast-26.01/tests/cxx/main_implicit_return.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/new_class.cpp](../../../verifast-26.01/tests/cxx/new_class.cpp) | Typen: Empty, Fields. Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/new_primitives.cpp](../../../verifast-26.01/tests/cxx/new_primitives.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/non_compound_stmts.cpp](../../../verifast-26.01/tests/cxx/non_compound_stmts.cpp) | Funktionen/Methoden: emptyWhileBody, nonCompoundWhileBody, nonCompoundIfElseBody, main. Stichworte: Verträge, Invarianten. | — |
| [tests/cxx/operators.cpp](../../../verifast-26.01/tests/cxx/operators.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/switch.cpp](../../../verifast-26.01/tests/cxx/switch.cpp) | Typen: numbers. Funktionen/Methoden: m, n, unreachable, single_default_label, single_labels, i, nested, …. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/typeid.cpp](../../../verifast-26.01/tests/cxx/typeid.cpp) | Typen: S. Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/Overloads.h](../../../verifast-26.01/tests/cxx/Overloads.h) | C/C++-Header und Schnittstellenverträge. | — |
| [tests/cxx/operators.h](../../../verifast-26.01/tests/cxx/operators.h) | C/C++-Header und Schnittstellenverträge. | — |

## C++: übertragene C-Fälle

Bereich: `tests/cxx/c_copy`

Globale Variablen, Typedefs, Schleifenverträge, Abschneiden und Division.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/c_copy/div_mod_negative_dividend.cpp](../../../verifast-26.01/tests/cxx/c_copy/div_mod_negative_dividend.cpp) | Funktionen/Methoden: test. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/c_copy/globals.cpp](../../../verifast-26.01/tests/cxx/c_copy/globals.cpp) | Typen: Counter. Funktionen/Methoden: m, main. Stichworte: Verträge. | — |
| [tests/cxx/c_copy/nodecl_and_semicolon.cpp](../../../verifast-26.01/tests/cxx/c_copy/nodecl_and_semicolon.cpp) | C++-Quelltext | — |
| [tests/cxx/c_copy/truncating.cpp](../../../verifast-26.01/tests/cxx/c_copy/truncating.cpp) | Funktionen/Methoden: truncate_int32_def, test. Stichworte: Verträge, Lemmas. | — |
| [tests/cxx/c_copy/tuerk.cpp](../../../verifast-26.01/tests/cxx/c_copy/tuerk.cpp) | Funktionen/Methoden: getchar, putchar, malloc, getchars, putchars, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tests/cxx/c_copy/typedef_enum_with_body.cpp](../../../verifast-26.01/tests/cxx/c_copy/typedef_enum_with_body.cpp) | Typen: Foo. Funktionen/Methoden: test. Stichworte: Verträge. | — |

## C++: delete

Bereich: `tests/cxx/delete`

Polymorphe Freigabe und ungültige Löschung über Basisklassen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/delete/no_pointee_pred_no_struct.cpp](../../../verifast-26.01/tests/cxx/delete/no_pointee_pred_no_struct.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/delete/non_polymorphic_base.cpp](../../../verifast-26.01/tests/cxx/delete/non_polymorphic_base.cpp) | Typen: A, B. Funktionen/Methoden: dispose, main. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [tests/cxx/delete/non_virtual_base_dtor.cpp](../../../verifast-26.01/tests/cxx/delete/non_virtual_base_dtor.cpp) | Typen: A, B. Funktionen/Methoden: dispose, main. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [tests/cxx/delete/polymorphic.cpp](../../../verifast-26.01/tests/cxx/delete/polymorphic.cpp) | Typen: A, B. Funktionen/Methoden: foo, dispose, main. Stichworte: Verträge, Prädikate. | — |

## C++: Copy Elision

Bereich: `tests/cxx/elision`

Kopierkonstruktoren, Seiteneffekte und ausgelassene Kopien.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/elision/copy_ctor_no_side_effect.cpp](../../../verifast-26.01/tests/cxx/elision/copy_ctor_no_side_effect.cpp) | Typen: Foo. Funktionen/Methoden: mk_foo, main. Stichworte: Verträge. | — |
| [tests/cxx/elision/copy_ctor_side_effect.cpp](../../../verifast-26.01/tests/cxx/elision/copy_ctor_side_effect.cpp) | Typen: Foo. Funktionen/Methoden: mk_foo, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/elision/copy_global.cpp](../../../verifast-26.01/tests/cxx/elision/copy_global.cpp) | Typen: Foo. Funktionen/Methoden: copy_foo, main. Stichworte: Verträge. | — |
| [tests/cxx/elision/copy_param.cpp](../../../verifast-26.01/tests/cxx/elision/copy_param.cpp) | Typen: Foo. Funktionen/Methoden: copy_foo, main. Stichworte: Verträge. | — |

## C++: Vererbung

Bereich: `tests/cxx/inheritance`

Einfache und mehrfache Vererbung, Diamond-Strukturen und Methodenaufrufe in Destruktoren.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/inheritance/diamond.cpp](../../../verifast-26.01/tests/cxx/inheritance/diamond.cpp) | Typen: A, B, C, D. Funktionen/Methoden: A_pred_inv, setA, B_pred_inv, setB, C_pred_inv, setC, D_pred_inv, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [tests/cxx/inheritance/method_call_in_dtor.cpp](../../../verifast-26.01/tests/cxx/inheritance/method_call_in_dtor.cpp) | Typen: A, B. Funktionen/Methoden: cleanup. Stichworte: Verträge. | — |
| [tests/cxx/inheritance/multiple_inheritance.cpp](../../../verifast-26.01/tests/cxx/inheritance/multiple_inheritance.cpp) | Typen: A, B, C. Funktionen/Methoden: foo, a, b, main, c_obj. Stichworte: Verträge. | — |
| [tests/cxx/inheritance/single_inheritance.cpp](../../../verifast-26.01/tests/cxx/inheritance/single_inheritance.cpp) | Typen: A, B. Funktionen/Methoden: incr, decr, incr_a, A_pred_inv, B_pred_inv, main, b_, …. Stichworte: Verträge, Prädikate, Lemmas. | — |

## C++: Instanzprädikate

Bereich: `tests/cxx/instance_preds`

Repräsentationsprädikate bei Vererbung und automatischem Öffnen/Schließen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/instance_preds/Account.cpp](../../../verifast-26.01/tests/cxx/instance_preds/Account.cpp) | Stichworte: Verträge. | — |
| [tests/cxx/instance_preds/Shape.cpp](../../../verifast-26.01/tests/cxx/instance_preds/Shape.cpp) | Typen: Pos, Shape, Square, Rectangle. Funktionen/Methoden: getX, getY, setX, setY, moveTo, calcArea, main, …. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/Stack.cpp](../../../verifast-26.01/tests/cxx/instance_preds/Stack.cpp) | Typen: Stack. Stichworte: Verträge. | — |
| [tests/cxx/instance_preds/account_client.cpp](../../../verifast-26.01/tests/cxx/instance_preds/account_client.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/instance_preds/auto_open_close/access_base_field_in_derived_struct.cpp](../../../verifast-26.01/tests/cxx/instance_preds/auto_open_close/access_base_field_in_derived_struct.cpp) | Typen: Base, Derived. Funktionen/Methoden: incrX, incrJ, main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/auto_open_close/delegate_to_precise_pred.cpp](../../../verifast-26.01/tests/cxx/instance_preds/auto_open_close/delegate_to_precise_pred.cpp) | Typen: S1, S2, S3, S4. Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/auto_open_close/derived_uses_base_pred.cpp](../../../verifast-26.01/tests/cxx/instance_preds/auto_open_close/derived_uses_base_pred.cpp) | Typen: Bar, Foo, S1, S2, S3, …. Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/auto_open_close/target_is_not_this.cpp](../../../verifast-26.01/tests/cxx/instance_preds/auto_open_close/target_is_not_this.cpp) | Typen: First, Second, Bar, Foo. Funktionen/Methoden: incrFirst, incr, main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/lvalue_ref.cpp](../../../verifast-26.01/tests/cxx/instance_preds/lvalue_ref.cpp) | Typen: A. Funktionen/Methoden: setA, main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/multiple_inheritance.cpp](../../../verifast-26.01/tests/cxx/instance_preds/multiple_inheritance.cpp) | Typen: A, B, C. Funktionen/Methoden: incr, getA, setA, decr, getB, setB, swap_neg, …. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/open_close_base_pred.cpp](../../../verifast-26.01/tests/cxx/instance_preds/open_close_base_pred.cpp) | Typen: A, B. Funktionen/Methoden: getI, getJ, setI, main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/instance_preds/stack_client.cpp](../../../verifast-26.01/tests/cxx/instance_preds/stack_client.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/instance_preds/Account.h](../../../verifast-26.01/tests/cxx/instance_preds/Account.h) | C/C++-Header und Schnittstellenverträge. | — |
| [tests/cxx/instance_preds/Stack.h](../../../verifast-26.01/tests/cxx/instance_preds/Stack.h) | C/C++-Header und Schnittstellenverträge. | — |

## C++: Account und Stack

Bereich: `tests/cxx/java_like`

Objektorientierte Beispiele mit getrennten Client-Dateien.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/java_like/Account.cpp](../../../verifast-26.01/tests/cxx/java_like/Account.cpp) | Stichworte: Verträge. | — |
| [tests/cxx/java_like/Stack.cpp](../../../verifast-26.01/tests/cxx/java_like/Stack.cpp) | Typen: Stack. Stichworte: Verträge. | — |
| [tests/cxx/java_like/account_client.cpp](../../../verifast-26.01/tests/cxx/java_like/account_client.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/cxx/java_like/stack_client.cpp](../../../verifast-26.01/tests/cxx/java_like/stack_client.cpp) | Funktionen/Methoden: main. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/java_like/Account.h](../../../verifast-26.01/tests/cxx/java_like/Account.h) | C/C++-Header und Schnittstellenverträge. | — |
| [tests/cxx/java_like/Stack.h](../../../verifast-26.01/tests/cxx/java_like/Stack.h) | C/C++-Header und Schnittstellenverträge. | — |

## C++: Referenzen

Bereich: `tests/cxx/references`

Lvalue-Referenzen und unzulässige Null-Initialisierung.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/references/init_local_null_ref.cpp](../../../verifast-26.01/tests/cxx/references/init_local_null_ref.cpp) | Funktionen/Methoden: return_null, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/references/init_param_null_ref.cpp](../../../verifast-26.01/tests/cxx/references/init_param_null_ref.cpp) | Funktionen/Methoden: return_null, unboxRef, main, i. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/references/lvalue_refs.cpp](../../../verifast-26.01/tests/cxx/references/lvalue_refs.cpp) | Typen: Object. Funktionen/Methoden: passRef, unpackRef, unpackRefArg, incr, main. Stichworte: Verträge. | — |

## C++: Templates

Bereich: `tests/cxx/templates`

Enthaltene Tests zu generischen C++-Deklarationen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/templates/function_template_general_contract.cpp](../../../verifast-26.01/tests/cxx/templates/function_template_general_contract.cpp) | Typen: ShortPoint, IntPoint. Funktionen/Methoden: swap, mirror, main, sp, ip. Stichworte: Verträge. | — |

## C++: Virtuelle Methoden

Bereich: `tests/cxx/virtual_methods`

Dynamische Bindung, Override-Verträge und gezielte Fehlerfälle bei Konstruktion und Destruktion.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/cxx/virtual_methods/check_vtype_ptr_before_call.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/check_vtype_ptr_before_call.cpp) | Typen: A. Funktionen/Methoden: callVirtualMeth. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/virtual_methods/indirect_virtual_call_in_ctor_ub.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/indirect_virtual_call_in_ctor_ub.cpp) | Typen: AVirtual, BVirtual, CVirtual. Funktionen/Methoden: getI, foo. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/virtual_methods/indirect_virtual_call_in_dtor_ub.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/indirect_virtual_call_in_dtor_ub.cpp) | Typen: BVirtual, AVirtual, CVirtual. Funktionen/Methoden: getI, bar. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/virtual_methods/invalid_spec_override_check.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/invalid_spec_override_check.cpp) | Typen: A, B, C. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/virtual_methods/multiple_inheritance.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/multiple_inheritance.cpp) | Typen: Target, Source, Node. Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/virtual_methods/override.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/override.cpp) | Typen: A, B, C. Funktionen/Methoden: getI, main. Stichworte: Verträge. | — |
| [tests/cxx/virtual_methods/spec_override_check.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/spec_override_check.cpp) | Typen: A, B, C. Funktionen/Methoden: foo. Stichworte: Verträge, Prädikate. | — |
| [tests/cxx/virtual_methods/virtual_call_in_ctor_ub.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/virtual_call_in_ctor_ub.cpp) | Typen: AVirtual, BVirtual, CVirtual. Funktionen/Methoden: getI. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/virtual_methods/virtual_call_in_dtor_ub.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/virtual_call_in_dtor_ub.cpp) | Typen: BVirtual, AVirtual, CVirtual. Funktionen/Methoden: getI. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/cxx/virtual_methods/virtual_calls_in_xtor.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/virtual_calls_in_xtor.cpp) | Typen: AVirtual, BVirtual, CVirtual. Funktionen/Methoden: getI. Stichworte: Verträge. | — |
| [tests/cxx/virtual_methods/virtual_methods.cpp](../../../verifast-26.01/tests/cxx/virtual_methods/virtual_methods.cpp) | Typen: A, B. Funktionen/Methoden: getI, callVirtualMeth, callVirtualFromBase, callStaticallyBoundCall, test. Stichworte: Verträge, Prädikate. | — |
