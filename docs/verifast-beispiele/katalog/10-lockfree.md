# Lockfreie und nebenläufige Datenstrukturen

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Atomare Operationen, Shared Boxes, CAS, nebenläufige Queues, Stacks und Mengen.

**209 Dateien: 104 Programmquellen, 105 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Jayanti-Snapshot

Bereich: `examples/jayanti`

Atomare Snapshots mit einem Scanner und Schreibern; Prophecy-Schnittstelle und Client.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/jayanti/atomics.c](../../../verifast-26.01/examples/jayanti/atomics.c) | Typen: int_tracker, prophecy, wrap. Funktionen/Methoden: is_write, matches_prophecy_id, tracked_int_match_prophecy, tracked_int_reads_tracker_match_prophecy, atomic_store_int, atomic_load_int. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/jayanti/client.c](../../../verifast-26.01/examples/jayanti/client.c) | Typen: mutex, info. Funktionen/Methoden: thread1, thread2, thread3, main. Stichworte: Verträge, Prädikate. | — |
| [examples/jayanti/jayanti.c](../../../verifast-26.01/examples/jayanti/jayanti.c) | Typen: array. Funktionen/Methoden: create_array, array_write_x, array_scan, array_write_y. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/jayanti/atomics.h](../../../verifast-26.01/examples/jayanti/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/jayanti/jayanti.h](../../../verifast-26.01/examples/jayanti/jayanti.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/jayanti/popl20_prophecies.h](../../../verifast-26.01/examples/jayanti/popl20_prophecies.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/jayanti/popl20_prophecies.vfmanifest](../../../verifast-26.01/examples/jayanti/popl20_prophecies.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |

## Lock-Coupling-Set

Bereich: `examples/lcset`

Sortierte verkettete Menge mit Hand-over-Hand-Locking; nicht lockfrei, trotz gemeinsamer Einordnung bei nebenläufigen Datenstrukturen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/lcset/ghost_counters.c](../../../verifast-26.01/examples/lcset/ghost_counters.c) | Typen: info, cinfo. Funktionen/Methoden: sum, sum_append, nonneg, nonneg_sum, create_ghost_counter, ghost_counter_start_contrib, ghost_counter_increment, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/lcset/ghost_lists.c](../../../verifast-26.01/examples/lcset/ghost_lists.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/lcset/lcset.c](../../../verifast-26.01/examples/lcset/lcset.c) | Typen: node, set. Funktionen/Methoden: lseg_split, lseg_lockCount_nonnegative, lseg_merge, lseg_merge1, lseg_merge2, lseg_merge3, create_set, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/lcset/lcset_client.c](../../../verifast-26.01/examples/lcset/lcset_client.c) | Typen: space_info, set. Funktionen/Methoden: readNumber, mem_sorted_add_sorted, not_mem_sorted_remove_sorted, is_sorted_above, is_sorted_above_above, is_sorted_add_sorted, is_sorted_remove_sorted, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/lcset/locks.c](../../../verifast-26.01/examples/lcset/locks.c) | Funktionen/Methoden: lock, context, lop, unlock. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/lcset/README.md](../../../verifast-26.01/examples/lcset/README.md) | Mitgelieferte Dokumentation | — |
| [examples/lcset/atomics.h](../../../verifast-26.01/examples/lcset/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/lcset/atomics.vfmanifest](../../../verifast-26.01/examples/lcset/atomics.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/lcset/ghost_counters.gh](../../../verifast-26.01/examples/lcset/ghost_counters.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/lcset/ghost_lists.gh](../../../verifast-26.01/examples/lcset/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/lcset/lcset.h](../../../verifast-26.01/examples/lcset/lcset.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/lcset/locks.h](../../../verifast-26.01/examples/lcset/locks.h) | C/C++-Header und Schnittstellenverträge. | — |

## Multi-Compare-and-Swap

Bereich: `examples/mcas`

MCAS und RDCSS, Prophecies und Ghost-Infrastruktur. Der lokale alte Beispielindex nennt noch nicht bewiesene Hilfslemmas.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/mcas/assoc_list.c](../../../verifast-26.01/examples/mcas/assoc_list.c) | Funktionen/Methoden: mem_zip_mem_assoc_lemma, foreach_assoc_separate, foreach_assoc_unseparate, foreach_assoc_unseparate_nochange, foreach_assoc_zip_pointer_distinct, foreach_assoc2_mapfst, close_foreach_assoc2_cons, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/mcas/atomics.c](../../../verifast-26.01/examples/mcas/atomics.c) | Typen: cas_tracker. Funktionen/Methoden: create_atomic_space, dispose_atomic_space, atomic_load_pointer, my_atomic_load_pointer_operation, atomic_compare_and_store_pointer, myop, atomic_noop, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/mcas/bitops_ex.c](../../../verifast-26.01/examples/mcas/bitops_ex.c) | Funktionen/Methoden: Z_of_int_iter, Z_of_int, Z_and_Z_or_lemma, bitand_bitor_lemma, bitand_minus_lemma, bitand_minus2_lemma, bitand_bitor_1_2_lemma, …. Stichworte: Verträge, Lemmas. | — |
| [examples/mcas/ghost_cells_ex.c](../../../verifast-26.01/examples/mcas/ghost_cells_ex.c) | Typen: ghost_cell6_value. Funktionen/Methoden: create_ghost_cell3, create_ghost_cell6, ghost_cell6_update. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/mcas/ghost_counters.c](../../../verifast-26.01/examples/mcas/ghost_counters.c) | Funktionen/Methoden: ge, create_ghost_counter, ghost_counter_add, create_ghost_counter_snapshot, match_ghost_counter_snapshot. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/mcas/ghost_lists.c](../../../verifast-26.01/examples/mcas/ghost_lists.c) | Typen: int_pair. Funktionen/Methoden: create_ghost_assoc_list, ghost_assoc_list_add, ghost_assoc_list_update, ghost_assoc_list_create_member_handle, ghost_assoc_list_member_handle_lemma, create_strong_ghost_assoc_list, strong_ghost_assoc_list_add, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/mcas/listex_ex.c](../../../verifast-26.01/examples/mcas/listex_ex.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/mcas/mcas.c](../../../verifast-26.01/examples/mcas/mcas.c) | Typen: cd, mcas_entry, cas_tracker. Funktionen/Methoden: entries_separate_ith, entries_unseparate_ith, entries_length_lemma, mem_es_lemma, entry_mem_mem_es, foreach_assoc2_remove_assoc, foreach_assoc2_unremove_assoc, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/mcas/mcas_client.c](../../../verifast-26.01/examples/mcas/mcas_client.c) | Typen: interval, interval_info, mcas_entry. Funktionen/Methoden: get_interval, interval_sep, interval_unsep, shift_interval, csMem, rop, mem, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/mcas/rdcss.c](../../../verifast-26.01/examples/mcas/rdcss.c) | Typen: rdcss_descriptor, cas_tracker. Funktionen/Methoden: create_rdcss, rdcss_add_a, rdcss_add_b, rdcss_complete, context1, context2, rdcss, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/mcas/README.md](../../../verifast-26.01/examples/mcas/README.md) | Mitgelieferte Dokumentation | — |
| [examples/mcas/assoc_list.gh](../../../verifast-26.01/examples/mcas/assoc_list.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/mcas/atomics.h](../../../verifast-26.01/examples/mcas/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/mcas/bitops_ex.gh](../../../verifast-26.01/examples/mcas/bitops_ex.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/mcas/ghost_cells_ex.gh](../../../verifast-26.01/examples/mcas/ghost_cells_ex.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/mcas/ghost_counters.gh](../../../verifast-26.01/examples/mcas/ghost_counters.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/mcas/ghost_lists.gh](../../../verifast-26.01/examples/mcas/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/mcas/listex_ex.gh](../../../verifast-26.01/examples/mcas/listex_ex.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/mcas/mcas.h](../../../verifast-26.01/examples/mcas/mcas.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/mcas/mcas.mysh](../../../verifast-26.01/examples/mcas/mcas.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -assume_no_provenance, -fno-strict-aliasing |
| [examples/mcas/popl20_prophecies.h](../../../verifast-26.01/examples/mcas/popl20_prophecies.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/mcas/popl20_prophecies.vfmanifest](../../../verifast-26.01/examples/mcas/popl20_prophecies.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/mcas/rdcss.h](../../../verifast-26.01/examples/mcas/rdcss.h) | C/C++-Header und Schnittstellenverträge. | — |

## Lockfreie Queue

Bereich: `examples/queue`

Implementierung, Vertrag und Client einer lockfreien Queue; atomare und Threading-APIs gehören zum Beweisprojekt.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/queue/queue.c](../../../verifast-26.01/examples/queue/queue.c) | Typen: node, queue. Funktionen/Methoden: lseg2_distinct, lseg2_same_address, create_queue, queue_enqueue, queue_try_dequeue, queue_dispose. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/queue/queue_client.c](../../../verifast-26.01/examples/queue/queue_client.c) | Typen: message, queue. Funktionen/Methoden: create_message, messages_append_lemma, ids_ok, ids_ok_weaken, ids_ok_append_lemma, consumer, main. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/queue/atomics.h](../../../verifast-26.01/examples/queue/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/queue/atomics.vfmanifest](../../../verifast-26.01/examples/queue/atomics.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/queue/listex.gh](../../../verifast-26.01/examples/queue/listex.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/queue/queue.h](../../../verifast-26.01/examples/queue/queue.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/queue/threading.h](../../../verifast-26.01/examples/queue/threading.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/queue/threading.vfmanifest](../../../verifast-26.01/examples/queue/threading.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |

## Shared Boxes

Bereich: `examples/shared_boxes`

Gemeinsamer logischer Zustand, Locks, Queues, Stacks, Mengen, Reference Counting und Hazard Pointers. Nicht jede enthaltene Implementierung ist lockfrei.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/shared_boxes/atomic_integer.c](../../../verifast-26.01/examples/shared_boxes/atomic_integer.c) | Funktionen/Methoden: create_atomic_integer, atomic_integer_set, atomic_integer_get, atomic_integer_cas, atomic_integer_dispose. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes. | — |
| [examples/shared_boxes/cell_refcounted.c](../../../verifast-26.01/examples/shared_boxes/cell_refcounted.c) | Typen: cell, cell_client. Funktionen/Methoden: rsum, create_cell_client, set_value, get_value, dispose_client. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/coarse_grained_queue/concurrentqueue.c](../../../verifast-26.01/examples/shared_boxes/coarse_grained_queue/concurrentqueue.c) | Typen: node, queue, lock. Funktionen/Methoden: create_queue, enqueue, try_dequeue. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/concurrentqueue.c](../../../verifast-26.01/examples/shared_boxes/concurrentqueue.c) | Typen: node, queue. Funktionen/Methoden: lseg_nodes_values, lseg_split, lseg_merge, address_of, lseg_next_distinct_addresses, lseg_distinct_addresses, lseg_next_distinct, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/concurrentqueue_client.c](../../../verifast-26.01/examples/shared_boxes/concurrentqueue_client.c) | Typen: queue, thread. Funktionen/Methoden: le, producer, enqueue_lemma, consumer, try_dequeue_lemma, main. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text; assume im Text |
| [examples/shared_boxes/concurrentstack.c](../../../verifast-26.01/examples/shared_boxes/concurrentstack.c) | Typen: node, stack, stack_client, list, client_state. Funktionen/Methoden: stack, get_hp, is_valid, is_active, not_has_valid_hp, has_owner, update_hp_preserves_no_validated_hps, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/concurrentstackclient.c](../../../verifast-26.01/examples/shared_boxes/concurrentstackclient.c) | Funktionen/Methoden: has_null_provenance, consumer, my_pop_lemma, my_pop_lemma2, main. Stichworte: Verträge, Invarianten, Lemmas, Fixpunkte, Shared Boxes. | — |
| [examples/shared_boxes/cowl.c](../../../verifast-26.01/examples/shared_boxes/cowl.c) | Typen: node, list. Funktionen/Methoden: rsum, update_frac, foreach_is_handle_distinct, create_cow_list, copy_cow_list, cow_list_insert, cow_list_node_set_copy, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/datastructures/almap.c](../../../verifast-26.01/examples/shared_boxes/datastructures/almap.c) | Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/datastructures/dkalmap.c](../../../verifast-26.01/examples/shared_boxes/datastructures/dkalmap.c) | Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/datastructures/dklmap.c](../../../verifast-26.01/examples/shared_boxes/datastructures/dklmap.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/datastructures/dlset.c](../../../verifast-26.01/examples/shared_boxes/datastructures/dlset.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/datastructures/listex2.c](../../../verifast-26.01/examples/shared_boxes/datastructures/listex2.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/datastructures/lmap.c](../../../verifast-26.01/examples/shared_boxes/datastructures/lmap.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/datastructures/lset.c](../../../verifast-26.01/examples/shared_boxes/datastructures/lset.c) | Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/shared_boxes/datastructures/slset.c](../../../verifast-26.01/examples/shared_boxes/datastructures/slset.c) | Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/datastructures/slseti.c](../../../verifast-26.01/examples/shared_boxes/datastructures/slseti.c) | Funktionen/Methoden: slseti_add_contains, slseti_remove_contains, slseti_union_contains, slseti_empty_isSlset, slseti_add_isSlset, slseti_remove_isSlset, slseti_singleton_isSlset, …. Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/ghost_lists.c](../../../verifast-26.01/examples/shared_boxes/ghost_lists.c) | Funktionen/Methoden: remove_map_keys, handles_unique, ghost_list_add, ghost_list_remove, ghost_list_member_handle_lemma. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes. | — |
| [examples/shared_boxes/gotsmanlock.c](../../../verifast-26.01/examples/shared_boxes/gotsmanlock.c) | Funktionen/Methoden: init, acquire, release, finalize, merge_locks. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes. | — |
| [examples/shared_boxes/incr/bincr.c](../../../verifast-26.01/examples/shared_boxes/incr/bincr.c) | Typen: counter, mutex. Funktionen/Methoden: incrementor, observer, main. Stichworte: Verträge, Invarianten, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/incr/gincr.c](../../../verifast-26.01/examples/shared_boxes/incr/gincr.c) | Typen: counter, mutex. Funktionen/Methoden: count_update, incrementor, observer, main. Stichworte: Verträge, Invarianten, Lemmas, Allokation. | — |
| [examples/shared_boxes/incrbox.c](../../../verifast-26.01/examples/shared_boxes/incrbox.c) | Funktionen/Methoden: inc, reader, main. Stichworte: Verträge, Invarianten, Shared Boxes. | — |
| [examples/shared_boxes/interval.c](../../../verifast-26.01/examples/shared_boxes/interval.c) | Funktionen/Methoden: mem_interval_core, mem_interval, distinct_interval_core, distinct_interval, empty_interval, cons_interval, interval_split, …. Stichworte: Verträge, Invarianten, Terminierung, Lemmas. | — |
| [examples/shared_boxes/last_one_disposes.c](../../../verifast-26.01/examples/shared_boxes/last_one_disposes.c) | Typen: packet. Funktionen/Methoden: frac_same, frac_same_denom, create_packet, thread. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/shared_boxes/lcl_set.c](../../../verifast-26.01/examples/shared_boxes/lcl_set.c) | Typen: lock, node, set. Funktionen/Methoden: create_set, locate, add, contains, remove. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/linkedlist.c](../../../verifast-26.01/examples/shared_boxes/linkedlist.c) | Typen: node, list, iterator. Funktionen/Methoden: lseg_split, lseg_merge, create_list, add, remove, create_iterator, has_next, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/locks/listex2.c](../../../verifast-26.01/examples/shared_boxes/locks/listex2.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/locks/sblock.c](../../../verifast-26.01/examples/shared_boxes/locks/sblock.c) | Typen: mylock, mutex, session, myinfo, thread. Funktionen/Methoden: mylock_create, mylock_dispose, mylock_acquire, mylock_release, run, main. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes, Allokation. | assume im Text |
| [examples/shared_boxes/locks/sglock.c](../../../verifast-26.01/examples/shared_boxes/locks/sglock.c) | Typen: mylock, mutex, session, myinfo, thread. Funktionen/Methoden: mylock_create, mylock_dispose, mylock_acquire, mylock_release, run, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/shared_boxes/locks/tblock.c](../../../verifast-26.01/examples/shared_boxes/locks/tblock.c) | Typen: tlock, mutex, session, myinfo, thread. Funktionen/Methoden: mylock_create, mylock_dispose, tlock_acquire, tlock_release, run, main. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/prodcons.c](../../../verifast-26.01/examples/shared_boxes/prodcons.c) | Typen: producer_info, state. Funktionen/Methoden: produce, my_atomic_integer_set_lemma, my_atomic_integer_get_lemma, consume, consumer, producer, main. Stichworte: Verträge, Invarianten, Lemmas, Allokation. | — |
| [examples/shared_boxes/prodcons2.c](../../../verifast-26.01/examples/shared_boxes/prodcons2.c) | Typen: producer_info. Funktionen/Methoden: produce, my_atomic_integer_set_lemma, my_atomic_integer_get_lemma, consume, consumer, producer, main. Stichworte: Verträge, Invarianten, Lemmas, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/prodcons_shared_boxes.c](../../../verifast-26.01/examples/shared_boxes/prodcons_shared_boxes.c) | Typen: producer_info. Funktionen/Methoden: produce, producer, consume, consumer, main. Stichworte: Verträge, Invarianten, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/sblock.c](../../../verifast-26.01/examples/shared_boxes/sblock.c) | Typen: mylock, mutex, session, myinfo, thread. Funktionen/Methoden: mylock_create, mylock_dispose, mylock_acquire, mylock_release, run, main. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/sets/cset.c](../../../verifast-26.01/examples/shared_boxes/sets/cset.c) | Typen: cset, mutex3, sset, mutex. Funktionen/Methoden: eq_mod, eq_mod_mem, changeperm_disjoint, own_disjoint, acquire_own, release_own, ccreate, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | assume im Text |
| [examples/shared_boxes/sets/fset.c](../../../verifast-26.01/examples/shared_boxes/sets/fset.c) | Typen: llnode, mutex3, fset, mutex, gnode. Funktionen/Methoden: malloc_block_llnode_ex_distinct, linkex_distinct, unknownnode_notnil, convert_unknownnode_mutexheld, lock_freenode, unlock_lockednode, node_internal_distinct, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | assume im Text |
| [examples/shared_boxes/sets/fset2.c](../../../verifast-26.01/examples/shared_boxes/sets/fset2.c) | Typen: llnode, mutex3, fset, mutex, gnode. Funktionen/Methoden: malloc_block_llnode_ex_distinct, link_internal_distinct, link_internal_node_internal_match, link_internal_node_internal_match2, linkex_distinct, unknownnode_notnil, convert_unknownnode_mutexheld, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | assume im Text |
| [examples/shared_boxes/sets/fset3.c](../../../verifast-26.01/examples/shared_boxes/sets/fset3.c) | Typen: llnode, mutex3, fset, mutex, gnode. Funktionen/Methoden: malloc_block_llnode_ex_distinct, node_internal_distinct, link_internal_distinct, node_internal_match_link, node_internal_match_link_next, linkex_distinct, unknownnode_notnil, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | assume im Text |
| [examples/shared_boxes/sets/fset4.c](../../../verifast-26.01/examples/shared_boxes/sets/fset4.c) | Typen: llnode, mutex3, fset, mutex, gnode. Funktionen/Methoden: malloc_block_llnode_ex_distinct, node_internal_distinct, link_internal_distinct, node_internal_match_link, node_internal_match_link_next, linkex_distinct, unknownnode_notnil, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | assume im Text |
| [examples/shared_boxes/sets/ghost_counters.c](../../../verifast-26.01/examples/shared_boxes/sets/ghost_counters.c) | Typen: info, cinfo. Funktionen/Methoden: sum, sum_append, create_ghost_counter, ghost_counter_start_contrib, ghost_counter_increment, ghost_counter_decrement, ghost_counter_end_contrib, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/sets/ghost_lists.c](../../../verifast-26.01/examples/shared_boxes/sets/ghost_lists.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/sets/listex2.c](../../../verifast-26.01/examples/shared_boxes/sets/listex2.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/sets/map.c](../../../verifast-26.01/examples/shared_boxes/sets/map.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/sets/set.c](../../../verifast-26.01/examples/shared_boxes/sets/set.c) | Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/sets/slist.c](../../../verifast-26.01/examples/shared_boxes/sets/slist.c) | Funktionen/Methoden: sorted_mem_cons, sorted_mem_cons2, sorted_cons, sorted_append, sorted_mem_append, sorted_append_split, sorted_append_split2, …. Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/sets/sset.c](../../../verifast-26.01/examples/shared_boxes/sets/sset.c) | Typen: llnode, sset. Funktionen/Methoden: llnodes_distinct, llseg_appendnode, llseg_llnode_distinct, llsegs_distinct, llseg_append, llseg_append_end, screate, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/sets/wfmap.c](../../../verifast-26.01/examples/shared_boxes/sets/wfmap.c) | Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/sglock.c](../../../verifast-26.01/examples/shared_boxes/sglock.c) | Typen: mylock, mutex, session, myinfo, thread. Funktionen/Methoden: mylock_create, mylock_dispose, mylock_acquire, mylock_release, run, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/shared_boxes/shared_boxes.c](../../../verifast-26.01/examples/shared_boxes/shared_boxes.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/spinlock.c](../../../verifast-26.01/examples/shared_boxes/spinlock.c) | Typen: spinlock. Funktionen/Methoden: create_spinlock, spinlock_acquire, spinlock_release, spinlock_dispose, change_invariant. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/spinlock_with_action_perm.c](../../../verifast-26.01/examples/shared_boxes/spinlock_with_action_perm.c) | Typen: spinlock. Funktionen/Methoden: create_spinlock, spinlock_acquire, spinlock_release. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/spinlock_with_atomic_integer.c](../../../verifast-26.01/examples/shared_boxes/spinlock_with_atomic_integer.c) | Typen: spinlock. Funktionen/Methoden: create_spinlock, spinlock_acquire, my_atomic_integer_cas_lemma, spinlock_release, my_atomic_integer_set_lemma. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/stack_hp/cperm.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/cperm.c) | Funktionen/Methoden: sum, sum_append, fracsInv_helper. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/stack_hp/dlset.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/dlset.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/stack_hp/fraction_store.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/fraction_store.c) | Funktionen/Methoden: sumSnd, helper_rem_positive, helper_split, helper_join. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/stack_hp/fraction_store_example.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/fraction_store_example.c) | Typen: mutex. Funktionen/Methoden: create_mutex, mutex_acquire, ctxt, mutex_release, fs_helper_unique, mutex_dispose. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/stack_hp/ghost_counters.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/ghost_counters.c) | Typen: info, cinfo. Funktionen/Methoden: sum, sum_append, create_ghost_counter, ghost_counter_start_contrib, ghost_counter_increment, ghost_counter_decrement, ghost_counter_end_contrib, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/stack_hp/ghost_lists.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/ghost_lists.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/stack_hp/ghost_pairs.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/ghost_pairs.c) | Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/shared_boxes/stack_hp/hplib.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/hplib.c) | Typen: hprec, hpuser, linkedlist, hpRec. Funktionen/Methoden: foo, firstCollected, hprec_list_atomic_inactive, hpuser_list_atomic_inactive, hpuser_list_atomic_last_nomem, hpuser_list_atomic_split, hpuser_list_atomic_join, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/shared_boxes/stack_hp/linkedlist.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/linkedlist.c) | Typen: llnode, linkedlist. Funktionen/Methoden: llnodes_distinct, llseg_appendnode, llseg_llnode_distinct, llsegs_distinct, llseg_append, llseg_append_end, llnode_llseg_distinct, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/stack_hp/listex2.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/listex2.c) | Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/shared_boxes/stack_hp/lmultiset.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/lmultiset.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/stack_hp/lmultisetandset.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/lmultisetandset.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/shared_boxes/stack_hp/lset.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/lset.c) | Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/shared_boxes/stack_hp/mutex_impl.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/mutex_impl.c) | Typen: mutex. Funktionen/Methoden: create_mutex, mutex_acquire, ctxt, mutex_release, mutex_dispose. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/stack_hp/singleton_buffer.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/singleton_buffer.c) | Typen: singleton_buffer. Funktionen/Methoden: sb_try_enqueue, ctxt, sb_try_dequeue, sb_create, sb_dispose, consumer, producer, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/stack_hp/space_user.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/space_user.c) | Funktionen/Methoden: dispose_perm_unique, dispose_perm_helper_unique, space_user_info_create, space_user_info_zero, space_user_info_dispose, space_user_info_non_zero, space_user_info_add_user, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/shared_boxes/stack_hp/space_user_example.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/space_user_example.c) | Funktionen/Methoden: space_inv_sep, space_inv_unsep, test_create, test_dispose, test_acquire, context_lemma, test_release. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/shared_boxes/stack_hp/stack_hp.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/stack_hp.c) | Typen: node, stack_client, linkedlist, stack, hpRec. Funktionen/Methoden: node_precursor_tracked_node_fraction_distinct, node_precursor_node_tracker_distinct, node_precursor_lseg_distinct, stack_client_match, stack_client_match2, firstCollected, containsValidNode, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/shared_boxes/stack_hp/stack_leaking.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/stack_leaking.c) | Typen: node, stack. Funktionen/Methoden: create_stack, dispose_stack, stack_push, icontext, operation, stack_try_pop, stack_push_sequential, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/stack_hp/stack_leaking_client.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/stack_leaking_client.c) | Typen: value, stack. Funktionen/Methoden: stack_inv_sep, stack_inv_unsep, allClients_push, allClients_try_pop, test, stack_inv2_sep, stack_inv2_unsep, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/shared_boxes/stack_hp/test_node_tracker.c](../../../verifast-26.01/examples/shared_boxes/stack_hp/test_node_tracker.c) | Typen: node. Funktionen/Methoden: node_helper_store_trackerId, create_node_helper_tracker, test. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/shared_boxes/strong_ghost_lists.c](../../../verifast-26.01/examples/shared_boxes/strong_ghost_lists.c) | Funktionen/Methoden: ok, update_owners_preserves_keys, update_owners_preserves_other_values, update_owners_sets_values, keys_add_handle, assoc_add_handle, add_handle_lemma, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes. | — |
| [examples/shared_boxes/tblock.c](../../../verifast-26.01/examples/shared_boxes/tblock.c) | Typen: tlock, mutex, session, myinfo, thread. Funktionen/Methoden: mylock_create, mylock_dispose, tlock_acquire, tlock_release, run, main. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/ticket_lock.c](../../../verifast-26.01/examples/shared_boxes/ticket_lock.c) | Typen: ticket_lock. Funktionen/Methoden: create_ticket_lock, ticket_lock_lock, ticket_lock_unlock, ticket_lock_dispose. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/ticketlock_cap.c](../../../verifast-26.01/examples/shared_boxes/ticketlock_cap.c) | Typen: ticketlock. Funktionen/Methoden: range_append, range_mem, create_ticketlock, ticket_lock_lock, ticket_lock_unlock. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/shared_boxes/ticketlock_with_atomic_integer.c](../../../verifast-26.01/examples/shared_boxes/ticketlock_with_atomic_integer.c) | Typen: lock. Funktionen/Methoden: range_append, range_mem, create_lock, acquire, my_atomic_integer_inc_lemma, my_atomic_integer_get_lemma, release. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/shared_boxes/atomic_integer.h](../../../verifast-26.01/examples/shared_boxes/atomic_integer.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/atomics.h](../../../verifast-26.01/examples/shared_boxes/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/atomics.vfmanifest](../../../verifast-26.01/examples/shared_boxes/atomics.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/shared_boxes/coarse_grained_queue/concurrentqueue.h](../../../verifast-26.01/examples/shared_boxes/coarse_grained_queue/concurrentqueue.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/concurrentqueue.h](../../../verifast-26.01/examples/shared_boxes/concurrentqueue.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/concurrentstack.h](../../../verifast-26.01/examples/shared_boxes/concurrentstack.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/cowl.h](../../../verifast-26.01/examples/shared_boxes/cowl.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/datastructures/almap.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/almap.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/build.bat](../../../verifast-26.01/examples/shared_boxes/datastructures/build.bat) | Windows-Start-/Buildskript. | — |
| [examples/shared_boxes/datastructures/dkalmap.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/dkalmap.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/dklmap.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/dklmap.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/dlset.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/dlset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/exwitness.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/exwitness.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/listex2.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/listex2.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/lmap.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/lmap.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/lset.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/lset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/slset.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/slset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/slseti.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/slseti.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/datastructures/storder.gh](../../../verifast-26.01/examples/shared_boxes/datastructures/storder.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/gotsmanlock.h](../../../verifast-26.01/examples/shared_boxes/gotsmanlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/incr/build.bat](../../../verifast-26.01/examples/shared_boxes/incr/build.bat) | Windows-Start-/Buildskript. | — |
| [examples/shared_boxes/interval.gh](../../../verifast-26.01/examples/shared_boxes/interval.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/list.h](../../../verifast-26.01/examples/shared_boxes/list.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/locks/build.bat](../../../verifast-26.01/examples/shared_boxes/locks/build.bat) | Windows-Start-/Buildskript. | — |
| [examples/shared_boxes/locks/exwitness.gh](../../../verifast-26.01/examples/shared_boxes/locks/exwitness.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/locks/listex2.gh](../../../verifast-26.01/examples/shared_boxes/locks/listex2.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/build.bat](../../../verifast-26.01/examples/shared_boxes/sets/build.bat) | Windows-Start-/Buildskript. | Skriptoptionen (Auszug): -allow_assume |
| [examples/shared_boxes/sets/cset.h](../../../verifast-26.01/examples/shared_boxes/sets/cset.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/sets/exwitness.gh](../../../verifast-26.01/examples/shared_boxes/sets/exwitness.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/ghost_counters.gh](../../../verifast-26.01/examples/shared_boxes/sets/ghost_counters.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/ghost_lists.gh](../../../verifast-26.01/examples/shared_boxes/sets/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/listex2.gh](../../../verifast-26.01/examples/shared_boxes/sets/listex2.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/map.gh](../../../verifast-26.01/examples/shared_boxes/sets/map.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/mutex3.h](../../../verifast-26.01/examples/shared_boxes/sets/mutex3.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/sets/notes.gh](../../../verifast-26.01/examples/shared_boxes/sets/notes.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/set.gh](../../../verifast-26.01/examples/shared_boxes/sets/set.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/slist.gh](../../../verifast-26.01/examples/shared_boxes/sets/slist.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/sets/sset.h](../../../verifast-26.01/examples/shared_boxes/sets/sset.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/sets/wfmap.gh](../../../verifast-26.01/examples/shared_boxes/sets/wfmap.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/shared_boxes.gh](../../../verifast-26.01/examples/shared_boxes/shared_boxes.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/spinlock.h](../../../verifast-26.01/examples/shared_boxes/spinlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/stack_hp/atomics.h](../../../verifast-26.01/examples/shared_boxes/stack_hp/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/stack_hp/atomics.vfmanifest](../../../verifast-26.01/examples/shared_boxes/stack_hp/atomics.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/shared_boxes/stack_hp/atomics_bool.h](../../../verifast-26.01/examples/shared_boxes/stack_hp/atomics_bool.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/stack_hp/atomics_bool.vfmanifest](../../../verifast-26.01/examples/shared_boxes/stack_hp/atomics_bool.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/shared_boxes/stack_hp/atomics_int.h](../../../verifast-26.01/examples/shared_boxes/stack_hp/atomics_int.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/stack_hp/atomics_int.vfmanifest](../../../verifast-26.01/examples/shared_boxes/stack_hp/atomics_int.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/shared_boxes/stack_hp/build.bat](../../../verifast-26.01/examples/shared_boxes/stack_hp/build.bat) | Windows-Start-/Buildskript. | — |
| [examples/shared_boxes/stack_hp/cperm.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/cperm.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/cperm_ex.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/cperm_ex.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/cperm_ex2.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/cperm_ex2.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/dlset.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/dlset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/exwitness.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/exwitness.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/fraction_store.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/fraction_store.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/ghost_counters.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/ghost_counters.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/ghost_lists.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/ghost_pairs.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/ghost_pairs.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/ghost_params.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/ghost_params.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/hplib.h](../../../verifast-26.01/examples/shared_boxes/stack_hp/hplib.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/stack_hp/linkedlist.h](../../../verifast-26.01/examples/shared_boxes/stack_hp/linkedlist.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/stack_hp/listex2.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/listex2.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/lmultiset.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/lmultiset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/lmultisetandset.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/lmultisetandset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/lset.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/lset.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/space_user.gh](../../../verifast-26.01/examples/shared_boxes/stack_hp/space_user.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/stack_hp/stack_hp.h](../../../verifast-26.01/examples/shared_boxes/stack_hp/stack_hp.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/stack_hp/stack_leaking.h](../../../verifast-26.01/examples/shared_boxes/stack_hp/stack_leaking.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/strong_ghost_lists.gh](../../../verifast-26.01/examples/shared_boxes/strong_ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/shared_boxes/ticket_lock.h](../../../verifast-26.01/examples/shared_boxes/ticket_lock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/shared_boxes/ticketlock_cap.h](../../../verifast-26.01/examples/shared_boxes/ticketlock_cap.h) | C/C++-Header und Schnittstellenverträge. | — |

## Split Counter

Bereich: `examples/splitcounter`

Nebenläufiger Counter mit atomaren Operationen und Ghost-Listen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/splitcounter/client.c](../../../verifast-26.01/examples/splitcounter/client.c) | Typen: gvar, counter. Funktionen/Methoden: main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/splitcounter/ghost_lists.c](../../../verifast-26.01/examples/splitcounter/ghost_lists.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/splitcounter/splitcounter.c](../../../verifast-26.01/examples/splitcounter/splitcounter.c) | Typen: counter, reader_info. Funktionen/Methoden: create_counter, dispose_counter, incr_left, ghop_, iter, incr_right, read. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/splitcounter/atomics.h](../../../verifast-26.01/examples/splitcounter/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/splitcounter/atomics.vfmanifest](../../../verifast-26.01/examples/splitcounter/atomics.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/splitcounter/ghost_lists.gh](../../../verifast-26.01/examples/splitcounter/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/splitcounter/splitcounter.h](../../../verifast-26.01/examples/splitcounter/splitcounter.h) | C/C++-Header und Schnittstellenverträge. | — |

## Total Store Order

Bereich: `examples/tso`

Nebenläufige Programme unter einem schwächeren Speichermodell; Lock und Producer/Consumer.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/tso/cvm0.c](../../../verifast-26.01/examples/tso/cvm0.c) | Typen: class, object, cell, interval. Funktionen/Methoden: get_vararg_as_pointer, print_object, body, get_cell_properties, read_cell_contents0, ctxt, read_cell_contents, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/tso/lock.c](../../../verifast-26.01/examples/tso/lock.c) | Typen: lock. Funktionen/Methoden: unit_le, unit_le_refl, unit_le_trans, create_lock, lock_acquire, ctxt, lock_release, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/tso/prodcons.c](../../../verifast-26.01/examples/tso/prodcons.c) | Typen: buffer, state. Funktionen/Methoden: state_le, vararg_ptr_, vararg_int_, init, state_le_refl, state_le_trans, produce, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/tso/tso.h](../../../verifast-26.01/examples/tso/tso.h) | C/C++-Header und Schnittstellenverträge. | — |
