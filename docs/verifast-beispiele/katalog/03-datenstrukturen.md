# Sequenzielle Datenstrukturen

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Listen, Stacks, dynamische Arrays, Mengen, Maps, Bäume und Iteratoren.

**33 Dateien: 30 Programmquellen, 3 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Datenstrukturen in C

Bereich: `examples/ (einzelne Dateien)`

Abstrakte Inhalte und konkrete Heap-Repräsentation.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/Composite.c](../../../verifast-26.01/examples/Composite.c) | Typen: Node, tree, context. Funktionen/Methoden: main, create, addLeft, getNbOfNodes, rotate, disjointNil, contains, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/aplas-stack.c](../../../verifast-26.01/examples/aplas-stack.c) | Typen: node, stack. Funktionen/Methoden: lseg_inv, create_stack, push, pop, dispose, lseg_add, get_length, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/arraylist.c](../../../verifast-26.01/examples/arraylist.c) | Dynamisches Array: Länge, Zugriff, Hinzufügen, Entfernen und Freigabe. Typen: arraylist. Funktionen/Methoden: create_arraylist, list_get, list_length, list_add, list_remove_nth, list_dispose, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/cell.c](../../../verifast-26.01/examples/cell.c) | Typen: cell. Funktionen/Methoden: create_cell, cell_set, cell_inc, cell_get, cell_swap, cell_dispose, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/composite2.c](../../../verifast-26.01/examples/composite2.c) | Typen: node. Funktionen/Methoden: abort, create_tree, subtree_get_count, tree_get_count, fixup_ancestors, tree_add_left, tree_add_right, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/composite3.c](../../../verifast-26.01/examples/composite3.c) | Typen: node, tree, context. Funktionen/Methoden: count, abort, create_tree, subtree_get_count, tree_get_count, fixup_ancestors, tree_add_left, …. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | — |
| [examples/composite4.c](../../../verifast-26.01/examples/composite4.c) | Typen: node, tree, context, path. Funktionen/Methoden: tcount, tcount_nonnegative, create_node, create_tree, subtree_get_count, fixup_ancestors, tree_add_left, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/composite5.c](../../../verifast-26.01/examples/composite5.c) | Typen: node. Funktionen/Methoden: sum, create_node, create_tree, add_to_count, tree_add, tree_get_parent, main0, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/contains.c](../../../verifast-26.01/examples/contains.c) | Typen: node. Funktionen/Methoden: contains_eq_func, create_list, add, list_contains, my_eq_func, my_equals, test_contains, …. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | assume im Text |
| [examples/contains_deep.c](../../../verifast-26.01/examples/contains_deep.c) | Typen: node, cell. Funktionen/Methoden: contains_eq_func, create_list, add, list_contains, create_cell, cell_eq_func, cell_equals, …. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | assume im Text |
| [examples/doubly_linked_list.c](../../../verifast-26.01/examples/doubly_linked_list.c) | Doppelt verkettete Liste umkehren und Listen-Lemmas anwenden. Typen: node, intlist, nodeptrlist. Funktionen/Methoden: app_assoc, rev_lemma, app_to_nil, rev_app, rev_twice, reverse. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/equalsmap.c](../../../verifast-26.01/examples/equalsmap.c) | Typen: node, foo. Funktionen/Methoden: map_nil, map_cons, map_dispose, map_contains_key, foo_equals, create_foo, main. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/expr.c](../../../verifast-26.01/examples/expr.c) | Ausdrucksbaum in C aufbauen, auswerten und freigeben. Typen: literal, negation, addition. Funktionen/Methoden: create_literal, create_negation, create_addition, evaluate, dispose_expression, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/floc2010-auto.c](../../../verifast-26.01/examples/floc2010-auto.c) | Typen: node, list. Funktionen/Methoden: create_node, distinct_nodes, create_list, list_length_helper, list_length, add_lemma, list_add. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/floc2010.c](../../../verifast-26.01/examples/floc2010.c) | Typen: node, list. Funktionen/Methoden: create_node, distinct_nodes, create_list, list_length_helper, list_length, add_lemma, list_add. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/gcl.c](../../../verifast-26.01/examples/gcl.c) | Mark-and-Sweep-Garbage-Collector mit Objekt-/Wurzelmodell. Typen: stack, class, object, cons, atom, …. Funktionen/Methoden: compile, error, stack_push, stack_pop, object_list_next_absurd, object_list_nonzero, open_object_with_closed_class, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text |
| [examples/gcl0.c](../../../verifast-26.01/examples/gcl0.c) | Variante des Garbage-Collector-Beispiels. Typen: stack, class, object, cons, atom, …. Funktionen/Methoden: compile, error, stack_push, stack_pop, object_list_next_absurd, foreach_object_mono, foreach_root0_mono, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text |
| [examples/iter.c](../../../verifast-26.01/examples/iter.c) | Typen: node, llist, iter. Funktionen/Methoden: create_llist, distinct_nodes, lseg_add, llist_add, lseg_append, llist_append, llist_dispose, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/iter_with_auto.c](../../../verifast-26.01/examples/iter_with_auto.c) | Typen: node, llist, iter. Funktionen/Methoden: create_llist, distinct_nodes, lseg_add, llist_add, lseg_append, llist_append, llist_dispose, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/lists.c](../../../verifast-26.01/examples/lists.c) | Funktionen/Methoden: lseg_append, lseg_append_final, lseg_add, lseg_distinct, lseg_same_address, lseg_remove. Stichworte: Verträge, Invarianten, Lemmas. | — |
| [examples/map.c](../../../verifast-26.01/examples/map.c) | Typen: node. Funktionen/Methoden: list_cons, equals, dispose, fmap, plusOne, plusOneFunc, main. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | — |
| [examples/multiset_abstract_type.c](../../../verifast-26.01/examples/multiset_abstract_type.c) | Funktionen/Methoden: multiset_size, multiset_multiplicity, multiset_size_empty, multiset_multiplicity_empty, multiset_size_insert, multiset_multiplicity_insert. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/pure_map.c](../../../verifast-26.01/examples/pure_map.c) | Typen: color. Funktionen/Methoden: test. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/rcl.c](../../../verifast-26.01/examples/rcl.c) | Referenzzählung für zusammengesetzte Objekte. Typen: class, object, globals, cons, atom, …. Funktionen/Methoden: compile, error, ref_not_null, object_add_ref, object_release, nil_dispose, create_nil, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/set.c](../../../verifast-26.01/examples/set.c) | Typen: node, set. Funktionen/Methoden: create_set, set_add, set_contains, set_dispose, main. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte, Allokation. | — |
| [examples/sorted_bintree.c](../../../verifast-26.01/examples/sorted_bintree.c) | Binärer Suchbaum mit Einfügen, Entfernen und abstraktem Inhaltsmodell. Typen: tree, bintree. Funktionen/Methoden: t_contains, max, min, inorder, min_le_max, contains_max, contains_min, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/spouse-user.c](../../../verifast-26.01/examples/spouse-user.c) | Typen: arraylist, person. Funktionen/Methoden: main. Stichworte: Verträge, Invarianten, Lemmas. | assume im Text |
| [examples/spouse.c](../../../verifast-26.01/examples/spouse.c) | Typen: person. Funktionen/Methoden: create_person, marry, person_get_spouse, divorce, married_lemma, person_diff, spouse_diff, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | — |
| [examples/stack.c](../../../verifast-26.01/examples/stack.c) | Stack, der seine Elemente besitzt; Prädikatfamilien beschreiben Elementbesitz. Typen: node, stack, Stack, data, DataCarrier. Funktionen/Methoden: Push, RewritePushCons, Pop, IsEmpty, IsEmptyNil, Size, SizeEmptyStack, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/stack_typeparam.c](../../../verifast-26.01/examples/stack_typeparam.c) | Typen: node, stack, Stack, data, DataCarrier. Funktionen/Methoden: create_data, GetFoo, GetBar, destroy_data, check, check2. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/arraylist.h](../../../verifast-26.01/examples/arraylist.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/lists.h](../../../verifast-26.01/examples/lists.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/spouse.h](../../../verifast-26.01/examples/spouse.h) | C/C++-Header und Schnittstellenverträge. | — |
