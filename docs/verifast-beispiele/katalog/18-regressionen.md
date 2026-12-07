# Regressionen und Negativtests

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Kleine Tests für Parser, Typsystem, Verifikationsregeln und bekannte Fehler. Keine Sammlung ausschließlich erfolgreicher Musterlösungen.

**193 Dateien: 179 Programmquellen, 14 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## C-/Java-Regressionstests

Bereich: `tests`

tests/errors enthält gezielte Ablehnungsfälle. Weitere Unterordner prüfen Präprozessor, Co-Prädikate, Generics und Lemma-Funktionszeiger.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/alloc_zero.c](../../../verifast-26.01/tests/alloc_zero.c) | Funktionen/Methoden: test. Stichworte: Verträge, Allokation. | Negativ-/Testmarkierung im Text |
| [tests/any_russell.c](../../../verifast-26.01/tests/any_russell.c) | Typen: set. Funktionen/Methoden: Raux, R, Russell_paradox. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/any_russell2.c](../../../verifast-26.01/tests/any_russell2.c) | Typen: any_, set. Funktionen/Methoden: Raux, R, Russell_paradox. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/any_russell3.c](../../../verifast-26.01/tests/any_russell3.c) | Typen: set. Funktionen/Methoden: Raux, R, Russell_paradox. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/bugs/z3-proves-false.java](../../../verifast-26.01/tests/bugs/z3-proves-false.java) | Funktionen/Methoden: foo. Stichworte: Verträge, Lemmas. | — |
| [tests/bugs/z3-proves-false/z3-proves-false.java](../../../verifast-26.01/tests/bugs/z3-proves-false/z3-proves-false.java) | Funktionen/Methoden: foo. Stichworte: Verträge, Lemmas. | — |
| [tests/bugs/z3-type-error.java](../../../verifast-26.01/tests/bugs/z3-type-error.java) | Typen: A, B. Funktionen/Methoden: m. Stichworte: Verträge, Prädikate. | — |
| [tests/call_in_struct_init.c](../../../verifast-26.01/tests/call_in_struct_init.c) | Typen: point. Funktionen/Methoden: foo, test. Stichworte: Verträge. | — |
| [tests/chars__of_struct.c](../../../verifast-26.01/tests/chars__of_struct.c) | Typen: Foo. Funktionen/Methoden: memcpy, new_foo, memcpy_foo, memcpy_struct_with_struct_as_field, memcpy_array, memcpy_array_of_structs. Stichworte: Verträge, Allokation. | — |
| [tests/check_expr_varargs.c](../../../verifast-26.01/tests/check_expr_varargs.c) | Funktionen/Methoden: foo, test. Stichworte: Verträge. | — |
| [tests/cmdline_defined_macros_in_header.c](../../../verifast-26.01/tests/cmdline_defined_macros_in_header.c) | C-Quelltext | — |
| [tests/comma_expr.c](../../../verifast-26.01/tests/comma_expr.c) | Funktionen/Methoden: test, main. Stichworte: Verträge, Invarianten. | — |
| [tests/const_vars.c](../../../verifast-26.01/tests/const_vars.c) | Funktionen/Methoden: ptr_set, char_set, test, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/continue.c](../../../verifast-26.01/tests/continue.c) | Funktionen/Methoden: f, g. Stichworte: Verträge, Invarianten, Terminierung. | — |
| [tests/copredicates/InstancePredicateUseInLemma.java](../../../verifast-26.01/tests/copredicates/InstancePredicateUseInLemma.java) | Typen: InstancePredicateUseInLemma. Funktionen/Methoden: mylemma. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [tests/copredicates/InvalidCoinduction4.java](../../../verifast-26.01/tests/copredicates/InvalidCoinduction4.java) | Typen: InvalidCoinduction4. Funktionen/Methoden: wrong_coinduction. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/copredicates/NormalPredicateTest.java](../../../verifast-26.01/tests/copredicates/NormalPredicateTest.java) | Funktionen/Methoden: mylemma. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [tests/copredicates/copredicate_auto_open.c](../../../verifast-26.01/tests/copredicates/copredicate_auto_open.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/copredicates/copredicate_fractions.c](../../../verifast-26.01/tests/copredicates/copredicate_fractions.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/copredicates/copredicate_invalid_redeclaration.c](../../../verifast-26.01/tests/copredicates/copredicate_invalid_redeclaration.c) | Stichworte: Prädikate. | Negativ-/Testmarkierung im Text |
| [tests/copredicates/copredicate_invalid_redeclaration2.c](../../../verifast-26.01/tests/copredicates/copredicate_invalid_redeclaration2.c) | Stichworte: Prädikate. | Negativ-/Testmarkierung im Text |
| [tests/copredicates/invalid_coinduction1.c](../../../verifast-26.01/tests/copredicates/invalid_coinduction1.c) | Funktionen/Methoden: wrong_coinduction. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/copredicates/invalid_coinduction2.c](../../../verifast-26.01/tests/copredicates/invalid_coinduction2.c) | Funktionen/Methoden: wrong_coinduction. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/copredicates/invalid_coinduction3.c](../../../verifast-26.01/tests/copredicates/invalid_coinduction3.c) | Funktionen/Methoden: wrong_coinduction. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/copredicates/invalid_coinduction_predicate_value.c](../../../verifast-26.01/tests/copredicates/invalid_coinduction_predicate_value.c) | Funktionen/Methoden: some_induction. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/copredicates/valid_recursion.c](../../../verifast-26.01/tests/copredicates/valid_recursion.c) | Funktionen/Methoden: valid_recursion. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [tests/declarators.c](../../../verifast-26.01/tests/declarators.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/deref_integer_.c](../../../verifast-26.01/tests/deref_integer_.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/div.c](../../../verifast-26.01/tests/div.c) | Funktionen/Methoden: div. Stichworte: Verträge. | — |
| [tests/div_mod_negative_dividend.c](../../../verifast-26.01/tests/div_mod_negative_dividend.c) | Funktionen/Methoden: test. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/effective_types.c](../../../verifast-26.01/tests/effective_types.c) | Typen: point, foo. Funktionen/Methoden: read_and_inc_uint32, has_type_field_ptr_test, has_type_union_variant_test, effective_types, close_struct_test. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/errors/array_slice_autosplit.java](../../../verifast-26.01/tests/errors/array_slice_autosplit.java) | Typen: Program. Funktionen/Methoden: test. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/array_update.java](../../../verifast-26.01/tests/errors/array_update.java) | Typen: Test. Funktionen/Methoden: test. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/autoclose_bad_downcast.c](../../../verifast-26.01/tests/errors/autoclose_bad_downcast.c) | Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/basics.c](../../../verifast-26.01/tests/errors/basics.c) | Typen: cell, node. Funktionen/Methoden: foo1, foo2, foo3, foo4, foo5, foo6, foo7, …. Stichworte: Verträge, Allokation. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/chars_split_chars_join_loop.c](../../../verifast-26.01/tests/errors/chars_split_chars_join_loop.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/chars_split_chars_join_loop2.c](../../../verifast-26.01/tests/errors/chars_split_chars_join_loop2.c) | Funktionen/Methoden: memcpy, test. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/context_free_pp/lib.c](../../../verifast-26.01/tests/errors/context_free_pp/lib.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis |
| [tests/errors/context_free_pp/prog.c](../../../verifast-26.01/tests/errors/context_free_pp/prog.c) | Funktionen/Methoden: main. Stichworte: Verträge. | Negativtest-Verzeichnis |
| [tests/errors/ctor_pattern_upcast.c](../../../verifast-26.01/tests/errors/ctor_pattern_upcast.c) | Typen: color, wrapped_unit. Funktionen/Methoden: absurd. Stichworte: Verträge, Lemmas. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/div_mod_by_zero.c](../../../verifast-26.01/tests/errors/div_mod_by_zero.c) | Funktionen/Methoden: div_by_zero, mod_by_zero. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/div_overflow.c](../../../verifast-26.01/tests/errors/div_overflow.c) | Funktionen/Methoden: div_overflow, mod_no_overflow, mod_overflow. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/erasure.c](../../../verifast-26.01/tests/errors/erasure.c) | Funktionen/Methoden: map_unit_lemma, id, eq_trans, main. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/erasure2.c](../../../verifast-26.01/tests/errors/erasure2.c) | Typen: foo. Funktionen/Methoden: unit_eq, eq_trans, main. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/erasure3.c](../../../verifast-26.01/tests/errors/erasure3.c) | Typen: foo. Funktionen/Methoden: list_unit_eq, eq_trans, main. Stichworte: Verträge, Lemmas. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/expression_not_supported_in_fixpoint.c](../../../verifast-26.01/tests/errors/expression_not_supported_in_fixpoint.c) | Funktionen/Methoden: error. Stichworte: Fixpunkte. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/fixpoint_recursive_value.c](../../../verifast-26.01/tests/errors/fixpoint_recursive_value.c) | Funktionen/Methoden: f, m. Stichworte: Verträge, Fixpunkte. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/fraction-of-fraction.c](../../../verifast-26.01/tests/errors/fraction-of-fraction.c) | Funktionen/Methoden: test. Stichworte: Verträge, Prädikate, Lemmas. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/ghost_assignment.c](../../../verifast-26.01/tests/errors/ghost_assignment.c) | Funktionen/Methoden: test, test2. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/ghost_field.c](../../../verifast-26.01/tests/errors/ghost_field.c) | Typen: foo. Funktionen/Methoden: main, foo. Stichworte: Verträge, Allokation. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/ghost_hiding_real.c](../../../verifast-26.01/tests/errors/ghost_hiding_real.c) | Funktionen/Methoden: test1, test1_1, test2, test2_1. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/if_while_component_pure.c](../../../verifast-26.01/tests/errors/if_while_component_pure.c) | Funktionen/Methoden: ifTest, elseTest, whileTest, forTest, forSpecTest. Stichworte: Verträge, Invarianten, Terminierung. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/inductive_confusion.c](../../../verifast-26.01/tests/errors/inductive_confusion.c) | Typen: unit1, unit2. Funktionen/Methoden: absurd. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/inductive_welldefined.c](../../../verifast-26.01/tests/errors/inductive_welldefined.c) | Typen: baz. Funktionen/Methoden: quux, ouch. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/inhabited.c](../../../verifast-26.01/tests/errors/inhabited.c) | Typen: okay1, okay2, foo, bar. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/inhabited_tparams.c](../../../verifast-26.01/tests/errors/inhabited_tparams.c) | Typen: foo, bar, frob. Funktionen/Methoden: ouch, main. Stichworte: Verträge, Lemmas, Allokation. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/int_lit_overflow.c](../../../verifast-26.01/tests/errors/int_lit_overflow.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis |
| [tests/errors/issue589.c](../../../verifast-26.01/tests/errors/issue589.c) | Funktionen/Methoden: error. Stichworte: Verträge, Invarianten. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/java_typing_array_assignment/Test1.java](../../../verifast-26.01/tests/errors/java_typing_array_assignment/Test1.java) | Typen: Test1. Funktionen/Methoden: main, test1. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/java_typing_array_assignment/Test2.java](../../../verifast-26.01/tests/errors/java_typing_array_assignment/Test2.java) | Typen: Test2. Funktionen/Methoden: test2. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/lemmafuncptr.c](../../../verifast-26.01/tests/errors/lemmafuncptr.c) | Funktionen/Methoden: bar, quux. Stichworte: Verträge, Lemmas. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/macro_in_macro_arg.c](../../../verifast-26.01/tests/errors/macro_in_macro_arg.c) | Funktionen/Methoden: test. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/override.java](../../../verifast-26.01/tests/errors/override.java) | Typen: C, D, Program. Funktionen/Methoden: m, main. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/override2.java](../../../verifast-26.01/tests/errors/override2.java) | Typen: C, D, E, Program. Funktionen/Methoden: m, main. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text; assume im Text |
| [tests/errors/override3.java](../../../verifast-26.01/tests/errors/override3.java) | Typen: I, D, Program. Funktionen/Methoden: m, main. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/pred_confusion/pred_confusion.c](../../../verifast-26.01/tests/errors/pred_confusion/pred_confusion.c) | Funktionen/Methoden: absurd. Stichworte: Verträge, Prädikate, Lemmas. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/predtype_contra.c](../../../verifast-26.01/tests/errors/predtype_contra.c) | Typen: mybool. Funktionen/Methoden: ouch. Stichworte: Verträge, Prädikate, Lemmas. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux.c](../../../verifast-26.01/tests/errors/redux.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux10.c](../../../verifast-26.01/tests/errors/redux10.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux2.c](../../../verifast-26.01/tests/errors/redux2.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux3.c](../../../verifast-26.01/tests/errors/redux3.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux4.c](../../../verifast-26.01/tests/errors/redux4.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux5.c](../../../verifast-26.01/tests/errors/redux5.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux6.c](../../../verifast-26.01/tests/errors/redux6.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux7.c](../../../verifast-26.01/tests/errors/redux7.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux8.c](../../../verifast-26.01/tests/errors/redux8.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/redux9.c](../../../verifast-26.01/tests/errors/redux9.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/shift_errors.c](../../../verifast-26.01/tests/errors/shift_errors.c) | Funktionen/Methoden: shift_left_negative_amount, shift_left_excessive_amount, shift_left_negative_value, shift_right_negative_amount, shift_right_excessive_amount, shift_right_negative_value. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/sizeof_signedness.c](../../../verifast-26.01/tests/errors/sizeof_signedness.c) | Typen: s0, s1, s2, s3, s4, …. Funktionen/Methoden: main. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/superctor.java](../../../verifast-26.01/tests/errors/superctor.java) | Typen: C, D, Program. Funktionen/Methoden: main. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/switch.c](../../../verifast-26.01/tests/errors/switch.c) | Funktionen/Methoden: test, break_test, fall_through_test. Stichworte: Verträge, Invarianten. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/target.c](../../../verifast-26.01/tests/errors/target.c) | Funktionen/Methoden: foo, bar. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/test-ghost-break-from-real-loop.c](../../../verifast-26.01/tests/errors/test-ghost-break-from-real-loop.c) | Funktionen/Methoden: foo. Stichworte: Verträge, Invarianten. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/test-precise-predicate-pointsto-errorcase.c](../../../verifast-26.01/tests/errors/test-precise-predicate-pointsto-errorcase.c) | Typen: container. Stichworte: Prädikate. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/typecheck1.c](../../../verifast-26.01/tests/errors/typecheck1.c) | Typen: a, b. Stichworte: Prädikate. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/unsigned_int_cast.c](../../../verifast-26.01/tests/errors/unsigned_int_cast.c) | Funktionen/Methoden: main. Stichworte: Verträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/evaluation_order_checks.c](../../../verifast-26.01/tests/evaluation_order_checks.c) | Funktionen/Methoden: test. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/fixpoint_param_requires_clauses/bad_map1.c](../../../verifast-26.01/tests/fixpoint_param_requires_clauses/bad_map1.c) | Stichworte: Verträge, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/fixpoint_param_requires_clauses/bad_map2.c](../../../verifast-26.01/tests/fixpoint_param_requires_clauses/bad_map2.c) | Stichworte: Verträge, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/fixpoint_param_requires_clauses/bad_map3.c](../../../verifast-26.01/tests/fixpoint_param_requires_clauses/bad_map3.c) | Stichworte: Verträge, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/fixpoint_param_requires_clauses/positive_test.c](../../../verifast-26.01/tests/fixpoint_param_requires_clauses/positive_test.c) | Typen: nodeIn, nodeOut. Stichworte: Fixpunkte. | — |
| [tests/floating_point.c](../../../verifast-26.01/tests/floating_point.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/fwrapv.c](../../../verifast-26.01/tests/fwrapv.c) | Funktionen/Methoden: add. Stichworte: Verträge. | — |
| [tests/generic_points_to.c](../../../verifast-26.01/tests/generic_points_to.c) | Funktionen/Methoden: swap_int32. Stichworte: Verträge. | — |
| [tests/generic_structs.c](../../../verifast-26.01/tests/generic_structs.c) | Typen: pair. Funktionen/Methoden: create_pair_int_bool, dispose_pair_int_bool, pair_int_bool_swap, generic_pair_test, pair_int_bool_flip, pair_int_bool_flip_test, testAddressTakenOrNot, …. Stichworte: Verträge, Allokation. | — |
| [tests/inductive_field_access.c](../../../verifast-26.01/tests/inductive_field_access.c) | Typen: mypair. Funktionen/Methoden: test. Stichworte: Verträge, Lemmas. | — |
| [tests/integer__pointee_pred.c](../../../verifast-26.01/tests/integer__pointee_pred.c) | Funktionen/Methoden: foo1, foo2, foo2bis, bar, baz, quux, foo3. Stichworte: Verträge, Allokation. | Negativ-/Testmarkierung im Text |
| [tests/integral-ghost-types.c](../../../verifast-26.01/tests/integral-ghost-types.c) | Funktionen/Methoden: test, myfp, myfpu, test2. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [tests/issue110.c](../../../verifast-26.01/tests/issue110.c) | Typen: bucket. Funktionen/Methoden: truth_about_bucket. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [tests/issue112.c](../../../verifast-26.01/tests/issue112.c) | Funktionen/Methoden: addInt, test. Stichworte: Verträge. | — |
| [tests/issue206.c](../../../verifast-26.01/tests/issue206.c) | Funktionen/Methoden: foo_good, foo_bad. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |
| [tests/issue238.c](../../../verifast-26.01/tests/issue238.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/issue247.c](../../../verifast-26.01/tests/issue247.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/issue309.c](../../../verifast-26.01/tests/issue309.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | — |
| [tests/issue310.c](../../../verifast-26.01/tests/issue310.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | — |
| [tests/issue311.c](../../../verifast-26.01/tests/issue311.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | — |
| [tests/issue357.c](../../../verifast-26.01/tests/issue357.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/issue504.c](../../../verifast-26.01/tests/issue504.c) | Funktionen/Methoden: test, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/issue507.c](../../../verifast-26.01/tests/issue507.c) | C-Quelltext | — |
| [tests/issue511.c](../../../verifast-26.01/tests/issue511.c) | Typen: foo. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/issue513.c](../../../verifast-26.01/tests/issue513.c) | Typen: foo. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/issue516.c](../../../verifast-26.01/tests/issue516.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/issue536.c](../../../verifast-26.01/tests/issue536.c) | Funktionen/Methoden: shl. Stichworte: Fixpunkte. | — |
| [tests/issue601.c](../../../verifast-26.01/tests/issue601.c) | Funktionen/Methoden: bar. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/issue68.c](../../../verifast-26.01/tests/issue68.c) | Funktionen/Methoden: in_nth_bucket. Stichworte: Verträge, Lemmas. | assume im Text |
| [tests/issue681.c](../../../verifast-26.01/tests/issue681.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/issue731.c](../../../verifast-26.01/tests/issue731.c) | C-Quelltext | — |
| [tests/issue739.c](../../../verifast-26.01/tests/issue739.c) | C-Quelltext | — |
| [tests/issue766.c](../../../verifast-26.01/tests/issue766.c) | Funktionen/Methoden: myfunction3. Stichworte: Verträge. | — |
| [tests/issue974.c](../../../verifast-26.01/tests/issue974.c) | Funktionen/Methoden: f. Stichworte: Verträge. | — |
| [tests/java/generics/BasicGenericClass.java](../../../verifast-26.01/tests/java/generics/BasicGenericClass.java) | Typen: GenericClass. Funktionen/Methoden: add, get. Stichworte: Verträge. | — |
| [tests/java/generics/CorrectFieldTypes.java](../../../verifast-26.01/tests/java/generics/CorrectFieldTypes.java) | Typen: GenericClass, Foo. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/java/generics/DiamondOperator.java](../../../verifast-26.01/tests/java/generics/DiamondOperator.java) | Typen: DiamondOperator, Other. Funktionen/Methoden: main, get1, get2. Stichworte: Verträge. | — |
| [tests/java/generics/GenericInheritance.java](../../../verifast-26.01/tests/java/generics/GenericInheritance.java) | Typen: Parent, Child, ChildClass, AbstractParentClass, ChildClassInheritance. Funktionen/Methoden: get1, get2. | — |
| [tests/java/generics/GenericType.java](../../../verifast-26.01/tests/java/generics/GenericType.java) | Typen: Box, Pair, OrderedPair. Funktionen/Methoden: set, get, main, getKey, getValue. | — |
| [tests/java/generics/MethodInference.java](../../../verifast-26.01/tests/java/generics/MethodInference.java) | Typen: MethodInference, Foo, Tar, Bar. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/java/generics/QualifiedGenericMethodCall.java](../../../verifast-26.01/tests/java/generics/QualifiedGenericMethodCall.java) | Typen: QualifiedGenericMethodCall, Bar. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/java/generics/errors/Test3.java](../../../verifast-26.01/tests/java/generics/errors/Test3.java) | Typen: B, Bar, Foo, Test3. Funktionen/Methoden: test2. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/lemma_ptrs_with_nonghostcallersonly/CallNonghost.java](../../../verifast-26.01/tests/lemma_ptrs_with_nonghostcallersonly/CallNonghost.java) | Typen: CallNonghost. Funktionen/Methoden: empty, normal_lemma, nonghost_only_lemma, m. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/lemma_ptrs_with_nonghostcallersonly/SunnyDayScenario.java](../../../verifast-26.01/tests/lemma_ptrs_with_nonghostcallersonly/SunnyDayScenario.java) | Typen: SunnyDayScenario. Funktionen/Methoden: empty, normal_lemma, nonghost_only_lemma, m. Stichworte: Verträge, Lemmas. | — |
| [tests/lemma_ptrs_with_nonghostcallersonly/call_nonghost.c](../../../verifast-26.01/tests/lemma_ptrs_with_nonghostcallersonly/call_nonghost.c) | Funktionen/Methoden: empty, normal_lemma, nonghost_only_lemma, test. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/lemma_ptrs_with_nonghostcallersonly/call_nonghost_in_ngco_lemma.c](../../../verifast-26.01/tests/lemma_ptrs_with_nonghostcallersonly/call_nonghost_in_ngco_lemma.c) | Funktionen/Methoden: empty, normal_lemma, nonghost_only_lemma, test. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/lemma_ptrs_with_nonghostcallersonly/lemmafuncptr_call_nonghost_in_producelemfunptr.c](../../../verifast-26.01/tests/lemma_ptrs_with_nonghostcallersonly/lemmafuncptr_call_nonghost_in_producelemfunptr.c) | Funktionen/Methoden: lemma1_orig, lemma1, lemma2, main. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/lemma_ptrs_with_nonghostcallersonly/sunnydayscenario.c](../../../verifast-26.01/tests/lemma_ptrs_with_nonghostcallersonly/sunnydayscenario.c) | Funktionen/Methoden: empty, normal_lemma, nonghost_only_lemma, test. Stichworte: Verträge, Lemmas. | — |
| [tests/lit_ctor_pat.c](../../../verifast-26.01/tests/lit_ctor_pat.c) | Stichworte: Prädikate. | — |
| [tests/llong_fields.c](../../../verifast-26.01/tests/llong_fields.c) | Typen: foo. Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/longlong.c](../../../verifast-26.01/tests/longlong.c) | Funktionen/Methoden: mul_mono_l, mul_mono_r, mul, mul_def, foo. Stichworte: Verträge, Invarianten, Terminierung, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/loop_cond_assigned_vars.java](../../../verifast-26.01/tests/loop_cond_assigned_vars.java) | Typen: Test. Funktionen/Methoden: test_inv_loop, test_spec_loop. Stichworte: Verträge, Invarianten. | Negativ-/Testmarkierung im Text |
| [tests/malloc_integers_.c](../../../verifast-26.01/tests/malloc_integers_.c) | Funktionen/Methoden: calloc_int32_t_wrapper, malloc_int32_t_wrapper. Stichworte: Verträge, Allokation. | — |
| [tests/match_ctor_pat.c](../../../verifast-26.01/tests/match_ctor_pat.c) | Typen: foo. Funktionen/Methoden: test. Stichworte: Verträge, Lemmas. | — |
| [tests/mul_distrib.c](../../../verifast-26.01/tests/mul_distrib.c) | Funktionen/Methoden: mul, mul_distrib_test. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [tests/multi_dim_array.c](../../../verifast-26.01/tests/multi_dim_array.c) | Typen: wrapper, S. Funktionen/Methoden: fill, init_list, main. Stichworte: Verträge, Invarianten, Lemmas. | — |
| [tests/no_evaluation_order_checks.c](../../../verifast-26.01/tests/no_evaluation_order_checks.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/no_fwrapv.c](../../../verifast-26.01/tests/no_fwrapv.c) | Funktionen/Methoden: add. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/nodecl_and_semicolon.c](../../../verifast-26.01/tests/nodecl_and_semicolon.c) | C-Quelltext | — |
| [tests/noreturn.c](../../../verifast-26.01/tests/noreturn.c) | Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/pointer_limits.c](../../../verifast-26.01/tests/pointer_limits.c) | Typen: foo. Funktionen/Methoden: test_pointer_arithmetic, test_address_of_subscript, test_address_of_field. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/preprocessor_if/define_option.c](../../../verifast-26.01/tests/preprocessor_if/define_option.c) | C-Quelltext | — |
| [tests/preprocessor_if/not_defined.c](../../../verifast-26.01/tests/preprocessor_if/not_defined.c) | C-Quelltext | — |
| [tests/preprocessor_if/parenthesis.c](../../../verifast-26.01/tests/preprocessor_if/parenthesis.c) | C-Quelltext | — |
| [tests/preprocessor_if/simple_not.c](../../../verifast-26.01/tests/preprocessor_if/simple_not.c) | C-Quelltext | — |
| [tests/preprocessor_if/simple_operators.c](../../../verifast-26.01/tests/preprocessor_if/simple_operators.c) | C-Quelltext | — |
| [tests/preprocessor_pragma/once_top.c](../../../verifast-26.01/tests/preprocessor_pragma/once_top.c) | C-Quelltext | — |
| [tests/prod_func_ptr_chunk_ftargs_convert_provertype.c](../../../verifast-26.01/tests/prod_func_ptr_chunk_ftargs_convert_provertype.c) | Funktionen/Methoden: null_init, to_verify. Stichworte: Verträge, Prädikate. | — |
| [tests/prodlemfuncptrchunk_local_lems.c](../../../verifast-26.01/tests/prodlemfuncptrchunk_local_lems.c) | Funktionen/Methoden: foo, bar. Stichworte: Verträge, Lemmas. | — |
| [tests/provenance.c](../../../verifast-26.01/tests/provenance.c) | Funktionen/Methoden: do_alias, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/provenance0.c](../../../verifast-26.01/tests/provenance0.c) | Funktionen/Methoden: provenance. Stichworte: Verträge. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/redux_nonlinear_mult.c](../../../verifast-26.01/tests/redux_nonlinear_mult.c) | Funktionen/Methoden: mult_test. Stichworte: Verträge, Lemmas. | — |
| [tests/russell_predctors.c](../../../verifast-26.01/tests/russell_predctors.c) | Typen: set. Funktionen/Methoden: Rbody, R, russell. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [tests/simplex_secondary_closes.c](../../../verifast-26.01/tests/simplex_secondary_closes.c) | Funktionen/Methoden: simplex_incompleteness. Stichworte: Verträge, Lemmas. | — |
| [tests/simplex_secondary_closes2.c](../../../verifast-26.01/tests/simplex_secondary_closes2.c) | Funktionen/Methoden: redux_incompleteness. Stichworte: Verträge, Lemmas. | — |
| [tests/sizeof_expr.c](../../../verifast-26.01/tests/sizeof_expr.c) | Funktionen/Methoden: test, test2. Stichworte: Verträge, Invarianten. | — |
| [tests/stresstest-one-plus-one.c](../../../verifast-26.01/tests/stresstest-one-plus-one.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/struct_points_to.c](../../../verifast-26.01/tests/struct_points_to.c) | Typen: foo. Funktionen/Methoden: swap_foo. Stichworte: Verträge. | — |
| [tests/subobject_provenance.c](../../../verifast-26.01/tests/subobject_provenance.c) | Typen: foo. Funktionen/Methoden: do_alias, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/test-includepath/test.c](../../../verifast-26.01/tests/test-includepath/test.c) | C-Quelltext | — |
| [tests/test-octal-number.c](../../../verifast-26.01/tests/test-octal-number.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/test-precise-predicate-pointsto.c](../../../verifast-26.01/tests/test-precise-predicate-pointsto.c) | Typen: container. Stichworte: Prädikate. | — |
| [tests/twoDimArray.c](../../../verifast-26.01/tests/twoDimArray.c) | Funktionen/Methoden: printMatrix, main. Stichworte: Verträge, Invarianten. | — |
| [tests/two_should_fails.c](../../../verifast-26.01/tests/two_should_fails.c) | Funktionen/Methoden: bar, baz, quux. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |
| [tests/typedef_enum_with_body.c](../../../verifast-26.01/tests/typedef_enum_with_body.c) | Typen: Foo. Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [tests/typedef_pointers.c](../../../verifast-26.01/tests/typedef_pointers.c) | Funktionen/Methoden: f, g. Stichworte: Verträge. | — |
| [tests/typeid.c](../../../verifast-26.01/tests/typeid.c) | Typen: S. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [tests/undeclared_structs.c](../../../verifast-26.01/tests/undeclared_structs.c) | Funktionen/Methoden: arraylist_destroy, main. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [tests/uninit.c](../../../verifast-26.01/tests/uninit.c) | Typen: foo. Funktionen/Methoden: calloc_test, uninit_raw, uninit_malloc_array, uninit_local_array, uninit_malloc_primitive, uninit_struct. Stichworte: Verträge, Allokation. | Negativ-/Testmarkierung im Text |
| [tests/uninit_local.c](../../../verifast-26.01/tests/uninit_local.c) | Funktionen/Methoden: main, main2, main3, main4. Stichworte: Verträge, Invarianten. | Negativ-/Testmarkierung im Text |
| [tests/varargs.c](../../../verifast-26.01/tests/varargs.c) | Funktionen/Methoden: max, max_varargs_ge_INT_MIN, max_n, error. Stichworte: Verträge, Invarianten, Lemmas, Fixpunkte. | — |
| [tests/variadic_macros.c](../../../verifast-26.01/tests/variadic_macros.c) | Funktionen/Methoden: foo0, foo1, foo2, test. Stichworte: Verträge. | — |
| [tests/void_cast.c](../../../verifast-26.01/tests/void_cast.c) | Funktionen/Methoden: foo, bar. Stichworte: Verträge, Prädikate. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/bugs/z3-proves-false/rt/java.lang.javaspec](../../../verifast-26.01/tests/bugs/z3-proves-false/rt/java.lang.javaspec) | Java-API-Verträge. | — |
| [tests/bugs/z3-proves-false/rt/rt.jarspec](../../../verifast-26.01/tests/bugs/z3-proves-false/rt/rt.jarspec) | Java-Modulspezifikation. | — |
| [tests/cmdline_defined_macros_in_header.h](../../../verifast-26.01/tests/cmdline_defined_macros_in_header.h) | C/C++-Header und Schnittstellenverträge. | — |
| [tests/copredicates/run.mysh](../../../verifast-26.01/tests/copredicates/run.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail, -disable_overflow_check |
| [tests/errors/context_free_pp/lib.h](../../../verifast-26.01/tests/errors/context_free_pp/lib.h) | C/C++-Header und Schnittstellenverträge. | Negativtest-Verzeichnis; Negativ-/Testmarkierung im Text |
| [tests/errors/pred_confusion/pred_confusion.h](../../../verifast-26.01/tests/errors/pred_confusion/pred_confusion.h) | C/C++-Header und Schnittstellenverträge. | Negativtest-Verzeichnis |
| [tests/lemma_ptrs_with_nonghostcallersonly/run.mysh](../../../verifast-26.01/tests/lemma_ptrs_with_nonghostcallersonly/run.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail |
| [tests/preprocessor_if/run.mysh](../../../verifast-26.01/tests/preprocessor_if/run.mysh) | Verifikations-/Testszenario für mysh. | — |
| [tests/preprocessor_pragma/once_top.h](../../../verifast-26.01/tests/preprocessor_pragma/once_top.h) | C/C++-Header und Schnittstellenverträge. | — |
| [tests/preprocessor_pragma/run.mysh](../../../verifast-26.01/tests/preprocessor_pragma/run.mysh) | Verifikations-/Testszenario für mysh. | — |
| [tests/test-includepath/Makefile](../../../verifast-26.01/tests/test-includepath/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [tests/test-includepath/dir/otherdir/otherheader.h](../../../verifast-26.01/tests/test-includepath/dir/otherdir/otherheader.h) | C/C++-Header und Schnittstellenverträge. | — |
| [tests/test-includepath/dir/somedir/someheader.h](../../../verifast-26.01/tests/test-includepath/dir/somedir/someheader.h) | C/C++-Header und Schnittstellenverträge. | — |
| [tests/test-includepath/runthistest.mysh](../../../verifast-26.01/tests/test-includepath/runthistest.mysh) | Verifikations-/Testszenario für mysh. | — |
