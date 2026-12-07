# Locks, Busy-Waiting und Liveness

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Spin-, Ticket-, CLH- und Cohort-Locks, Futexe, Deadlock-Vermeidung und Terminierung wartender Threads.

**100 Dateien: 41 Programmquellen, 59 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Deadlock-Vermeidung

Bereich: `examples/ (einzelne Dateien)`

Lock-Ordnungen und nebenläufige Clients.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/philosophers.c](../../../verifast-26.01/examples/philosophers.c) | Typen: philosopher, lock. Funktionen/Methoden: create_philosopher, philosopher_run, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |

## Busy-Waiting

Bereich: `examples/busywaiting`

Terminierungsargumente für Warteschleifen, FIFO, Spinlocks, Ticketlocks und Lock-Handoff.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/busywaiting/await.c](../../../verifast-26.01/examples/busywaiting/await.c) | Funktionen/Methoden: await_core, await, iter. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas. | — |
| [examples/busywaiting/bounded_fifo.c](../../../verifast-26.01/examples/busywaiting/bounded_fifo.c) | Funktionen/Methoden: N, producer, iter, consumer, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/busywaiting/busywaiting_wf.c](../../../verifast-26.01/examples/busywaiting/busywaiting_wf.c) | Funktionen/Methoden: chain0_descends_at, starts_with_from, lex0_lt_wf, chain_descends_at, lex_lt_wf. Stichworte: Verträge, Invarianten, Terminierung, Lemmas, Fixpunkte. | — |
| [examples/busywaiting/clhlock/clhlock.c](../../../verifast-26.01/examples/busywaiting/clhlock/clhlock.c) | Typen: lock, clhlock_as_ticketlock, lock_thread, clhlock_as_ticketlock_thread. Funktionen/Methoden: create_lock, create_lock_thread, acquire, release_with_ghost_op, release, dispose_lock_thead, dispose_lock. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/busywaiting/clhlock/clhlock_as_ticketlock.c](../../../verifast-26.01/examples/busywaiting/clhlock/clhlock_as_ticketlock.c) | Typen: node, clhlock_as_ticketlock, clhlock_as_ticketlock_thread. Funktionen/Methoden: create_clhlock_as_ticketlock, create_clhlock_as_ticketlock_thread, acquire_helper, iter, clhlock_as_ticketlock_acquire, clhlock_as_ticketlock_release, iter2, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/busywaiting/flexiblespecs/spinlock/spinlock.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/spinlock/spinlock.c) | Typen: spinlock. Funktionen/Methoden: create_spinlock, spinlock_acquire, spinlock_release, spinlock_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Allokation. | — |
| [examples/busywaiting/flexiblespecs/spinlock/spinlock_classic.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/spinlock/spinlock_classic.c) | Funktionen/Methoden: create_spinlock_classic, spinlock_classic_acquire, spinlock_classic_release. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/busywaiting/flexiblespecs/spinlock/tricky_client.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/spinlock/tricky_client.c) | Typen: globals, spinlock. Funktionen/Methoden: thread1, thread2, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/cohortlock.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/cohortlock.c) | Typen: cohortlock, cohort, global_round_info, beta_call_info, owner_signal_info. Funktionen/Methoden: note, absurd, cohortlock_M_nb_dims_nonneg, beta_calls_info_decreases, beta_calls_info_mono, global_owner_changed_ok, cohortlock_acquire, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | Dateioptionen: I:../.. |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ghost_lists.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ghost_lists.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/simple_classic_client.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/simple_classic_client.c) | Funktionen/Methoden: invert, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/simple_cross_thread_client.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/simple_cross_thread_client.c) | Typen: globals. Funktionen/Methoden: acquirer, releaser, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock.c) | Funktionen/Methoden: ticketlock_M_nb_dims_nonneg, ticketlock_acquire, ticketlock_release, ticketlock_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_classic.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_classic.c) | Typen: ticketlock_classic. Funktionen/Methoden: ticketlock_classic_acquire, ticketlock_classic_release, ticketlock_classic_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Shared Boxes, Allokation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_strong.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_strong.c) | Typen: ticketlock_strong, thread_info. Funktionen/Methoden: ticketlock_strong_acquire, iter, ticketlock_strong_release, ticketlock_strong_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/simple_cross_thread_client.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/simple_cross_thread_client.c) | Typen: globals. Funktionen/Methoden: N, acquirer, releaser, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/ticketlock.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/ticketlock.c) | Funktionen/Methoden: ticketlock_nb_level_dims_nonneg, ticketlock_acquire, ticketlock_release, ticketlock_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/ticketlock_classic.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/ticketlock_classic.c) | Typen: ticketlock_classic. Funktionen/Methoden: ticketlock_classic_acquire, ticketlock_classic_release, ticketlock_classic_dispose. Stichworte: Verträge, Invarianten, Prädikate, Shared Boxes, Allokation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/ticketlock_strong.c](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/ticketlock_strong.c) | Typen: ticketlock_strong, thread_info. Funktionen/Methoden: ticketlock_strong_acquire, iter, ticketlock_strong_release, ticketlock_strong_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Shared Boxes, Allokation. | — |
| [examples/busywaiting/ioliveness/echo.c](../../../verifast-26.01/examples/busywaiting/ioliveness/echo.c) | Typen: message. Funktionen/Methoden: send, tail_, main. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/ioliveness/echo_live.c](../../../verifast-26.01/examples/busywaiting/ioliveness/echo_live.c) | Typen: message. Funktionen/Methoden: send, tail_, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/ioliveness/echo_live_mt.c](../../../verifast-26.01/examples/busywaiting/ioliveness/echo_live_mt.c) | Typen: message, g. Funktionen/Methoden: send, N, sender, receiver, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/lexprod_wf.c](../../../verifast-26.01/examples/busywaiting/lexprod_wf.c) | Funktionen/Methoden: chain_descends_at, starts_with_from, chain_descends_length_eq, lexprod_lt_wf0, lexprod_lt_wf. Stichworte: Verträge, Invarianten, Terminierung, Lemmas, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/busywaiting/await.h](../../../verifast-26.01/examples/busywaiting/await.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/busywaiting.h](../../../verifast-26.01/examples/busywaiting/busywaiting.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/clhlock/atomics.h](../../../verifast-26.01/examples/busywaiting/clhlock/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/clhlock/clhlock.h](../../../verifast-26.01/examples/busywaiting/clhlock/clhlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/clhlock/clhlock_as_ticketlock.h](../../../verifast-26.01/examples/busywaiting/clhlock/clhlock_as_ticketlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/clhlock/ghost_lists.gh](../../../verifast-26.01/examples/busywaiting/clhlock/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/busywaiting/flexiblespecs/spinlock/atomics.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/spinlock/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/spinlock/spinlock.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/spinlock/spinlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/atomics.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/cohortlock.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/cohortlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ghost_lists.gh](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_classic.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_classic.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_strong.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-stronger/ticketlock_strong.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/atomics.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/ticketlock.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/ticketlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/ticketlock_classic.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/ticketlock_classic.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock/ticketlock_strong.h](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock/ticketlock_strong.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/busywaiting/lexprod.gh](../../../verifast-26.01/examples/busywaiting/lexprod.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/busywaiting/mutex.h](../../../verifast-26.01/examples/busywaiting/mutex.h) | C/C++-Header und Schnittstellenverträge. | — |

## Faire Locks und Lock-Handoff in Java

Bereich: `examples/busywaiting/flexiblespecs/ticketlock-java`

CohortLock auf Ticketlock, klassische und flexible Spezifikationen, Client-Beispiele sowie explizite terminates-Verträge.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/busywaiting/flexiblespecs/ticketlock-java/BusyWaitingHandoffClient.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/BusyWaitingHandoffClient.java) | Typen: Client, Thread1, Thread2, Program. Funktionen/Methoden: thread1, thread2, thread3, main, run. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ClassicClient.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ClassicClient.java) | Typen: Flag, Flipper, ClassicClient. Funktionen/Methoden: run, main. Stichworte: Verträge, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/CohortLock.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/CohortLock.java) | Typen: client_round_info, global_round_info, CohortLock, cohort_leader_state, Cohort. Funktionen/Methoden: min, CohortLock_not_alone_elim, acquire, alone, release. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Shared Boxes. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/DistinguishingClient.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/DistinguishingClient.java) | Typen: Client, Thread1, Program. Funktionen/Methoden: thread1, thread2, main, run. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/SimpleHandoffClient.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/SimpleHandoffClient.java) | Typen: Client, Thread1, Thread2, Program. Funktionen/Methoden: thread1, thread2, thread3, main, run. Stichworte: Verträge, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/Spinlock.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/Spinlock.java) | Typen: Spinlock. Funktionen/Methoden: acquire, release. Stichworte: Verträge, Invarianten, Terminierung, Prädikate. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/Ticketlock.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/Ticketlock.java) | Typen: Ticketlock. Funktionen/Methoden: Ticketlock_not_alone_elim, acquire, alone, release. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockClassic.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockClassic.java) | Typen: wrapper, TicketlockClassic. Funktionen/Methoden: acquire, release. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockStrong.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockStrong.java) | Typen: thread_info, TicketlockStrong. Funktionen/Methoden: TicketlockStrong_not_alone_elim, acquire, iter, alone, release. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/TrickyClient.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/TrickyClient.java) | Typen: Client, Thread1, Thread2, Program. Funktionen/Methoden: AtomicLong_state_merge_fractions, thread1, thread2, thread3, main, run. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.java](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.java) | Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Shared Boxes. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/busywaiting/flexiblespecs/ticketlock-java/CohortLock.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/CohortLock.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/README.md](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/README.md) | Mitgelieferte Dokumentation | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/Spinlock.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/Spinlock.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/Ticketlock.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/Ticketlock.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockClassic.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockClassic.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockStrong.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/TicketlockStrong.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/_atomics_.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/_atomics_.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/_busywaiting.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/_busywaiting.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/_lexprod.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/_lexprod.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/_threading.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/_threading.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/busywaitinghandoffclient.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/busywaitinghandoffclient.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/classicclient.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/classicclient.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/cohortlock.jarspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/cohortlock.jarspec) | Java-Modulspezifikation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/cohortlock.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/cohortlock.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/distinguishingclient.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/distinguishingclient.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ghost_cells.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ghost_cells.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.jarspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.jarspec) | Java-Modulspezifikation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/growing_lists.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/lib.jarspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/lib.jarspec) | Java-Modulspezifikation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/listex.javaspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/listex.javaspec) | Java-API-Verträge. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/simplehandoffclient.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/simplehandoffclient.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/spinlock.jarspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/spinlock.jarspec) | Java-Modulspezifikation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/spinlock.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/spinlock.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ticketlock.jarspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ticketlock.jarspec) | Java-Modulspezifikation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ticketlock.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ticketlock.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockclassic.jarspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockclassic.jarspec) | Java-Modulspezifikation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockclassic.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockclassic.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockstrong.jarspec](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockstrong.jarspec) | Java-Modulspezifikation. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockstrong.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/ticketlockstrong.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/busywaiting/flexiblespecs/ticketlock-java/trickyclient.jarsrc](../../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/trickyclient.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## CLH-Lock

Bereich: `examples/clhlock`

Queue-basierter Lock und seine atomaren Schnittstellen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/clhlock/clhlock.c](../../../verifast-26.01/examples/clhlock/clhlock.c) | Typen: node, lock, lock_thread. Funktionen/Methoden: create_lock, create_lock_thread, acquire, ghop, iter, release, dispose_lock_thead, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/clhlock/atomics.h](../../../verifast-26.01/examples/clhlock/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/clhlock/clhlock.h](../../../verifast-26.01/examples/clhlock/clhlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/clhlock/ghost_lists.gh](../../../verifast-26.01/examples/clhlock/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |

## Futexe und Mutex-Abstraktionen

Bereich: `examples/futexes`

Mutex-Implementierungen und klassische beziehungsweise threadübergreifende Clients.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/futexes/ghost_lists.c](../../../verifast-26.01/examples/futexes/ghost_lists.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/futexes/mutex.c](../../../verifast-26.01/examples/futexes/mutex.c) | Typen: mutex. Funktionen/Methoden: mutex_acquire, mutex_release, mutex_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte, Allokation. | — |
| [examples/futexes/mutex_classic.c](../../../verifast-26.01/examples/futexes/mutex_classic.c) | Typen: mutex_classic. Funktionen/Methoden: mutex_classic_acquire, mutex_classic_release, mutex_classic_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Allokation. | — |
| [examples/futexes/simple_classic_client.c](../../../verifast-26.01/examples/futexes/simple_classic_client.c) | Funktionen/Methoden: invert, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | — |
| [examples/futexes/simple_cross_thread_client.c](../../../verifast-26.01/examples/futexes/simple_cross_thread_client.c) | Typen: g. Funktionen/Methoden: acquirer, main. Stichworte: Verträge, Terminierung, Prädikate, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/futexes/atomics.h](../../../verifast-26.01/examples/futexes/atomics.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/futexes/futex.h](../../../verifast-26.01/examples/futexes/futex.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/futexes/ghost_lists.gh](../../../verifast-26.01/examples/futexes/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/futexes/mutex.h](../../../verifast-26.01/examples/futexes/mutex.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/futexes/mutex_classic.h](../../../verifast-26.01/examples/futexes/mutex_classic.h) | C/C++-Header und Schnittstellenverträge. | — |
