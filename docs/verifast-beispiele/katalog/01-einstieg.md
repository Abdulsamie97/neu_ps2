# Einstieg und C-Tutorial

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Verträge, Heap-Besitz, Prädikate und schrittweise ausgebaute Beispiele. Aufgaben und Lösungen sind getrennt ausgewiesen.

**112 Dateien: 106 Programmquellen, 6 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Counter: schrittweise Abstraktion

Bereich: `examples/ (einzelne Dateien)`

Counter ohne Prädikat, mit Prädikat und mit automatischem Öffnen/Schließen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/counter.c](../../../verifast-26.01/examples/counter.c) | Counter ohne Repräsentationsprädikat. Typen: Counter. Funktionen/Methoden: init, increment, dispose, swap, main. Stichworte: Verträge, Allokation. | — |
| [examples/counter_with_pred.c](../../../verifast-26.01/examples/counter_with_pred.c) | Counter mit gekapseltem Repräsentationsprädikat. Typen: Counter. Funktionen/Methoden: init, increment, dispose, swap, get, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/counter_with_pred_auto.c](../../../verifast-26.01/examples/counter_with_pred_auto.c) | Counter mit automatischem Öffnen und Schließen des Prädikats. Typen: Counter. Funktionen/Methoden: init, increment, dispose, swap, get, main. Stichworte: Verträge, Prädikate, Allokation. | — |

## Weitere C-Tutorialbeispiele

Bereich: `examples/tutorial`

Grundlagen, Counter, Listen, Stack und Queue; hinzu kommen HTTP, Producer/Consumer und fein granulare Nebenläufigkeit.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/tutorial/basics.c](../../../verifast-26.01/examples/tutorial/basics.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/tutorial/counter_example.c](../../../verifast-26.01/examples/tutorial/counter_example.c) | Typen: counter. Funktionen/Methoden: create_counter, inc, get, swap, dispose, main. Stichworte: Verträge, Allokation. | — |
| [examples/tutorial/finegrained/finegrained.c](../../../verifast-26.01/examples/tutorial/finegrained/finegrained.c) | Funktionen/Methoden: negate_x, main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/tutorial/http.c](../../../verifast-26.01/examples/tutorial/http.c) | Typen: string_buffer, mutex, reader, writer, server_socket, …. Funktionen/Methoden: handle_connection, main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/tutorial/lemptrs.c](../../../verifast-26.01/examples/tutorial/lemptrs.c) | Funktionen/Methoden: read_lines, write_lines, foreach_small_large_string, main. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/tutorial/list.c](../../../verifast-26.01/examples/tutorial/list.c) | Typen: node, list. Funktionen/Methoden: create_list, add, add_helper, list_length, list_length_helper, dispose, main, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [examples/tutorial/ll.c](../../../verifast-26.01/examples/tutorial/ll.c) | Typen: list, node, linkedlist. Funktionen/Methoden: create_node, create_list, appendlemma, appendlemma2, appendlemma3, add_iterative, add_recursive, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/tutorial/owicki-gries.c](../../../verifast-26.01/examples/tutorial/owicki-gries.c) | Typen: counter, session, lock, thread. Funktionen/Methoden: create_session, inc, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/tutorial/producer-consumer.c](../../../verifast-26.01/examples/tutorial/producer-consumer.c) | Typen: producer, list, lock, consumer, thread. Funktionen/Methoden: create_producer, produce, create_consumer, consume, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/tutorial/queue.c](../../../verifast-26.01/examples/tutorial/queue.c) | Typen: ilist, node, queue. Funktionen/Methoden: lseg_add, create, enqueue, dequeue, dispose, main. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/tutorial/stack_example.c](../../../verifast-26.01/examples/tutorial/stack_example.c) | Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, stack_dispose, main. Stichworte: Verträge, Invarianten, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/tutorial/ecoop-tutorial.pptx](../../../verifast-26.01/examples/tutorial/ecoop-tutorial.pptx) | Begleitpräsentation. | — |
| [examples/tutorial/finegrained/threading.h](../../../verifast-26.01/examples/tutorial/finegrained/threading.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/tutorial/lists.h](../../../verifast-26.01/examples/tutorial/lists.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/tutorial/tutorial.docx](../../../verifast-26.01/examples/tutorial/tutorial.docx) | Begleitdokument. | — |

## Weitere C-Tutoriallösungen

Bereich: `examples/tutorial/solutions`

Annotierte Lösungen zu Basics, Counter, Stack und vier Ausbaustufen einer Liste.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/tutorial/solutions/basics_solution.c](../../../verifast-26.01/examples/tutorial/solutions/basics_solution.c) | Funktionen/Methoden: inc, abs, main. Stichworte: Verträge. | — |
| [examples/tutorial/solutions/counter_client_solution.c](../../../verifast-26.01/examples/tutorial/solutions/counter_client_solution.c) | Typen: counter. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/tutorial/solutions/counter_solution.c](../../../verifast-26.01/examples/tutorial/solutions/counter_solution.c) | Typen: counter. Funktionen/Methoden: create_counter, inc, swap, counter_get, dispose. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/tutorial/solutions/list_solution_part1.c](../../../verifast-26.01/examples/tutorial/solutions/list_solution_part1.c) | Typen: node, list. Funktionen/Methoden: create_list, add, add_helper, dispose, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/tutorial/solutions/list_solution_part2.c](../../../verifast-26.01/examples/tutorial/solutions/list_solution_part2.c) | Typen: node, list. Funktionen/Methoden: create_list, add, add_helper, list_length, list_length_helper, dispose, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/tutorial/solutions/list_solution_part3.c](../../../verifast-26.01/examples/tutorial/solutions/list_solution_part3.c) | Typen: node, list, listval. Funktionen/Methoden: listval_length, create_list, add, add_helper, list_length, list_length_helper, dispose, …. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte, Allokation. | — |
| [examples/tutorial/solutions/list_solution_part4.c](../../../verifast-26.01/examples/tutorial/solutions/list_solution_part4.c) | Typen: node, list, listval. Funktionen/Methoden: listval_length, create_list, add, add_helper, list_length, list_length_helper, dispose, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/tutorial/solutions/stack_solution.c](../../../verifast-26.01/examples/tutorial/solutions/stack_solution.c) | Typen: node, stack, list. Funktionen/Methoden: create_stack, stack_push, stack_pop, stack_dispose, main. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/tutorial/solutions/counter_spec.h](../../../verifast-26.01/examples/tutorial/solutions/counter_spec.h) | C/C++-Header und Schnittstellenverträge. | — |

## C-Tutorial: Aufgaben

Bereich: `tutorial`

42 Übungsstände, häufig ohne die noch zu ergänzenden Verträge. Nicht als fertig verifizierte Programme behandeln.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tutorial/account.c](../../../verifast-26.01/tutorial/account.c) | Ein Konto anlegen, den Saldo ändern und den Speicher freigeben. Typen: account. Funktionen/Methoden: create_account, account_set_balance, account_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/byref.c](../../../verifast-26.01/tutorial/byref.c) | Filtern mit Zeigern auf Zeiger und veränderlichen Verweisen. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/characters.c](../../../verifast-26.01/tutorial/characters.c) | Zeichenpuffer rekursiv lesen und ausgeben. Funktionen/Methoden: getchar, putchar, malloc, getchars, putchars, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/characters_loop.c](../../../verifast-26.01/tutorial/characters_loop.c) | Zeichenpuffer mit Schleifen; Teilstücke aufteilen und zusammenführen. Funktionen/Methoden: getchar, putchar, malloc, getchars, putchars, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/deposit.c](../../../verifast-26.01/tutorial/deposit.c) | Einzahlen mit Nachbedingung über den neuen Kontostand. Typen: account. Funktionen/Methoden: create_account, account_get_balance, account_set_balance, account_deposit, account_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/dispose.c](../../../verifast-26.01/tutorial/dispose.c) | Rekursive Freigabe einer Knotenliste. Typen: node, stack. Funktionen/Methoden: create_stack, stack_is_empty, stack_push, stack_pop, nodes_dispose, stack_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/family.c](../../../verifast-26.01/tutorial/family.c) | Callback-Kontext mit Prädikatfamilien. Typen: node, stack, neq_a_data. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/family0.c](../../../verifast-26.01/tutorial/family0.c) | Vorstufe des Filterbeispiels mit Prädikatfamilien. Typen: node, stack, neq_a_data. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/filter.c](../../../verifast-26.01/tutorial/filter.c) | Stack mit einer Callback-Funktion filtern. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/fixpoints.c](../../../verifast-26.01/tutorial/fixpoints.c) | Reine mathematische Funktionen für Stack-Inhalte. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, stack_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/foreach.c](../../../verifast-26.01/tutorial/foreach.c) | Elementweise Besitzprädikate für generische Container. Typen: node, stack, vector. Funktionen/Methoden: create_stack, stack_push, stack_is_empty, stack_pop, stack_dispose, input_char, input_int, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/fractions.c](../../../verifast-26.01/tutorial/fractions.c) | Leserechte über Fractional Permissions zwischen Threads aufteilen. Typen: tree, fold_data, thread. Funktionen/Methoden: rand, fac, make_tree, tree_fold, folder, start_fold_thread, join_fold_thread, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/fractions0.c](../../../verifast-26.01/tutorial/fractions0.c) | Vorstufe gemeinsam gelesener Baumdaten. Typen: tree, fold_data, thread. Funktionen/Methoden: rand, fac, make_tree, tree_fold, folder, start_fold_thread, join_fold_thread, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/generics.c](../../../verifast-26.01/tutorial/generics.c) | Generischer Stack und Ownership der gespeicherten Objekte. Typen: node, stack, point. Funktionen/Methoden: create_stack, stack_push, stack_reverse, stack_dispose, create_point, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/illegal_access2.c](../../../verifast-26.01/tutorial/illegal_access2.c) | Didaktische ungültige Speicherzugriffe. Typen: account. Funktionen/Methoden: account_set_balance, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/leaks.c](../../../verifast-26.01/tutorial/leaks.c) | Dauerhaft laufender Pulse-Counter und bewusst behandelte Ressourcen. Typen: counter, mutex, count_pulses_data. Funktionen/Methoden: wait_for_source, wait_for_pulse, sleep, print_int, count_pulses, count_pulses_async, print_count, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/lemma.c](../../../verifast-26.01/tutorial/lemma.c) | Listenprädikat und Listensegment durch Lemmas ineinander überführen. Typen: node. | Übungsstand |
| [tutorial/limit.c](../../../verifast-26.01/tutorial/limit.c) | Konto mit Untergrenze und Ein-/Auszahlungen. Typen: account. Funktionen/Methoden: create_account, account_get_balance, account_deposit, account_withdraw, account_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/malloc_block.c](../../../verifast-26.01/tutorial/malloc_block.c) | Allokationsblock und Voraussetzung für free. Typen: account. Funktionen/Methoden: main. Stichworte: Allokation. | Übungsstand |
| [tutorial/map.c](../../../verifast-26.01/tutorial/map.c) | Höhere Funktion map über Stack-Elemente und Callback-Verträge. Typen: node, stack, plus_a_data. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_map, stack_map, nodes_dispose, stack_dispose, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/memcmp.c](../../../verifast-26.01/tutorial/memcmp.c) | Speicherinhalte vergleichen. Funktionen/Methoden: memcmp. | Übungsstand |
| [tutorial/memcpy.c](../../../verifast-26.01/tutorial/memcpy.c) | Nicht überlappende Speicherbereiche kopieren. Funktionen/Methoden: memcpy, memcpy1, test. | Übungsstand |
| [tutorial/mutexes.c](../../../verifast-26.01/tutorial/mutexes.c) | Gemeinsamen veränderlichen Zustand durch Mutex schützen. Typen: counter, mutex, count_pulses_data. Funktionen/Methoden: wait_for_pulse, sleep, print_int, count_pulses, count_pulses_async, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/overflow.c](../../../verifast-26.01/tutorial/overflow.c) | Addition und Schutz vor arithmetischem Überlauf. Funktionen/Methoden: int_add, main. | Übungsstand |
| [tutorial/popn.c](../../../verifast-26.01/tutorial/popn.c) | Mehrere Stack-Elemente entfernen; Schleifeninvariante und Anzahl. Typen: node, stack. Funktionen/Methoden: create_stack, stack_is_empty, nodes_get_sum, stack_get_sum, stack_push, stack_pop, stack_popn, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/precise.c](../../../verifast-26.01/tutorial/precise.c) | Präzise Prädikate und Zusammenführen von Teilberechtigungen. Typen: tree, fold_data, thread. Funktionen/Methoden: rand, fac, make_tree, dispose_tree, tree_fold, folder, start_fold_thread, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/precise_bad_merge.c](../../../verifast-26.01/tutorial/precise_bad_merge.c) | Didaktischer Grenzfall beim Zusammenführen von Permissions; nicht pauschal als erfolgreiche Lösung behandeln. Funktionen/Methoden: main. | Übungsstand |
| [tutorial/pred.c](../../../verifast-26.01/tutorial/pred.c) | Kontozustand hinter einem abstrakten Prädikat verbergen. Typen: account. Funktionen/Methoden: create_account, account_get_balance, account_deposit, account_withdraw, account_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/predctors.c](../../../verifast-26.01/tutorial/predctors.c) | Prädikatkonstruktoren für parametrisierte Container-Verträge. Typen: node, stack, vector. Funktionen/Methoden: create_stack, stack_push, stack_is_empty, stack_pop, stack_dispose, input_char, input_int, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/push_all.c](../../../verifast-26.01/tutorial/push_all.c) | Stacks verketten und Listen-Segmente zusammenfügen. Typen: node, stack. Funktionen/Methoden: create_stack, stack_get_count, stack_push_all, stack_push, stack_pop, stack_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/reverse.c](../../../verifast-26.01/tutorial/reverse.c) | Stack umkehren; append-/reverse-Beziehungen beweisen. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, stack_reverse, stack_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/stack.c](../../../verifast-26.01/tutorial/stack.c) | Verketteter Stack mit push, pop und dispose. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, stack_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/stack_tuerk.c](../../../verifast-26.01/tutorial/stack_tuerk.c) | Stack durchlaufen mit Tuerk-Schleifenvertrag. Typen: node, stack. Funktionen/Methoden: stack_get_count. | Übungsstand |
| [tutorial/strlen.c](../../../verifast-26.01/tutorial/strlen.c) | Länge eines nullterminierten Strings. Funktionen/Methoden: strlen, main. | Übungsstand |
| [tutorial/students.c](../../../verifast-26.01/tutorial/students.c) | Dynamische Arrays von Studentendaten und Eingaben. Funktionen/Methoden: read_int, read_line, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/sum.c](../../../verifast-26.01/tutorial/sum.c) | Summation über Stack-Knoten; die Sicherheitsbeweise sind von einer Inhalts-Spezifikation zu unterscheiden. Typen: node, stack. Funktionen/Methoden: create_stack, stack_is_empty, nodes_get_sum, stack_get_sum, stack_push, stack_pop, stack_dispose, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/sum_full.c](../../../verifast-26.01/tutorial/sum_full.c) | Stack-Summe mit inhaltlichem Modell und stärkerem Vertrag. Typen: node, stack. Funktionen/Methoden: create_stack, nodes_get_sum, stack_get_sum, stack_push, stack_pop, stack_dispose, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/threads.c](../../../verifast-26.01/tutorial/threads.c) | Baumberechnung auf Threads verteilen und Ergebnisse zusammenführen. Typen: tree, sum_data, thread. Funktionen/Methoden: rand, fac, make_tree, tree_compute_sum_facs, summator, start_sum_thread, join_sum_thread, …. Stichworte: Allokation. | Übungsstand |
| [tutorial/threads0.c](../../../verifast-26.01/tutorial/threads0.c) | Baum-Faltung als Ausgangspunkt für die Thread-Variante. Typen: tree. Funktionen/Methoden: rand, fac, make_tree, tree_compute_sum_facs, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/tuerk.c](../../../verifast-26.01/tutorial/tuerk.c) | Zeichenpuffer mit Schleifen-Vor- und Nachbedingungen statt klassischer Invariante. Funktionen/Methoden: getchar, putchar, malloc, getchars, putchars, main. Stichworte: Allokation. | Übungsstand |
| [tutorial/values.c](../../../verifast-26.01/tutorial/values.c) | Logische Darstellung gespeicherter Stack-Werte. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_dispose. Stichworte: Allokation. | Übungsstand |
| [tutorial/xor.c](../../../verifast-26.01/tutorial/xor.c) | Zeichenpuffer elementweise mit XOR verändern. Funktionen/Methoden: getchar, putchar, malloc, getchars, xorchars, putchars, main. Stichworte: Allokation. | Übungsstand |

## C-Tutorial: Lösungen

Bereich: `tutorial_solutions`

Annotierte Gegenstücke zu den gleichnamigen Aufgaben; einzelne didaktische Fehlerfälle und besondere Prüfoptionen bleiben zu beachten.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tutorial_solutions/account.c](../../../verifast-26.01/tutorial_solutions/account.c) | Ein Konto anlegen, den Saldo ändern und den Speicher freigeben. Typen: account. Funktionen/Methoden: create_account, account_set_balance, account_dispose, main. Stichworte: Verträge, Allokation. | — |
| [tutorial_solutions/byref.c](../../../verifast-26.01/tutorial_solutions/byref.c) | Filtern mit Zeigern auf Zeiger und veränderlichen Verweisen. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/characters.c](../../../verifast-26.01/tutorial_solutions/characters.c) | Zeichenpuffer rekursiv lesen und ausgeben. Funktionen/Methoden: getchar, putchar, malloc, getchars, putchars, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/characters_loop.c](../../../verifast-26.01/tutorial_solutions/characters_loop.c) | Zeichenpuffer mit Schleifen; Teilstücke aufteilen und zusammenführen. Funktionen/Methoden: getchar, putchar, malloc, split_characters_chunk, merge_characters_chunk, getchars, putchars, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [tutorial_solutions/deposit.c](../../../verifast-26.01/tutorial_solutions/deposit.c) | Einzahlen mit Nachbedingung über den neuen Kontostand. Typen: account. Funktionen/Methoden: create_account, account_get_balance, account_set_balance, account_deposit, account_dispose, main. Stichworte: Verträge, Allokation. | — |
| [tutorial_solutions/dispose.c](../../../verifast-26.01/tutorial_solutions/dispose.c) | Rekursive Freigabe einer Knotenliste. Typen: node, stack. Funktionen/Methoden: create_stack, stack_is_empty, stack_push, stack_pop, nodes_dispose, stack_dispose, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/family.c](../../../verifast-26.01/tutorial_solutions/family.c) | Callback-Kontext mit Prädikatfamilien. Typen: node, stack, neq_a_data. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/family0.c](../../../verifast-26.01/tutorial_solutions/family0.c) | Vorstufe des Filterbeispiels mit Prädikatfamilien. Typen: node, stack, neq_a_data. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/filter.c](../../../verifast-26.01/tutorial_solutions/filter.c) | Stack mit einer Callback-Funktion filtern. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_filter, stack_filter, nodes_dispose, stack_dispose, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/fixpoints.c](../../../verifast-26.01/tutorial_solutions/fixpoints.c) | Reine mathematische Funktionen für Stack-Inhalte. Typen: node, stack, ints. Funktionen/Methoden: ints_head, create_stack, stack_push, stack_pop, stack_dispose, main. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | — |
| [tutorial_solutions/foreach.c](../../../verifast-26.01/tutorial_solutions/foreach.c) | Elementweise Besitzprädikate für generische Container. Typen: node, stack, vector. Funktionen/Methoden: create_stack, stack_push, stack_is_empty, stack_pop, stack_dispose, input_char, input_int, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/fractions.c](../../../verifast-26.01/tutorial_solutions/fractions.c) | Leserechte über Fractional Permissions zwischen Threads aufteilen. Typen: tree, fold_data, thread. Funktionen/Methoden: rand, fac, make_tree, tree_fold, folder, start_fold_thread, join_fold_thread, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/fractions0.c](../../../verifast-26.01/tutorial_solutions/fractions0.c) | Vorstufe gemeinsam gelesener Baumdaten. Typen: tree, fold_data, thread. Funktionen/Methoden: rand, fac, make_tree, tree_fold, folder, start_fold_thread, join_fold_thread, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/generics.c](../../../verifast-26.01/tutorial_solutions/generics.c) | Generischer Stack und Ownership der gespeicherten Objekte. Typen: node, stack, point. Funktionen/Methoden: create_stack, stack_push, stack_reverse, stack_dispose, create_point, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/illegal_access2.c](../../../verifast-26.01/tutorial_solutions/illegal_access2.c) | Didaktische ungültige Speicherzugriffe. Typen: account. Funktionen/Methoden: account_set_balance, main. Stichworte: Verträge, Allokation. | — |
| [tutorial_solutions/leaks.c](../../../verifast-26.01/tutorial_solutions/leaks.c) | Dauerhaft laufender Pulse-Counter und bewusst behandelte Ressourcen. Typen: counter, mutex, count_pulses_data. Funktionen/Methoden: wait_for_source, wait_for_pulse, sleep, print_int, count_pulses, count_pulses_async, print_count, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tutorial_solutions/lemma.c](../../../verifast-26.01/tutorial_solutions/lemma.c) | Listenprädikat und Listensegment durch Lemmas ineinander überführen. Typen: node. Funktionen/Methoden: nodes_to_lseg_lemma, lseg_to_nodes_lemma. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [tutorial_solutions/limit.c](../../../verifast-26.01/tutorial_solutions/limit.c) | Konto mit Untergrenze und Ein-/Auszahlungen. Typen: account. Funktionen/Methoden: create_account, account_get_balance, account_deposit, account_withdraw, account_dispose, main. Stichworte: Verträge, Allokation. | — |
| [tutorial_solutions/malloc_block.c](../../../verifast-26.01/tutorial_solutions/malloc_block.c) | Allokationsblock und Voraussetzung für free. Typen: account. Funktionen/Methoden: main. Stichworte: Verträge, Allokation. | — |
| [tutorial_solutions/map.c](../../../verifast-26.01/tutorial_solutions/map.c) | Höhere Funktion map über Stack-Elemente und Callback-Verträge. Typen: node, stack, plus_a_data. Funktionen/Methoden: create_stack, stack_push, stack_pop, nodes_map, stack_map, nodes_dispose, stack_dispose, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/memcmp.c](../../../verifast-26.01/tutorial_solutions/memcmp.c) | Speicherinhalte vergleichen. Funktionen/Methoden: memcmp. Stichworte: Verträge. | — |
| [tutorial_solutions/memcpy.c](../../../verifast-26.01/tutorial_solutions/memcpy.c) | Nicht überlappende Speicherbereiche kopieren. Funktionen/Methoden: memcpy, memcpy1, test. Stichworte: Verträge. | — |
| [tutorial_solutions/mutexes.c](../../../verifast-26.01/tutorial_solutions/mutexes.c) | Gemeinsamen veränderlichen Zustand durch Mutex schützen. Typen: counter, mutex, count_pulses_data. Funktionen/Methoden: wait_for_pulse, sleep, print_int, count_pulses, count_pulses_async, main. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tutorial_solutions/overflow.c](../../../verifast-26.01/tutorial_solutions/overflow.c) | Addition und Schutz vor arithmetischem Überlauf. Funktionen/Methoden: int_add, main. Stichworte: Verträge. | — |
| [tutorial_solutions/popn.c](../../../verifast-26.01/tutorial_solutions/popn.c) | Mehrere Stack-Elemente entfernen; Schleifeninvariante und Anzahl. Typen: node, stack. Funktionen/Methoden: create_stack, stack_is_empty, nodes_get_sum, stack_get_sum, stack_push, stack_pop, stack_popn, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/precise.c](../../../verifast-26.01/tutorial_solutions/precise.c) | Präzise Prädikate und Zusammenführen von Teilberechtigungen. Typen: tree, fold_data, thread. Funktionen/Methoden: rand, fac, make_tree, dispose_tree, tree_fold, folder, start_fold_thread, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/precise_bad_merge.c](../../../verifast-26.01/tutorial_solutions/precise_bad_merge.c) | Didaktischer Grenzfall beim Zusammenführen von Permissions; nicht pauschal als erfolgreiche Lösung behandeln. Funktionen/Methoden: merge_bar, main. Stichworte: Verträge, Prädikate, Lemmas. | assume im Text |
| [tutorial_solutions/pred.c](../../../verifast-26.01/tutorial_solutions/pred.c) | Kontozustand hinter einem abstrakten Prädikat verbergen. Typen: account. Funktionen/Methoden: create_account, account_get_balance, account_deposit, account_withdraw, account_dispose, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/predctors.c](../../../verifast-26.01/tutorial_solutions/predctors.c) | Prädikatkonstruktoren für parametrisierte Container-Verträge. Typen: node, stack, vector. Funktionen/Methoden: create_stack, stack_push, stack_is_empty, stack_pop, stack_dispose, input_char, input_int, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/push_all.c](../../../verifast-26.01/tutorial_solutions/push_all.c) | Stacks verketten und Listen-Segmente zusammenfügen. Typen: node, stack. Funktionen/Methoden: create_stack, nodes_to_lseg_lemma, lseg_to_nodes_lemma, lseg_add_lemma, stack_get_count, lseg_append_lemma, stack_push_all, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [tutorial_solutions/reverse.c](../../../verifast-26.01/tutorial_solutions/reverse.c) | Stack umkehren; append-/reverse-Beziehungen beweisen. Typen: node, stack, ints. Funktionen/Methoden: ints_head, create_stack, stack_push, stack_pop, ints_append_nil_lemma, ints_append_assoc_lemma, stack_reverse, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [tutorial_solutions/stack.c](../../../verifast-26.01/tutorial_solutions/stack.c) | Verketteter Stack mit push, pop und dispose. Typen: node, stack. Funktionen/Methoden: create_stack, stack_push, stack_pop, stack_dispose, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/stack_tuerk.c](../../../verifast-26.01/tutorial_solutions/stack_tuerk.c) | Stack durchlaufen mit Tuerk-Schleifenvertrag. Typen: node, stack. Funktionen/Methoden: stack_get_count. Stichworte: Verträge, Prädikate. | — |
| [tutorial_solutions/strlen.c](../../../verifast-26.01/tutorial_solutions/strlen.c) | Länge eines nullterminierten Strings. Funktionen/Methoden: strlen, main. Stichworte: Verträge. | — |
| [tutorial_solutions/students.c](../../../verifast-26.01/tutorial_solutions/students.c) | Dynamische Arrays von Studentendaten und Eingaben. Funktionen/Methoden: read_int, read_line, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/sum.c](../../../verifast-26.01/tutorial_solutions/sum.c) | Summation über Stack-Knoten; die Sicherheitsbeweise sind von einer Inhalts-Spezifikation zu unterscheiden. Typen: node, stack. Funktionen/Methoden: create_stack, stack_is_empty, nodes_get_sum, stack_get_sum, stack_push, stack_pop, stack_dispose, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/sum_full.c](../../../verifast-26.01/tutorial_solutions/sum_full.c) | Stack-Summe mit inhaltlichem Modell und stärkerem Vertrag. Typen: node, stack, ints. Funktionen/Methoden: ints_head, create_stack, ints_sum, nodes_get_sum, stack_get_sum, stack_push, stack_pop, …. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | — |
| [tutorial_solutions/threads.c](../../../verifast-26.01/tutorial_solutions/threads.c) | Baumberechnung auf Threads verteilen und Ergebnisse zusammenführen. Typen: tree, sum_data, thread. Funktionen/Methoden: rand, fac, make_tree, tree_compute_sum_facs, summator, start_sum_thread, join_sum_thread, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/threads0.c](../../../verifast-26.01/tutorial_solutions/threads0.c) | Baum-Faltung als Ausgangspunkt für die Thread-Variante. Typen: tree. Funktionen/Methoden: rand, fac, make_tree, tree_compute_sum_facs, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [tutorial_solutions/tuerk.c](../../../verifast-26.01/tutorial_solutions/tuerk.c) | Zeichenpuffer mit Schleifen-Vor- und Nachbedingungen statt klassischer Invariante. Funktionen/Methoden: getchar, putchar, malloc, getchars, putchars, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/values.c](../../../verifast-26.01/tutorial_solutions/values.c) | Logische Darstellung gespeicherter Stack-Werte. Typen: node, stack, ints. Funktionen/Methoden: create_stack, stack_push, stack_dispose. Stichworte: Verträge, Prädikate, Allokation. | — |
| [tutorial_solutions/xor.c](../../../verifast-26.01/tutorial_solutions/xor.c) | Zeichenpuffer elementweise mit XOR verändern. Funktionen/Methoden: getchar, putchar, malloc, getchars, xorchars, putchars, main. Stichworte: Verträge, Prädikate, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tutorial_solutions/Makefile](../../../verifast-26.01/tutorial_solutions/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
