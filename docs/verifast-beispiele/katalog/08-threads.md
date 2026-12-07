# Threads und Synchronisation

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Thread-Erzeugung, gemeinsame Daten, Permissions, Barrieren und Monitore.

**29 Dateien: 19 Programmquellen, 10 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Kleine Thread-Beispiele in C

Bereich: `examples/ (einzelne Dateien)`

Thread-Verträge und gemeinsam genutzter Zustand.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/alt_threading.c](../../../verifast-26.01/examples/alt_threading.c) | Typen: thread. Funktionen/Methoden: thread_start, thread_join, increment, read_int, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/barrier.c](../../../verifast-26.01/examples/barrier.c) | Typen: barrier, mutex, phase, data, thread. Funktionen/Methoden: create_barrier, barrier, barrier_dispose, thread1, enter, bexit, thread2, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/concurrent_cell.c](../../../verifast-26.01/examples/concurrent_cell.c) | Typen: cell, mutex, trace. Funktionen/Methoden: is_prefix, is_prefix_refl, execute_trace, cell_create, increment, decrement, cas, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | Dateioptionen: disable_overflow_check |
| [examples/concurrent_cell2.c](../../../verifast-26.01/examples/concurrent_cell2.c) | Typen: trace. Funktionen/Methoden: is_good_prefix, execute_trace, create_atomic_int, last_seen_allowed, atomic_dec, atomic_load, atomic_cas, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/contrib.c](../../../verifast-26.01/examples/contrib.c) | Typen: sum, session, lock, contribute_info, thread. Funktionen/Methoden: contribute, main. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes, Allokation. | — |
| [examples/counting_threads.c](../../../verifast-26.01/examples/counting_threads.c) | Typen: thread. Funktionen/Methoden: m, process. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/gui-app.c](../../../verifast-26.01/examples/gui-app.c) | Typen: widget. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/gui-gtk.c](../../../verifast-26.01/examples/gui-gtk.c) | Typen: widget. Funktionen/Methoden: gui_init, gui_window_new, gui_widget_show, gui_main. Stichworte: Allokation. | — |
| [examples/icap_mt_event_loop.c](../../../verifast-26.01/examples/icap_mt_event_loop.c) | Typen: eloop. Funktionen/Methoden: eloop_dup, eloop_loop, eloop_signal, eloop_when. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |
| [examples/incr.c](../../../verifast-26.01/examples/incr.c) | Typen: counter, mutex. Funktionen/Methoden: incrementor, main. Stichworte: Verträge, Invarianten, Allokation. | — |
| [examples/pthreads.c](../../../verifast-26.01/examples/pthreads.c) | Typen: quad. Funktionen/Methoden: threadfn, run_instance, main. Stichworte: Verträge, Prädikate. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/gui.h](../../../verifast-26.01/examples/gui.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/icap_mt_event_loop.h](../../../verifast-26.01/examples/icap_mt_event_loop.h) | C/C++-Header und Schnittstellenverträge. | — |

## Gemeinsamer monotoner Counter

Bereich: `examples/incr_box`

Ein Thread inkrementiert; ein anderer vergleicht zwei Lesezugriffe. Shared Boxes modellieren zulässige Änderungen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/incr_box/incr_box.c](../../../verifast-26.01/examples/incr_box/incr_box.c) | Typen: counter, lock. Funktionen/Methoden: counter_lock_split_fractions, incrementor, main. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/incr_box/threading.c](../../../verifast-26.01/examples/incr_box/threading.c) | Typen: run_closure, lock. Funktionen/Methoden: thread_start, create_lock, lock_acquire, lock_release. Stichworte: Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/incr_box/threading.h](../../../verifast-26.01/examples/incr_box/threading.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/incr_box/threading.vfmanifest](../../../verifast-26.01/examples/incr_box/threading.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |

## Monitore und Condition Variables

Bereich: `examples/monitors`

Buffer, Bounded Buffer, Barrier, Barbershop und Readers/Writers; Schwerpunkt Deadlock-Freiheit.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/monitors/barbershop.c](../../../verifast-26.01/examples/monitors/barbershop.c) | Typen: barbershop, mutex, condvar. Funktionen/Methoden: get_haircut1, get_haircut2, get_next_customer, finished_cut_customer, get_haircut_thread, finished_cut_customer_thread, get_next_customer_thread, …. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte, Allokation. | — |
| [examples/monitors/barrier.c](../../../verifast-26.01/examples/monitors/barrier.c) | Typen: barrier, mutex, condvar. Funktionen/Methoden: wait_barrier, wait_barrier_thread, main. Stichworte: Verträge, Invarianten, Fixpunkte, Allokation. | — |
| [examples/monitors/bounded_buffer.c](../../../verifast-26.01/examples/monitors/bounded_buffer.c) | Typen: buffer, queue, mutex, condvar. Funktionen/Methoden: consumer, producer, consumer_thread, producer_thread, main. Stichworte: Verträge, Invarianten, Fixpunkte, Allokation. | — |
| [examples/monitors/buffer.c](../../../verifast-26.01/examples/monitors/buffer.c) | Typen: buffer, queue, mutex, condvar. Funktionen/Methoden: consumer, producer, consumer_thread, producer_thread, main. Stichworte: Verträge, Invarianten, Fixpunkte, Allokation. | — |
| [examples/monitors/ghost_counters.c](../../../verifast-26.01/examples/monitors/ghost_counters.c) | Typen: node. Funktionen/Methoden: create_node, g_val_nat, foo0, foo, foo1, dec_node, inc_node, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/monitors/readers_writers.c](../../../verifast-26.01/examples/monitors/readers_writers.c) | Typen: read_write, mutex. Funktionen/Methoden: writer, reader, reader_thread, writer_thread, main. Stichworte: Verträge, Invarianten, Fixpunkte, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/monitors/README.md](../../../verifast-26.01/examples/monitors/README.md) | Mitgelieferte Dokumentation | — |
| [examples/monitors/ghost_counters.gh](../../../verifast-26.01/examples/monitors/ghost_counters.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/monitors/monitors.h](../../../verifast-26.01/examples/monitors/monitors.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/monitors/monitors.vfmanifest](../../../verifast-26.01/examples/monitors/monitors.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/monitors/queues.h](../../../verifast-26.01/examples/monitors/queues.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/monitors/queues.vfmanifest](../../../verifast-26.01/examples/monitors/queues.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
