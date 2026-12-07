# Beweistechniken und Ghost-Code

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Automatisierung, präzise Prädikate, Lemmas, Fixpunkte, Funktionszeiger und induktive Beweise.

**44 Dateien: 40 Programmquellen, 4 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## C-Beweistechniken

Bereich: `examples/ (einzelne Dateien)`

Ghost-Zustand, Prädikate und Automatisierung.

### Programmquellen

| Datei
| Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/auto.c](../../../verifast-26.01/examples/auto.c) | Typen: ints. Funktionen/Methoden: ints_length, ints_length_positive, ints_length2, ints_length2_positive, m, m2. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/automation.c](../../../verifast-26.01/examples/automation.c) | Funktionen/Methoden: test1, test2, test3, test4, test5, helper, test6, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/closetest.c](../../../verifast-26.01/examples/closetest.c) | Funktionen/Methoden: foo. Stichworte: Verträge, Prädikate. | — |
| [examples/forall.c](../../../verifast-26.01/examples/forall.c) | Funktionen/Methoden: set_to_zero, increment_all. Stichworte: Verträge, Invarianten. | — |
| [examples/fractions-counting.c](../../../verifast-26.01/examples/fractions-counting.c) | Typen: C. Funktionen/Methoden: create_C, create_counter, create_ticket, dispose_ticket, dispose_counter, random, main, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/generic_pred_ctors.c](../../../verifast-26.01/examples/generic_pred_ctors.c) | Typen: MutexCell. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/ghost_field.c](../../../verifast-26.01/examples/ghost_field.c) | Typen: foo. Funktionen/Methoden: main. Stichworte: Verträge, Allokation. | — |
| [examples/public_invariant.c](../../../verifast-26.01/examples/public_invariant.c) | Typen: cell. Funktionen/Methoden: cell_pos, m. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/uniqueness.c](../../../verifast-26.01/examples/uniqueness.c) | Funktionen/Methoden: ullong__unique, u_llong_integer_unique. Stichworte: Verträge, Lemmas. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/ghostlist.gh](../../../verifast-26.01/examples/ghostlist.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/ghostlist.vfmanifest](../../../verifast-26.01/examples/ghostlist.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |

## Höhere Funktionen

Bereich: `examples/functions`

map über Listen mit reinen Callback-Funktionen und einer relationalen Inhaltsspezifikation.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/functions/functions.c](../../../verifast-26.01/examples/functions/functions.c) | Typen: node, list. Funktionen/Methoden: ith, length, create_list, addFirst, list_ith, nodes_ith, dispose_list, …. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte, Allokation. | — |

## Generische Funktionstypen

Bereich: `examples/generic_functypedef`

Parametrisierte Funktionszeigertypen mit abstrakten Verträgen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/generic_functypedef/bad_different_tparam_count.c](../../../verifast-26.01/examples/generic_functypedef/bad_different_tparam_count.c) | Funktionen/Methoden: fun. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/generic_functypedef/bad_different_tparam_count_2.c](../../../verifast-26.01/examples/generic_functypedef/bad_different_tparam_count_2.c) | Funktionen/Methoden: fun, accept_fun_t_int. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/generic_functypedef/bad_different_tparam_count_3.c](../../../verifast-26.01/examples/generic_functypedef/bad_different_tparam_count_3.c) | Funktionen/Methoden: fun, accept_fun_t_int, call_function_that_accepts_fun_t. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/generic_functypedef/bad_no_proof_of_function_type.c](../../../verifast-26.01/examples/generic_functypedef/bad_no_proof_of_function_type.c) | Funktionen/Methoden: fun, accept_fun_t_int. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/generic_functypedef/bad_nonmatching_type_parameter.c](../../../verifast-26.01/examples/generic_functypedef/bad_nonmatching_type_parameter.c) | Funktionen/Methoden: fun, accept_fun_t_int, call_function_that_accepts_fun_t. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/generic_functypedef/bad_nonmatching_type_parameter_2.c](../../../verifast-26.01/examples/generic_functypedef/bad_nonmatching_type_parameter_2.c) | Funktionen/Methoden: fun, accept_fun_t_int, call_function_that_accepts_fun_t. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/generic_functypedef/bad_nonmatching_type_parameter_3.c](../../../verifast-26.01/examples/generic_functypedef/bad_nonmatching_type_parameter_3.c) | Funktionen/Methoden: fun. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/generic_functypedef/nongeneric_test.c](../../../verifast-26.01/examples/generic_functypedef/nongeneric_test.c) | Funktionen/Methoden: fun, accept_fun_t, myfun123. Stichworte: Verträge, Prädikate. | — |
| [examples/generic_functypedef/sunnydayscenariotest.c](../../../verifast-26.01/examples/generic_functypedef/sunnydayscenariotest.c) | Funktionen/Methoden: fun, accept_fun_t_int, call_function_that_accepts_fun_t. Stichworte: Verträge, Prädikate. | — |
| [examples/generic_functypedef/sunnydayscenariotest_with_functypeparam.c](../../../verifast-26.01/examples/generic_functypedef/sunnydayscenariotest_with_functypeparam.c) | Funktionen/Methoden: fun2, fun, accept_fun_t_int, call_function_that_accepts_fun_t. Stichworte: Verträge, Prädikate. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/generic_functypedef/runtests.mysh](../../../verifast-26.01/examples/generic_functypedef/runtests.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail |

## Lemma-Funktionszeiger

Bereich: `examples/lemmafuncptr`

Erzeugen, Weiterreichen und Anwenden von Beweis-Funktionszeigern.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/lemmafuncptr/lemmafuncptr.c](../../../verifast-26.01/examples/lemmafuncptr/lemmafuncptr.c) | Funktionen/Methoden: test, quux, test2. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/lemmafuncptr/lemmafuncptr_duplication_invalid.c](../../../verifast-26.01/examples/lemmafuncptr/lemmafuncptr_duplication_invalid.c) | Funktionen/Methoden: test. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/lemmafuncptr/lemmafuncptr_duplication_valid.c](../../../verifast-26.01/examples/lemmafuncptr/lemmafuncptr_duplication_valid.c) | Funktionen/Methoden: test1, test2, test3, test4, test_all. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/lemmafuncptr/lemmafuncptr_fraction_invalid.c](../../../verifast-26.01/examples/lemmafuncptr/lemmafuncptr_fraction_invalid.c) | Funktionen/Methoden: test. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/lemmafuncptr/lemmafuncptr_fraction_valid.c](../../../verifast-26.01/examples/lemmafuncptr/lemmafuncptr_fraction_valid.c) | Funktionen/Methoden: test. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/lemmafuncptr/lemmafuncptr_produce_invalid.c](../../../verifast-26.01/examples/lemmafuncptr/lemmafuncptr_produce_invalid.c) | Funktionen/Methoden: lemma1, main. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/lemmafuncptr/linkedlist_with_lemmaptr.c](../../../verifast-26.01/examples/lemmafuncptr/linkedlist_with_lemmaptr.c) | Typen: node, list. Funktionen/Methoden: lseg_zero, create_list, add, update_last_curr. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | — |
| [examples/lemmafuncptr/odd_even_lemmas.c](../../../verifast-26.01/examples/lemmafuncptr/odd_even_lemmas.c) | Typen: nat. Funktionen/Methoden: odd_lemma, even_lemma, int_of_nat, int_of_nat_nonneg, produce_chunks, main_lemma. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/lemmafuncptr/split_inductive_proof.c](../../../verifast-26.01/examples/lemmafuncptr/split_inductive_proof.c) | Typen: tree. Funktionen/Methoden: max, tree_height, tree_height_is_positive_normal_recursion, node_height, leaf_height, split_proof_implementation, produce_split_proof_container, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |

## Verschachtelte Induktion

Bereich: `examples/nested_induction`

Varianten verschachtelter induktiver Beweise; die einzelnen Teststände und das mysh-Skript zusammen betrachten.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/nested_induction/double_induction.c](../../../verifast-26.01/examples/nested_induction/double_induction.c) | Funktionen/Methoden: check_equal_switch_args, check_equal_double_recursion_base1, check_equal_double_recursion_base2, check_equal_double_recursion, int_of_nat_injective, check_equal_iterative_base1, check_equal_iterative_base2, …. Stichworte: Verträge, Invarianten, Terminierung, Lemmas, Fixpunkte. | — |
| [examples/nested_induction/nested_induction_correct.c](../../../verifast-26.01/examples/nested_induction/nested_induction_correct.c) | Funktionen/Methoden: induction1_0, induction1_2_1, induction1_2_2, induction2_0_1, induction2_0_2, induction3. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/nested_induction/nested_induction_incorrect1.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect1.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect2.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect2.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect3.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect3.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect4.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect4.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect5.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect5.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect6.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect6.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect7.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect7.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect8.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect8.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/nested_induction/nested_induction_incorrect9.c](../../../verifast-26.01/examples/nested_induction/nested_induction_incorrect9.c) | Funktionen/Methoden: induction. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/nested_induction/nested_induction.mysh](../../../verifast-26.01/examples/nested_induction/nested_induction.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail |
