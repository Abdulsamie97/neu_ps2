# Verifikationswettbewerbe

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

FM 2012, VSTTE 2010/2012, VerifyThis 2016 und VACID-0. Die bewiesenen Eigenschaften unterscheiden sich je Aufgabe.

**40 Dateien: 29 Programmquellen, 11 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## FM 2012

Bereich: `examples/fm2012`

Längstes gemeinsames Präfix, Suffix-Arrays und Baumoperationen mit alternativen Beweisen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/fm2012/SuffixArray.java](../../../verifast-26.01/examples/fm2012/SuffixArray.java) | Typen: SuffixArray. Funktionen/Methoden: select, lcp, compare, sort, main. Stichworte: Verträge, Prädikate, Fixpunkte. | — |
| [examples/fm2012/problem1-alternative.c](../../../verifast-26.01/examples/fm2012/problem1-alternative.c) | Funktionen/Methoden: lcp. Stichworte: Verträge, Invarianten, Terminierung, Fixpunkte. | — |
| [examples/fm2012/problem1-alternative2.c](../../../verifast-26.01/examples/fm2012/problem1-alternative2.c) | Funktionen/Methoden: ok, lcp. Stichworte: Verträge, Invarianten, Terminierung, Fixpunkte. | — |
| [examples/fm2012/problem1-split.c](../../../verifast-26.01/examples/fm2012/problem1-split.c) | Funktionen/Methoden: ints_split_exact, ints_join_exact, lcp. Stichworte: Verträge, Terminierung, Lemmas, Fixpunkte. | — |
| [examples/fm2012/problem1.c](../../../verifast-26.01/examples/fm2012/problem1.c) | Funktionen/Methoden: lcp. Stichworte: Verträge, Terminierung, Fixpunkte. | — |
| [examples/fm2012/problem2.java](../../../verifast-26.01/examples/fm2012/problem2.java) | Typen: bintree, PrefixSumRec. Funktionen/Methoden: power, note, pow2_gt_zero, flatten_bintree_of_list, even_lemma, array_slice_to_array_tree0, treesum, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | assume im Text |
| [examples/fm2012/problem3-alternative.c](../../../verifast-26.01/examples/fm2012/problem3-alternative.c) | Typen: tree. Funktionen/Methoden: min_value, p_, Tree_inv, sorted_between, sorted_between_weaken, delete_min_sorted_between, sorted, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/fm2012/problem3.c](../../../verifast-26.01/examples/fm2012/problem3.c) | Typen: tree. Funktionen/Methoden: min_value, p_, Tree_inv, sorted_between, sorted_between_weaken, delete_min_sorted_between, sorted, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/fm2012/range.c](../../../verifast-26.01/examples/fm2012/range.c) | Funktionen/Methoden: mem_range_, mem_range. Stichworte: Verträge, Lemmas. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/fm2012/fm2012.mysh](../../../verifast-26.01/examples/fm2012/fm2012.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -disable_overflow_check |
| [examples/fm2012/range.gh](../../../verifast-26.01/examples/fm2012/range.gh) | Ghost-Header / Beweisbibliothek. | — |

## VACID-0

Bereich: `examples/vacid-0`

Arraybasierter Heap als Prioritätswarteschlange, mit Heap- und Permutationsmodell.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/vacid-0/Problem3.c](../../../verifast-26.01/examples/vacid-0/Problem3.c) | Typen: heap. Funktionen/Methoden: is_heap, is_heap_except_more, is_heap_update, create_heap, exch, is_heap_remove_except, is_heap_swap, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text |

## VerifyThis 2016

Bereich: `examples/verifythis2016`

Matrixmultiplikation, Baumbarriere und Baumtraversierung in Java.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/verifythis2016/matmul.java](../../../verifast-26.01/examples/verifythis2016/matmul.java) | Typen: Math. Funktionen/Methoden: matrix_elem, matrix_multiply_elem, matrixMultiply. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/verifythis2016/tree_barrier.java](../../../verifast-26.01/examples/verifythis2016/tree_barrier.java) | Typen: AtomicBoolean, tree, Node. Funktionen/Methoden: get, set, grab, get_op, ungrab, set_op, barrier. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/verifythis2016/tree_traversal.java](../../../verifast-26.01/examples/verifythis2016/tree_traversal.java) | Typen: tree, Tree. Funktionen/Methoden: node_count, node_count_positive, tree_nonnull, markTree. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/verifythis2016/verify.mysh](../../../verifast-26.01/examples/verifythis2016/verify.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -disable_overflow_check |

## VSTTE 2010

Bereich: `examples/vstte2010`

Kleine Algorithmusaufgaben, unter anderem Array-Inversion.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/vstte2010/problem1.c](../../../verifast-26.01/examples/vstte2010/problem1.c) | Funktionen/Methoden: le, max_func, plus, le_mult_compat, mult_congr_l, problem1. Stichworte: Verträge, Invarianten, Terminierung, Lemmas, Fixpunkte. | — |
| [examples/vstte2010/problem2.c](../../../verifast-26.01/examples/vstte2010/problem2.c) | Funktionen/Methoden: between, is_inverse, forall_with_index_take_is_inverse, forall_between_remove_max, forall_between_weaken, forall_between_distinct, forall_between_distinct_mem, …. Stichworte: Verträge, Invarianten, Lemmas, Fixpunkte. | — |
| [examples/vstte2010/problem3.java](../../../verifast-26.01/examples/vstte2010/problem3.java) | Typen: Node, Problem3. Funktionen/Methoden: Lseg_add, Lseg_to_List, findFirstZero. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/vstte2010/problem4.java](../../../verifast-26.01/examples/vstte2010/problem4.java) | Typen: NQueens. Funktionen/Methoden: consistent, allconsistent, take_consistent, append_consistent, append_allconsistent, take_allconsistent, not_consistent_monotonic, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/vstte2010/problem5.java](../../../verifast-26.01/examples/vstte2010/problem5.java) | Typen: LinkedList, AmortizedQueue, Program. Funktionen/Methoden: copy, New, Cons, Concat, reverse, front, tail, …. Stichworte: Verträge, Prädikate, Lemmas. | — |

## VSTTE 2012

Bereich: `examples/vstte2012`

Two-Way-Sort, Kombinatoren, Queue, Baumrekonstruktion und Breitensuche. Die README beschreibt ausdrücklich Grenzen einzelner Beweise.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/vstte2012/problem1/problem1.java](../../../verifast-26.01/examples/vstte2012/problem1/problem1.java) | Two-Way-Sort: Sortierung, Permutation und Terminierung laut mitgelieferter README. Typen: Problem1. Funktionen/Methoden: is_sorted, is_sorted_lemma, swap, two_way_sort. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/vstte2012/problem2/problem2.java](../../../verifast-26.01/examples/vstte2012/problem2/problem2.java) | Kombinatorreduktion; Terminierung nur unter der in der README genannten Einschränkung. Typen: term, Term, TerminatingReduction, ParityTest. Funktionen/Methoden: createK, createS, createApply, do_step, reduction, size, noS, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/vstte2012/problem2/values/Combinators.java](../../../verifast-26.01/examples/vstte2012/problem2/values/Combinators.java) | Typen: value, term, Term. Funktionen/Methoden: reduces_to_val, reduces_to_app_l, reduces_to_app_r, reduces_to_trans, asTerm, mkApp, K0, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/vstte2012/problem3/problem3.c](../../../verifast-26.01/examples/vstte2012/problem3/problem3.c) | Queue mit create, clear, head, push und pop; README nennt ein noch unbewiesenes Hilfslemma. Typen: ring_buffer. Funktionen/Methoden: is_split_up, is_split_up_fp, bighead_size, bigtail_size, ring_buffer_create, ring_buffer_push, ring_buffer_clear, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/vstte2012/problem3/problem3_alt.c](../../../verifast-26.01/examples/vstte2012/problem3/problem3_alt.c) | Typen: ring_buffer. Funktionen/Methoden: ring_buffer_create, ring_buffer_dispose, ring_buffer_clear, ring_buffer_head, ring_buffer_push, ring_buffer_pop, ring_buffer_is_full, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | — |
| [examples/vstte2012/problem4/treerec.c](../../../verifast-26.01/examples/vstte2012/problem4/treerec.c) | Baumrekonstruktion; reine Modellfunktion und C-Implementierung, mit unterschiedlichem Terminierungsumfang. Typen: result, tree, build_result, check_result, list. Funktionen/Methoden: test_suite, max_func, le_max, max_le_max, build_rec_sound, depths_head, build_rec_complete, …. Stichworte: Verträge, Terminierung, Lemmas, Fixpunkte. | — |
| [examples/vstte2012/problem4/treerec_list.c](../../../verifast-26.01/examples/vstte2012/problem4/treerec_list.c) | Typen: node, list. Funktionen/Methoden: create_list, list_push, list_is_empty, list_head, list_pop, list_dispose, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/vstte2012/problem4/treerec_tree.c](../../../verifast-26.01/examples/vstte2012/problem4/treerec_tree.c) | Typen: tree. Funktionen/Methoden: create_leaf, create_node, tree_is_leaf, tree_destruct_node, tree_dispose. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/vstte2012/problem5/listex2.c](../../../verifast-26.01/examples/vstte2012/problem5/listex2.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/vstte2012/problem5/lset.c](../../../verifast-26.01/examples/vstte2012/problem5/lset.c) | Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/vstte2012/problem5/problem5.c](../../../verifast-26.01/examples/vstte2012/problem5/problem5.c) | Breitensuche: Existenz eines Pfads der Ergebnislänge; Minimalität und Vollständigkeit sind laut README nicht bewiesen. Typen: vertex, vertex_set. Funktionen/Methoden: vsnode_distinct, vsseg_append, vs_empty, vs_isempty, vs_add, vs_singleton, vs_remove, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/vstte2012/README.txt](../../../verifast-26.01/examples/vstte2012/README.txt) | Mitgelieferte Dokumentation / Textdatei | — |
| [examples/vstte2012/problem3/problem3.h](../../../verifast-26.01/examples/vstte2012/problem3/problem3.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/vstte2012/problem4/treerec_list.h](../../../verifast-26.01/examples/vstte2012/problem4/treerec_list.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/vstte2012/problem4/treerec_tree.h](../../../verifast-26.01/examples/vstte2012/problem4/treerec_tree.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/vstte2012/problem5/exwitness.gh](../../../verifast-26.01/examples/vstte2012/problem5/exwitness.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/vstte2012/problem5/listex2.gh](../../../verifast-26.01/examples/vstte2012/problem5/listex2.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/vstte2012/problem5/lset.gh](../../../verifast-26.01/examples/vstte2012/problem5/lset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/vstte2012/run.mysh](../../../verifast-26.01/examples/vstte2012/run.mysh) | Verifikations-/Testszenario für mysh. | — |
