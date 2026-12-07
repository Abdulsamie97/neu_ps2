# Rust-Tutorial und Rust-Fallstudien

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Unsafe-Code, Ownership, Borrowing, sichere Abstraktionen und der Vergleich annotierter Bibliotheken mit ihren Originalen.

**451 Dateien: 405 Programmquellen, 46 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Rust-Tutorial: Begleitdateien

Bereich: `rust_tutorials`

Metadaten des Tutorial-Verzeichnisses.

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [rust_tutorials/.gitignore](../../../verifast-26.01/rust_tutorials/.gitignore) | Projektbegleitdatei. | — |

## Rust-Tutorial: Aufgaben

Bereich: `rust_tutorials/purely_unsafe/problems`

Unsafe-Rust-Übungen von Account und Stack bis zu Permissions, Threads und Lemma-Funktionszeigern.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [rust_tutorials/purely_unsafe/problems/account.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/account.rs) | Ein Konto anlegen, den Saldo ändern und den Speicher freigeben. Typen: Account. Funktionen/Methoden: create, set_balance, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/account_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/account_unwind.rs) | Typen: Account. Funktionen/Methoden: create, set_balance, dispose, main. Stichworte: Allokation. | Übungsstand |
| [rust_tutorials/purely_unsafe/problems/byref.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/byref.rs) | Filtern mit Zeigern auf Zeiger und veränderlichen Verweisen. Typen: Node, Stack. Funktionen/Methoden: filter_nodes, dispose_nodes, create, push, pop, filter, dispose, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/bytes.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/bytes.rs) | Funktionen/Methoden: read_byte, write_byte, alloc, read_bytes, write_bytes, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/bytes_loop.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/bytes_loop.rs) | Funktionen/Methoden: read_byte, write_byte, alloc, read_bytes, write_bytes, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/copy_nonoverlapping.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/copy_nonoverlapping.rs) | Funktionen/Methoden: copy_nonoverlapping, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/deposit.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/deposit.rs) | Einzahlen mit Nachbedingung über den neuen Kontostand. Typen: Account. Funktionen/Methoden: create, get_balance, set_balance, deposit, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/deposit_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/deposit_unwind.rs) | Typen: Account. Funktionen/Methoden: create, get_balance, set_balance, deposit, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/dispose.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/dispose.rs) | Rekursive Freigabe einer Knotenliste. Typen: Node, Stack. Funktionen/Methoden: dispose_nodes, create, is_empty, push, pop, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/filter.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/filter.rs) | Stack mit einer Callback-Funktion filtern. Typen: Node, Stack. Funktionen/Methoden: filter_nodes, dispose_nodes, create, push, pop, filter, dispose, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/fixpoints.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/fixpoints.rs) | Reine mathematische Funktionen für Stack-Inhalte. Typen: Node, Stack. Funktionen/Methoden: create, push, pop, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/foreach.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/foreach.rs) | Elementweise Besitzprädikate für generische Container. Typen: Node, Stack, Vector. Funktionen/Methoden: create, push, is_empty, pop, dispose, input_char, input_i32, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/fractions.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/fractions.rs) | Leserechte über Fractional Permissions zwischen Threads aufteilen. Typen: Sendable, Tree. Funktionen/Methoden: spawn, join, wrapping_fib, make, compute_sum_fibs, compute_product_fibs, print_u64, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/generics.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/generics.rs) | Generischer Stack und Ownership der gespeicherten Objekte. Typen: Node, Stack, Point. Funktionen/Methoden: create, push, is_empty, pop, reverse, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/leaks.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/leaks.rs) | Dauerhaft laufender Pulse-Counter und bewusst behandelte Ressourcen. Typen: Sendable, CountPulsesData, PrintCountData. Funktionen/Methoden: spawn, create_mutex, acquire, release, wait_for_source, wait_for_pulse, print_u32, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/lemma.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/lemma.rs) | Listenprädikat und Listensegment durch Lemmas ineinander überführen. Typen: Node. | Übungsstand |
| [rust_tutorials/purely_unsafe/problems/lemptrs.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/lemptrs.rs) | Funktionen/Methoden: read_lines, write_lines, main. | Übungsstand |
| [rust_tutorials/purely_unsafe/problems/limit.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/limit.rs) | Konto mit Untergrenze und Ein-/Auszahlungen. Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/limit_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/limit_unwind.rs) | Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/map.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/map.rs) | Höhere Funktion map über Stack-Elemente und Callback-Verträge. Typen: Node, Stack. Funktionen/Methoden: map_nodes, dispose_nodes, create, push, pop, map, dispose, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/memcmp.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/memcmp.rs) | Speicherinhalte vergleichen. Funktionen/Methoden: memcmp. | Übungsstand |
| [rust_tutorials/purely_unsafe/problems/mutexes.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/mutexes.rs) | Gemeinsamen veränderlichen Zustand durch Mutex schützen. Typen: Sendable, CountPulsesData. Funktionen/Methoden: spawn, create_mutex, acquire, release, wait_for_pulse, print_u32, count_pulses, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/mutexes_native.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/mutexes_native.rs) | Typen: Sendable, CountPulsesData. Funktionen/Methoden: spawn, wait_for_pulse, print_u32, count_pulses, count_pulses_async, main. | Übungsstand; Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [rust_tutorials/purely_unsafe/problems/popn.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/popn.rs) | Mehrere Stack-Elemente entfernen; Schleifeninvariante und Anzahl. Typen: Node, Stack. Funktionen/Methoden: get_nodes_sum, create, is_empty, get_sum, push, pop, popn, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/precise.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/precise.rs) | Präzise Prädikate und Zusammenführen von Teilberechtigungen. Typen: Sendable, Tree. Funktionen/Methoden: spawn, join, wrapping_fib, make, compute_sum_fibs, compute_product_fibs, dispose, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/precise_bad_merge.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/precise_bad_merge.rs) | Didaktischer Grenzfall beim Zusammenführen von Permissions; nicht pauschal als erfolgreiche Lösung behandeln. Funktionen/Methoden: main. | Übungsstand |
| [rust_tutorials/purely_unsafe/problems/precise_platform.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/precise_platform.rs) | Typen: Tree, FoldData. Funktionen/Methoden: random_int, fac, make, dispose, fold, folder, start_fold_thread, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths extern:../../../tests/rust/unverified/platform disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/pred.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/pred.rs) | Kontozustand hinter einem abstrakten Prädikat verbergen. Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/pred_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/pred_unwind.rs) | Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/predctors.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/predctors.rs) | Prädikatkonstruktoren für parametrisierte Container-Verträge. Typen: Node, Stack, Vector. Funktionen/Methoden: create, push, is_empty, pop, dispose, input_char, input_i32, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/push_all.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/push_all.rs) | Stacks verketten und Listen-Segmente zusammenfügen. Typen: Node, Stack. Funktionen/Methoden: create, get_count, push_all, push, pop, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/reverse.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/reverse.rs) | Stack umkehren; append-/reverse-Beziehungen beweisen. Typen: Node, Stack. Funktionen/Methoden: create, push, pop, reverse, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/stack.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/stack.rs) | Verketteter Stack mit push, pop und dispose. Typen: Node, Stack. Funktionen/Methoden: create, push, pop, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/stack_tuerk.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/stack_tuerk.rs) | Stack durchlaufen mit Tuerk-Schleifenvertrag. Typen: Node, Stack. Funktionen/Methoden: stack_get_count. | Übungsstand; Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/sum.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/sum.rs) | Summation über Stack-Knoten; die Sicherheitsbeweise sind von einer Inhalts-Spezifikation zu unterscheiden. Typen: Node, Stack. Funktionen/Methoden: get_nodes_sum, create, is_empty, get_sum, push, pop, dispose, …. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/sum_full.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/sum_full.rs) | Stack-Summe mit inhaltlichem Modell und stärkerem Vertrag. Typen: Node, Stack. Funktionen/Methoden: get_nodes_sum, create, get_sum, push, pop, dispose, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/threads.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/threads.rs) | Baumberechnung auf Threads verteilen und Ergebnisse zusammenführen. Typen: Sendable, Tree. Funktionen/Methoden: spawn, join, wrapping_fib, make, compute_sum_fibs, print_u64, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/threads0.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/threads0.rs) | Baum-Faltung als Ausgangspunkt für die Thread-Variante. Typen: Tree. Funktionen/Methoden: wrapping_fib, make, compute_sum_fibs, print_u64, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/tuerk.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/tuerk.rs) | Zeichenpuffer mit Schleifen-Vor- und Nachbedingungen statt klassischer Invariante. Funktionen/Methoden: read_byte, write_byte, alloc, read_bytes, write_bytes, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/problems/values.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/values.rs) | Logische Darstellung gespeicherter Stack-Werte. Typen: Node, Stack. Funktionen/Methoden: create, push, dispose. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/problems/xor.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/problems/xor.rs) | Zeichenpuffer elementweise mit XOR verändern. Funktionen/Methoden: read_byte, write_byte, alloc, read_bytes, xor_bytes, write_bytes, main. Stichworte: Allokation. | Übungsstand; Dateioptionen: ignore_unwind_paths disable_overflow_check |

## Rust-Tutorial: Lösungen

Bereich: `rust_tutorials/purely_unsafe/solutions`

Annotierte Lösungen; verify.mysh dokumentiert pro Beispiel unter anderem Unwind-, Overflow- und Assume-Optionen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [rust_tutorials/purely_unsafe/solutions/account.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/account.rs) | Ein Konto anlegen, den Saldo ändern und den Speicher freigeben. Typen: Account. Funktionen/Methoden: create, set_balance, dispose, main. Stichworte: Verträge, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/account_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/account_unwind.rs) | Typen: Account. Funktionen/Methoden: create, set_balance, dispose, main. Stichworte: Verträge, Allokation. | — |
| [rust_tutorials/purely_unsafe/solutions/byref.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/byref.rs) | Filtern mit Zeigern auf Zeiger und veränderlichen Verweisen. Typen: Node, Stack. Funktionen/Methoden: filter_nodes, dispose_nodes, create, push, pop, filter, dispose, …. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/bytes.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/bytes.rs) | Funktionen/Methoden: read_byte, write_byte, alloc, read_bytes, write_bytes, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/bytes_loop.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/bytes_loop.rs) | Funktionen/Methoden: read_byte, write_byte, alloc, bytes_add_byte, read_bytes, write_bytes, main. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/copy_nonoverlapping.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/copy_nonoverlapping.rs) | Funktionen/Methoden: copy_nonoverlapping, main. Stichworte: Verträge, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/deposit.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/deposit.rs) | Einzahlen mit Nachbedingung über den neuen Kontostand. Typen: Account. Funktionen/Methoden: create, get_balance, set_balance, deposit, dispose, main. Stichworte: Verträge, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/deposit_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/deposit_unwind.rs) | Typen: Account. Funktionen/Methoden: create, get_balance, set_balance, deposit, dispose, main. Stichworte: Verträge, Allokation. | Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/dispose.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/dispose.rs) | Rekursive Freigabe einer Knotenliste. Typen: Node, Stack. Funktionen/Methoden: dispose_nodes, create, is_empty, push, pop, dispose, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/filter.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/filter.rs) | Stack mit einer Callback-Funktion filtern. Typen: Node, Stack. Funktionen/Methoden: filter_nodes, dispose_nodes, create, push, pop, filter, dispose, …. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/fixpoints.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/fixpoints.rs) | Reine mathematische Funktionen für Stack-Inhalte. Typen: Node, Stack, i32s. Funktionen/Methoden: i32s_head, i32s_tail, create, push, pop, dispose, main. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/foreach.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/foreach.rs) | Elementweise Besitzprädikate für generische Container. Typen: Node, Stack, Vector. Funktionen/Methoden: create, push, is_empty, pop, dispose, input_char, input_i32, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/fractions.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/fractions.rs) | Leserechte über Fractional Permissions zwischen Threads aufteilen. Typen: Sendable, Tree. Funktionen/Methoden: spawn, join, wrapping_fib, make, compute_sum_fibs, compute_product_fibs, print_u64, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/generics.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/generics.rs) | Generischer Stack und Ownership der gespeicherten Objekte. Typen: Node, Stack, Point. Funktionen/Methoden: create, push, is_empty, pop, reverse, dispose, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/leaks.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/leaks.rs) | Dauerhaft laufender Pulse-Counter und bewusst behandelte Ressourcen. Typen: Sendable, CountPulsesData, PrintCountData. Funktionen/Methoden: spawn, create_mutex, acquire, release, wait_for_source, wait_for_pulse, print_u32, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/leaks_platform/src/main.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/leaks_platform/src/main.rs) | Typen: Counter, CountPulsesData. Funktionen/Methoden: wait_for_source, wait_for_pulse, print_i32, count_pulses, count_pulses_async, print_count, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check extern_spec:platform=../../../../tests/rust/unverified/platform/spec/lib.rsspec extern_spec:simple_mutex=../../../../tests/rust/purely_unsafe/simple_mutex/spec/lib.rsspec |
| [rust_tutorials/purely_unsafe/solutions/lemma.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/lemma.rs) | Listenprädikat und Listensegment durch Lemmas ineinander überführen. Typen: Node. Funktionen/Methoden: Nodes_to_lseg_lemma, lseg_to_Nodes_lemma. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [rust_tutorials/purely_unsafe/solutions/lemptrs.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/lemptrs.rs) | Funktionen/Methoden: read_lines, write_lines, convert_foreach, foreach_small_large_string, main. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [rust_tutorials/purely_unsafe/solutions/limit.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/limit.rs) | Konto mit Untergrenze und Ein-/Auszahlungen. Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Verträge, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/limit_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/limit_unwind.rs) | Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Verträge, Allokation. | Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/map.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/map.rs) | Höhere Funktion map über Stack-Elemente und Callback-Verträge. Typen: Node, Stack. Funktionen/Methoden: map_nodes, dispose_nodes, create, push, pop, map, dispose, …. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/memcmp.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/memcmp.rs) | Speicherinhalte vergleichen. Funktionen/Methoden: memcmp. Stichworte: Verträge. | — |
| [rust_tutorials/purely_unsafe/solutions/mutexes.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/mutexes.rs) | Gemeinsamen veränderlichen Zustand durch Mutex schützen. Typen: Sendable, CountPulsesData. Funktionen/Methoden: spawn, create_mutex, acquire, release, wait_for_pulse, print_u32, count_pulses, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/mutexes_native.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/mutexes_native.rs) | Typen: Sendable, CountPulsesData. Funktionen/Methoden: spawn, wait_for_pulse, print_u32, count_pulses, count_pulses_async, main. Stichworte: Verträge, Invarianten, Prädikate. | Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [rust_tutorials/purely_unsafe/solutions/mutexes_platform/src/main.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/mutexes_platform/src/main.rs) | Typen: Counter, CountPulsesData. Funktionen/Methoden: wait_for_pulse, print_i32, count_pulses, count_pulses_async, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check extern_spec:platform=../../../../tests/rust/unverified/platform/spec/lib.rsspec extern_spec:simple_mutex=../../../../tests/rust/purely_unsafe/simple_mutex/spec/lib.rsspec |
| [rust_tutorials/purely_unsafe/solutions/popn.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/popn.rs) | Mehrere Stack-Elemente entfernen; Schleifeninvariante und Anzahl. Typen: Node, Stack. Funktionen/Methoden: get_nodes_sum, create, is_empty, get_sum, push, pop, popn, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/precise.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/precise.rs) | Präzise Prädikate und Zusammenführen von Teilberechtigungen. Typen: Sendable, Tree. Funktionen/Methoden: spawn, join, wrapping_fib, make, compute_sum_fibs, compute_product_fibs, dispose, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/precise_bad_merge.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/precise_bad_merge.rs) | Didaktischer Grenzfall beim Zusammenführen von Permissions; nicht pauschal als erfolgreiche Lösung behandeln. Funktionen/Methoden: merge_bar, main. Stichworte: Verträge, Prädikate, Lemmas. | assume im Text |
| [rust_tutorials/purely_unsafe/solutions/precise_platform.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/precise_platform.rs) | Typen: Tree, FoldData. Funktionen/Methoden: random_int, fac, make, dispose, fold, folder, start_fold_thread, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths extern:../../../tests/rust/unverified/platform disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/pred.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/pred.rs) | Kontozustand hinter einem abstrakten Prädikat verbergen. Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/pred_unwind.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/pred_unwind.rs) | Typen: Account. Funktionen/Methoden: create, get_balance, deposit, withdraw, dispose, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/predctors.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/predctors.rs) | Prädikatkonstruktoren für parametrisierte Container-Verträge. Typen: Node, Stack, Vector. Funktionen/Methoden: create, push, is_empty, pop, dispose, input_char, input_i32, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/push_all.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/push_all.rs) | Stacks verketten und Listen-Segmente zusammenfügen. Typen: Node, Stack. Funktionen/Methoden: Nodes_to_lseg_lemma, lseg_to_Nodes_lemma, lseg_add_lemma, lseg_append_lemma, create, get_count, push_all, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/reverse.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/reverse.rs) | Stack umkehren; append-/reverse-Beziehungen beweisen. Typen: Node, Stack, i32s. Funktionen/Methoden: i32s_head, i32s_tail, i32s_append, i32s_append_nil_lemma, i32s_append_assoc_lemma, i32s_reverse, create, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/stack.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/stack.rs) | Verketteter Stack mit push, pop und dispose. Typen: Node, Stack. Funktionen/Methoden: create, push, pop, dispose, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/stack_tuerk.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/stack_tuerk.rs) | Stack durchlaufen mit Tuerk-Schleifenvertrag. Typen: Node, Stack. Funktionen/Methoden: stack_get_count. Stichworte: Verträge, Prädikate. | Dateioptionen: disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/sum.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/sum.rs) | Summation über Stack-Knoten; die Sicherheitsbeweise sind von einer Inhalts-Spezifikation zu unterscheiden. Typen: Node, Stack. Funktionen/Methoden: get_nodes_sum, create, is_empty, get_sum, push, pop, dispose, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/sum_full.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/sum_full.rs) | Stack-Summe mit inhaltlichem Modell und stärkerem Vertrag. Typen: Node, Stack, i32s. Funktionen/Methoden: i32s_head, i32s_tail, i32s_sum, get_nodes_sum, create, get_sum, push, …. Stichworte: Verträge, Prädikate, Fixpunkte, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/threads.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/threads.rs) | Baumberechnung auf Threads verteilen und Ergebnisse zusammenführen. Typen: Sendable, Tree. Funktionen/Methoden: spawn, join, wrapping_fib, make, compute_sum_fibs, print_u64, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/threads0.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/threads0.rs) | Baum-Faltung als Ausgangspunkt für die Thread-Variante. Typen: Tree. Funktionen/Methoden: wrapping_fib, make, compute_sum_fibs, print_u64, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/tuerk.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/tuerk.rs) | Zeichenpuffer mit Schleifen-Vor- und Nachbedingungen statt klassischer Invariante. Funktionen/Methoden: read_byte, write_byte, alloc, read_bytes, write_bytes, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |
| [rust_tutorials/purely_unsafe/solutions/values.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/values.rs) | Logische Darstellung gespeicherter Stack-Werte. Typen: Node, Stack, i32s. Funktionen/Methoden: create, push, dispose. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [rust_tutorials/purely_unsafe/solutions/xor.rs](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/xor.rs) | Zeichenpuffer elementweise mit XOR verändern. Funktionen/Methoden: read_byte, write_byte, alloc, read_bytes, xor_bytes, write_bytes, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths disable_overflow_check |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [rust_tutorials/purely_unsafe/solutions/Makefile](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [rust_tutorials/purely_unsafe/solutions/leaks_platform/Cargo.lock](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/leaks_platform/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [rust_tutorials/purely_unsafe/solutions/leaks_platform/Cargo.toml](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/leaks_platform/Cargo.toml) | Cargo-/Toolkonfiguration. | — |
| [rust_tutorials/purely_unsafe/solutions/mutexes_platform/Cargo.lock](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/mutexes_platform/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [rust_tutorials/purely_unsafe/solutions/mutexes_platform/Cargo.toml](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/mutexes_platform/Cargo.toml) | Cargo-/Toolkonfiguration. | — |
| [rust_tutorials/purely_unsafe/solutions/verify.mysh](../../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/verify.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_assume, -disable_overflow_check, -ignore_ref_creation, -ignore_unwind_paths |

## Rust: Sprach- und Regressionstests

Bereich: `tests/rust`

Parser, Layout, Generics, Lifetimes und Fehlerfälle. Ausführung über testsuite.mysh.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/assume_stmt.rs](../../../verifast-26.01/tests/rust/assume_stmt.rs) | Funktionen/Methoden: main. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/const_generic_param.rs](../../../verifast-26.01/tests/rust/const_generic_param.rs) | Funktionen/Methoden: foo. | Dateioptionen: skip_specless_fns |
| [tests/rust/duplicate_type_pred_defs.rs](../../../verifast-26.01/tests/rust/duplicate_type_pred_defs.rs) | Typen: Foo. | Negativ-/Testmarkierung im Text |
| [tests/rust/ghost_cmd_inj.rs](../../../verifast-26.01/tests/rust/ghost_cmd_inj.rs) | Funktionen/Methoden: bar, foo. Stichworte: Verträge. | — |
| [tests/rust/ghost_while.rs](../../../verifast-26.01/tests/rust/ghost_while.rs) | Funktionen/Methoden: mk_nonneg. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas. | — |
| [tests/rust/hidden_locals.rs](../../../verifast-26.01/tests/rust/hidden_locals.rs) | Funktionen/Methoden: main. | — |
| [tests/rust/lemma_without_body.rs](../../../verifast-26.01/tests/rust/lemma_without_body.rs) | Funktionen/Methoden: foo. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/rust/nonnull.rs](../../../verifast-26.01/tests/rust/nonnull.rs) | Typen: NonNull. Funktionen/Methoden: ptr, from, new_unchecked, as_ref, as_ptr, clone. Stichworte: Verträge, Prädikate, Lemmas. | assume im Text; Dateioptionen: ignore_ref_creation |
| [tests/rust/parser_test.rs](../../../verifast-26.01/tests/rust/parser_test.rs) | Typen: Foo. Funktionen/Methoden: foo. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [tests/rust/pred_arg_lft.rs](../../../verifast-26.01/tests/rust/pred_arg_lft.rs) | Funktionen/Methoden: noop, lft_collapse. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [tests/rust/preprocessor_test.rs](../../../verifast-26.01/tests/rust/preprocessor_test.rs) | Funktionen/Methoden: foo, bar. Stichworte: Verträge. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/preprocessor_test_crlf.rs](../../../verifast-26.01/tests/rust/preprocessor_test_crlf.rs) | Funktionen/Methoden: foo, bar. Stichworte: Verträge. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/preprocessor_test_crlf_bom.rs](../../../verifast-26.01/tests/rust/preprocessor_test_crlf_bom.rs) | Funktionen/Methoden: foo, bar. Stichworte: Verträge. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/size_of_ptr_unsized.rs](../../../verifast-26.01/tests/rust/size_of_ptr_unsized.rs) | Funktionen/Methoden: size_of_ptr. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/rust/struct_layout.rs](../../../verifast-26.01/tests/rust/struct_layout.rs) | Typen: Foo, Bar. Funktionen/Methoden: repr_c_test, repr_rust_test. | Negativ-/Testmarkierung im Text |
| [tests/rust/this_pred.rs](../../../verifast-26.01/tests/rust/this_pred.rs) | Funktionen/Methoden: foo. | Negativ-/Testmarkierung im Text |
| [tests/rust/type_pred_defs_for_imported_structs.rs](../../../verifast-26.01/tests/rust/type_pred_defs_for_imported_structs.rs) | Rust-Quelltext | Negativ-/Testmarkierung im Text |
| [tests/rust/unsized_cast.rs](../../../verifast-26.01/tests/rust/unsized_cast.rs) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/rust/use_decls_in_modules.rs](../../../verifast-26.01/tests/rust/use_decls_in_modules.rs) | Funktionen/Methoden: bar. Stichworte: Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/.gitignore](../../../verifast-26.01/tests/rust/.gitignore) | Projektbegleitdatei. | — |
| [tests/rust/README.md](../../../verifast-26.01/tests/rust/README.md) | Mitgelieferte Dokumentation | — |
| [tests/rust/testsuite.mysh](../../../verifast-26.01/tests/rust/testsuite.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_assume, -allow_should_fail, -disable_overflow_check, -ignore_ref_creation, -ignore_unwind_paths, -skip_specless_fns |

## Rust: Unsafe-Fallstudien

Bereich: `tests/rust/purely_unsafe`

Accounts, Arrays, Deque, Bäume, kleine HTTP-Server, Mutex und atomare Operationen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/purely_unsafe/account.rs](../../../verifast-26.01/tests/rust/purely_unsafe/account.rs) | Typen: Account. Funktionen/Methoden: new, get_balance, deposit, dispose, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/account_value.rs](../../../verifast-26.01/tests/rust/purely_unsafe/account_value.rs) | Typen: Account. Funktionen/Methoden: new, init, get_balance, deposit, drop_in_place, main1, main2, …. Stichworte: Verträge, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/account_with_box.rs](../../../verifast-26.01/tests/rust/purely_unsafe/account_with_box.rs) | Typen: Account. Funktionen/Methoden: new, get_balance, deposit, dispose, main. Stichworte: Verträge, Prädikate. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/alloc.rs](../../../verifast-26.01/tests/rust/purely_unsafe/alloc.rs) | Funktionen/Methoden: test_alloc_i8, test_alloc_i16, test_alloc_i32, test_alloc_i64, test_alloc_i128, main, test_alloc_u16, …. Stichworte: Verträge, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/alloc_struct.rs](../../../verifast-26.01/tests/rust/purely_unsafe/alloc_struct.rs) | Typen: Node. Funktionen/Methoden: main. Stichworte: Allokation. | — |
| [tests/rust/purely_unsafe/arrays.rs](../../../verifast-26.01/tests/rust/purely_unsafe/arrays.rs) | Typen: Foo. Funktionen/Methoden: test1, test2, test3, main. Stichworte: Verträge, Allokation. | — |
| [tests/rust/purely_unsafe/assert_with_msg.rs](../../../verifast-26.01/tests/rust/purely_unsafe/assert_with_msg.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/purely_unsafe/atomics_example.rs](../../../verifast-26.01/tests/rust/purely_unsafe/atomics_example.rs) | Funktionen/Methoden: incrementor, main. Stichworte: Verträge, Prädikate, Allokation. | Negativ-/Testmarkierung im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation extern:../unverified/platform |
| [tests/rust/purely_unsafe/deque.rs](../../../verifast-26.01/tests/rust/purely_unsafe/deque.rs) | Typen: Node, Deque. Funktionen/Methoden: Nodes_split_last, Nodes_join_last, new, get_size, push_front, push_back, pop_front, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/deque_i32.rs](../../../verifast-26.01/tests/rust/purely_unsafe/deque_i32.rs) | Typen: Node, Deque. Funktionen/Methoden: Nodes_split_last, Nodes_join_last, new, get_size, push_front, push_back, pop_front, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/enum_discr.rs](../../../verifast-26.01/tests/rust/purely_unsafe/enum_discr.rs) | Funktionen/Methoden: reverse_ordering. Stichworte: Verträge. | — |
| [tests/rust/purely_unsafe/for-range.rs](../../../verifast-26.01/tests/rust/purely_unsafe/for-range.rs) | Funktionen/Methoden: count_zeros_pure, count_zeros. Stichworte: Verträge, Fixpunkte. | — |
| [tests/rust/purely_unsafe/generic_structs.rs](../../../verifast-26.01/tests/rust/purely_unsafe/generic_structs.rs) | Typen: Pair. Funktionen/Methoden: swap_Pair_i32_bool. Stichworte: Verträge. | — |
| [tests/rust/purely_unsafe/httpd.rs](../../../verifast-26.01/tests/rust/purely_unsafe/httpd.rs) | Typen: Buffer. Funktionen/Methoden: new, reserve, memchr, read_line, send_bytes, send_str, handle_connection, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths ignore_ref_creation extern:../unverified/platform |
| [tests/rust/purely_unsafe/httpd_mt/src/main.rs](../../../verifast-26.01/tests/rust/purely_unsafe/httpd_mt/src/main.rs) | Typen: Buffer, Connection. Funktionen/Methoden: new, reserve, push_buffer, clone, drop, memchr, read_line, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths ignore_ref_creation extern_spec:platform=../../unverified/platform/spec/lib.rsspec extern_spec:simple_mutex=../simple_mutex/spec/lib.rsspec |
| [tests/rust/purely_unsafe/httpd_vec.rs](../../../verifast-26.01/tests/rust/purely_unsafe/httpd_vec.rs) | Funktionen/Methoden: memchr, read_line, send_bytes, send_str, handle_connection, print, main. Stichworte: Verträge, Invarianten. | Dateioptionen: ignore_unwind_paths ignore_ref_creation extern:../unverified/platform |
| [tests/rust/purely_unsafe/leftpad.rs](../../../verifast-26.01/tests/rust/purely_unsafe/leftpad.rs) | Funktionen/Methoden: leftpad, foreach_own_u8, leftpad_vec. Stichworte: Verträge, Terminierung, Lemmas. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/mt_account_transfer/src/main.rs](../../../verifast-26.01/tests/rust/purely_unsafe/mt_account_transfer/src/main.rs) | Typen: Accounts. Funktionen/Methoden: transfer, main. Stichworte: Verträge, Prädikate, Allokation. | Negativ-/Testmarkierung im Text; Dateioptionen: ignore_unwind_paths extern_spec:platform=../../unverified/platform/spec/lib.rsspec extern_spec:simple_mutex=../simple_mutex/spec/lib.rsspec |
| [tests/rust/purely_unsafe/my_option.rs](../../../verifast-26.01/tests/rust/purely_unsafe/my_option.rs) | Typen: MyOptionI32, MyOption. Funktionen/Methoden: eval_i32, eval, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/rust/purely_unsafe/nonmut_let_immut.rs](../../../verifast-26.01/tests/rust/purely_unsafe/nonmut_let_immut.rs) | Funktionen/Methoden: mutate, foo. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/rust/purely_unsafe/point_value.rs](../../../verifast-26.01/tests/rust/purely_unsafe/point_value.rs) | Typen: Point. Funktionen/Methoden: new, init, get_x, set_x, drop_in_place, main1, main2, …. Stichworte: Verträge, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/pred_fam.rs](../../../verifast-26.01/tests/rust/purely_unsafe/pred_fam.rs) | Typen: Foo, Bar. Funktionen/Methoden: Foo_intro, Bar_elim. Stichworte: Verträge, Lemmas. | — |
| [tests/rust/purely_unsafe/reverse.rs](../../../verifast-26.01/tests/rust/purely_unsafe/reverse.rs) | Funktionen/Methoden: dispose_list, reverseAppend, reverse_, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/scalars.rs](../../../verifast-26.01/tests/rust/purely_unsafe/scalars.rs) | Funktionen/Methoden: output_i8, output_i16, output_i32, output_i64, output_i128, output_u8, output_u16, …. | — |
| [tests/rust/purely_unsafe/simple_mutex/src/lib.rs](../../../verifast-26.01/tests/rust/purely_unsafe/simple_mutex/src/lib.rs) | Typen: Mutex. Funktionen/Methoden: clone, new, acquire, release, dispose. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text; assume im Text; Dateioptionen: ignore_unwind_paths extern_spec:platform=../../unverified/platform/spec/lib.rsspec |
| [tests/rust/purely_unsafe/simple_reverse.rs](../../../verifast-26.01/tests/rust/purely_unsafe/simple_reverse.rs) | Typen: Node. Funktionen/Methoden: reverse, main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [tests/rust/purely_unsafe/std_thread.rs](../../../verifast-26.01/tests/rust/purely_unsafe/std_thread.rs) | Funktionen/Methoden: spawn, join, increment, main. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/purely_unsafe/str.rs](../../../verifast-26.01/tests/rust/purely_unsafe/str.rs) | Funktionen/Methoden: is_hi, test_is_hi. Stichworte: Verträge. | Dateioptionen: ignore_ref_creation |
| [tests/rust/purely_unsafe/strlen.rs](../../../verifast-26.01/tests/rust/purely_unsafe/strlen.rs) | Funktionen/Methoden: neq, u8s_zstr_join, strlen_rec, strlen_inv, strlen, main. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/struct_exprs.rs](../../../verifast-26.01/tests/rust/purely_unsafe/struct_exprs.rs) | Typen: Point, Value. Funktionen/Methoden: flip, flip_def, test_if_parse. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [tests/rust/purely_unsafe/traits0.rs](../../../verifast-26.01/tests/rust/purely_unsafe/traits0.rs) | Typen: Adder, MyAdder. Funktionen/Methoden: add, subtract, double, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/rust/purely_unsafe/traits0_error.rs](../../../verifast-26.01/tests/rust/purely_unsafe/traits0_error.rs) | Typen: Adder, MyAdder. Funktionen/Methoden: add, double, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/rust/purely_unsafe/traits0_error2.rs](../../../verifast-26.01/tests/rust/purely_unsafe/traits0_error2.rs) | Typen: Adder, MyAdder. Funktionen/Methoden: add, subtract, double, main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [tests/rust/purely_unsafe/tree.rs](../../../verifast-26.01/tests/rust/purely_unsafe/tree.rs) | Typen: Tree, tree. Funktionen/Methoden: node_count, tree_root, new_with_children, new, mark, dispose, main. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte, Allokation. | Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/tree2.rs](../../../verifast-26.01/tests/rust/purely_unsafe/tree2.rs) | Typen: Tree, tree. Funktionen/Methoden: set_lsb, clear_lsb, node_count, tree_root, new_with_children, new, visit, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/tree3.rs](../../../verifast-26.01/tests/rust/purely_unsafe/tree3.rs) | Typen: Tree, tree, TreeVisitor, CountingTreeVisitor. Funktionen/Methoden: set_lsb, clear_lsb, node_count, tree_elems, tree_root, visit, new_nonempty, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths |
| [tests/rust/purely_unsafe/trivial_reverse.rs](../../../verifast-26.01/tests/rust/purely_unsafe/trivial_reverse.rs) | Typen: Node. Funktionen/Methoden: reverse, main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [tests/rust/purely_unsafe/trivialer_reverse.rs](../../../verifast-26.01/tests/rust/purely_unsafe/trivialer_reverse.rs) | Funktionen/Methoden: reverse, main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [tests/rust/purely_unsafe/trivialest_reverse.rs](../../../verifast-26.01/tests/rust/purely_unsafe/trivialest_reverse.rs) | Funktionen/Methoden: reverse_iter, reverse, main. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/purely_unsafe/type_projections.rs](../../../verifast-26.01/tests/rust/purely_unsafe/type_projections.rs) | Funktionen/Methoden: call_fnonce, call_fnmut, call_fn, sum. Stichworte: Verträge, Invarianten. | Dateioptionen: ignore_ref_creation disable_overflow_check |
| [tests/rust/purely_unsafe/vec_test.rs](../../../verifast-26.01/tests/rust/purely_unsafe/vec_test.rs) | Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/purely_unsafe/README.md](../../../verifast-26.01/tests/rust/purely_unsafe/README.md) | Mitgelieferte Dokumentation | — |
| [tests/rust/purely_unsafe/httpd_mt/Cargo.lock](../../../verifast-26.01/tests/rust/purely_unsafe/httpd_mt/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [tests/rust/purely_unsafe/httpd_mt/Cargo.toml](../../../verifast-26.01/tests/rust/purely_unsafe/httpd_mt/Cargo.toml) | Cargo-/Toolkonfiguration. | — |
| [tests/rust/purely_unsafe/mt_account_transfer/Cargo.lock](../../../verifast-26.01/tests/rust/purely_unsafe/mt_account_transfer/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [tests/rust/purely_unsafe/mt_account_transfer/Cargo.toml](../../../verifast-26.01/tests/rust/purely_unsafe/mt_account_transfer/Cargo.toml) | Cargo-/Toolkonfiguration. | — |
| [tests/rust/purely_unsafe/simple_mutex/Cargo.lock](../../../verifast-26.01/tests/rust/purely_unsafe/simple_mutex/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [tests/rust/purely_unsafe/simple_mutex/Cargo.toml](../../../verifast-26.01/tests/rust/purely_unsafe/simple_mutex/Cargo.toml) | Cargo-/Toolkonfiguration. | — |
| [tests/rust/purely_unsafe/simple_mutex/spec/lib.rsspec](../../../verifast-26.01/tests/rust/purely_unsafe/simple_mutex/spec/lib.rsspec) | Rust-API-Verträge. | — |
| [tests/rust/purely_unsafe/trivialest_reverse.v](../../../verifast-26.01/tests/rust/purely_unsafe/trivialest_reverse.v) | Rocq-/Coq-Beweis oder erwartete Beweisausgabe. | — |
| [tests/rust/purely_unsafe/trivialest_reverse_expected.v](../../../verifast-26.01/tests/rust/purely_unsafe/trivialest_reverse_expected.v) | Rocq-/Coq-Beweis oder erwartete Beweisausgabe. | — |

## Rust: Refinement Checker

Bereich: `tests/rust/refinement_checker`

Vergleich von Original und annotiertem Code, einschließlich absichtlich abweichender Negativfälle.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/refinement_checker/basic_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/basic_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/basic_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/basic_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/basic_verified_bad1.rs](../../../verifast-26.01/tests/rust/refinement_checker/basic_verified_bad1.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/basic_verified_bad2.rs](../../../verifast-26.01/tests/rust/refinement_checker/basic_verified_bad2.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/box-deref_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/box-deref_orig.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/box-deref_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/box-deref_verified.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/box-ref-deref_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/box-ref-deref_orig.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/box-ref-deref_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/box-ref-deref_verified.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/enums_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/enums_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/enums_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/enums_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/enums_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/enums_verified_bad.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/for-range_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/for-range_orig.rs) | Funktionen/Methoden: count_zeros. | — |
| [tests/rust/refinement_checker/for-range_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/for-range_verified.rs) | Funktionen/Methoden: count_zeros. | — |
| [tests/rust/refinement_checker/identical_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/identical_orig.rs) | Funktionen/Methoden: foo, bar, baz. | — |
| [tests/rust/refinement_checker/identical_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/identical_verified.rs) | Funktionen/Methoden: foo, bar, baz. | — |
| [tests/rust/refinement_checker/identical_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/identical_verified_bad.rs) | Typen: Option. Funktionen/Methoden: foo, bar, baz. | — |
| [tests/rust/refinement_checker/loop_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/loop_orig.rs) | Funktionen/Methoden: print, foo. | — |
| [tests/rust/refinement_checker/loop_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/loop_verified.rs) | Funktionen/Methoden: print, foo. | — |
| [tests/rust/refinement_checker/loop_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/loop_verified_bad.rs) | Funktionen/Methoden: print, foo. | — |
| [tests/rust/refinement_checker/missing_func_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/missing_func_orig.rs) | Funktionen/Methoden: foo, bar. | — |
| [tests/rust/refinement_checker/missing_func_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/missing_func_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/move-field-out-of-box_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/move-field-out-of-box_orig.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/move-field-out-of-box_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/move-field-out-of-box_verified.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/move-out-of-box_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/move-out-of-box_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/move-out-of-box_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/move-out-of-box_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map-generics_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map-generics_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map-generics_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map-generics_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map-generics_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map-generics_verified_bad.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map-generics_verified_bad2.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map-generics_verified_bad2.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map-upvars_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map-upvars_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map-upvars_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map-upvars_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map2_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map2_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map2_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map2_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map2_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map2_verified_bad.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map2_verified_bad2.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map2_verified_bad2.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map2_verified_bad3.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map2_verified_bad3.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map2_verified_bad4.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map2_verified_bad4.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-map_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-map_verified_bad.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-unwrap-or-else_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-unwrap-or-else_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/option-unwrap-or-else_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/option-unwrap-or-else_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/override-local-mut_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/override-local-mut_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/override-local-mut_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/override-local-mut_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/reservation_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/reservation_orig.rs) | Funktionen/Methoden: my_replace. | — |
| [tests/rust/refinement_checker/reservation_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/reservation_verified.rs) | Funktionen/Methoden: my_replace. | — |
| [tests/rust/refinement_checker/result-map_err_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/result-map_err_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/result-map_err_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/result-map_err_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/result-map_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/result-map_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/result-map_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/result-map_verified.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/structs_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/structs_orig.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/structs_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/structs_verified.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/structs_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/structs_verified_bad.rs) | Typen: Point. Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/take-addr_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/take-addr_orig.rs) | Funktionen/Methoden: bar. | — |
| [tests/rust/refinement_checker/take-addr_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/take-addr_verified.rs) | Funktionen/Methoden: bar. | — |
| [tests/rust/refinement_checker/take-addr_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/take-addr_verified_bad.rs) | Funktionen/Methoden: bar. | — |
| [tests/rust/refinement_checker/tuples_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/tuples_orig.rs) | Funktionen/Methoden: flip. | — |
| [tests/rust/refinement_checker/tuples_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/tuples_verified.rs) | Funktionen/Methoden: flip. | — |
| [tests/rust/refinement_checker/tuples_verified_bad1.rs](../../../verifast-26.01/tests/rust/refinement_checker/tuples_verified_bad1.rs) | Funktionen/Methoden: flip. | — |
| [tests/rust/refinement_checker/tuples_verified_bad2.rs](../../../verifast-26.01/tests/rust/refinement_checker/tuples_verified_bad2.rs) | Funktionen/Methoden: flip. | — |
| [tests/rust/refinement_checker/unsafety_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/unsafety_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/unsafety_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/unsafety_verified_bad.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/wrapper_fns_orig.rs](../../../verifast-26.01/tests/rust/refinement_checker/wrapper_fns_orig.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/wrapper_fns_verified.rs](../../../verifast-26.01/tests/rust/refinement_checker/wrapper_fns_verified.rs) | Funktionen/Methoden: Allocator_clone__VeriFast_wrapper, foo. | — |
| [tests/rust/refinement_checker/wrapper_fns_verified0.rs](../../../verifast-26.01/tests/rust/refinement_checker/wrapper_fns_verified0.rs) | Funktionen/Methoden: foo. | — |
| [tests/rust/refinement_checker/wrapper_fns_verified2.rs](../../../verifast-26.01/tests/rust/refinement_checker/wrapper_fns_verified2.rs) | Funktionen/Methoden: Allocator_clone__VeriFast_wrapper, foo. | — |
| [tests/rust/refinement_checker/wrapper_fns_verified_bad.rs](../../../verifast-26.01/tests/rust/refinement_checker/wrapper_fns_verified_bad.rs) | Funktionen/Methoden: Allocator_clone__VeriFast_wrapper, foo. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/refinement_checker/testsuite.mysh](../../../verifast-26.01/tests/rust/refinement_checker/testsuite.mysh) | Verifikations-/Testszenario für mysh. | — |

## Rust: Sichere Abstraktionen

Bereich: `tests/rust/safe_abstraction`

Borrowing, Box, Cell, RefCell, Rc, Arc, Mutex, Deque und partielle Verifikation von Bibliothekscode.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/arc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/arc.rs) | Typen: ArcInner, Arc. Funktionen/Methoden: Narc, Marc, Arc_own_mono, Arc_share_mono, Arc_fbor_split, Arc_share_full, init_ref_Arc, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [tests/rust/safe_abstraction/arc_u32.rs](../../../verifast-26.01/tests/rust/safe_abstraction/arc_u32.rs) | Typen: ArcInnerU32, ArcU32. Funktionen/Methoden: Narc, Marc, ArcU32_share_mono, ArcU32_fbor_split, ArcU32_share_full, init_ref_ArcU32, new, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [tests/rust/safe_abstraction/atomic.rs](../../../verifast-26.01/tests/rust/safe_abstraction/atomic.rs) | Typen: Sealed, AtomicBool, AtomicPtr, Ordering. Funktionen/Methoden: AtomicBool_inv, AtomicBool_share_full, AtomicBool_share_mono, init_ref_AtomicBool, default, new, from_ptr, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | Dateioptionen: skip_specless_fns ignore_unwind_paths |
| [tests/rust/safe_abstraction/box.rs](../../../verifast-26.01/tests/rust/safe_abstraction/box.rs) | Typen: Box. Funktionen/Methoden: Box_share_mono, Box_share_full, init_ref_Box, deref_mut, drop. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | assume im Text |
| [tests/rust/safe_abstraction/btree_node.rs](../../../verifast-26.01/tests/rust/safe_abstraction/btree_node.rs) | Typen: PanicGuard, LeafNode, InternalNode, tree, context, …. Funktionen/Methoden: take_mut, drop, replace, init, new, kv_ptrs_of_children, kv_ptrs_of_subtree, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Fixpunkte. | assume im Text; Dateioptionen: ignore_unwind_paths skip_specless_fns |
| [tests/rust/safe_abstraction/cell.rs](../../../verifast-26.01/tests/rust/safe_abstraction/cell.rs) | Typen: Cell. Funktionen/Methoden: Cell_send, Cell_share_full, Cell_share_mono, init_ref_Cell, new, replace, swap, …. Stichworte: Verträge, Prädikate, Lemmas. | Dateioptionen: ignore_ref_creation |
| [tests/rust/safe_abstraction/cell_u32.rs](../../../verifast-26.01/tests/rust/safe_abstraction/cell_u32.rs) | Typen: CellU32. Funktionen/Methoden: CellU32_share_mono, CellU32_share_full, init_ref_CellU32, new, get, set, swap. Stichworte: Verträge, Prädikate, Lemmas. | assume im Text; Dateioptionen: ignore_ref_creation |
| [tests/rust/safe_abstraction/deque.rs](../../../verifast-26.01/tests/rust/safe_abstraction/deque.rs) | Typen: Node, Deque. Funktionen/Methoden: foreach_unappend, foreachp2_append, foreachp2_unappend, Nodes_split_last, Nodes_join_last, elems_share_full, Deque_share_full, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [tests/rust/safe_abstraction/deque_i32.rs](../../../verifast-26.01/tests/rust/safe_abstraction/deque_i32.rs) | Typen: Node, Deque. Funktionen/Methoden: Nodes_split_last, Nodes_join_last, Deque_share_mono, Deque_share_full, init_ref_Deque, new, get_size, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths |
| [tests/rust/safe_abstraction/drop_test.rs](../../../verifast-26.01/tests/rust/safe_abstraction/drop_test.rs) | Typen: Foo, Bar. Funktionen/Methoden: drop, new. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [tests/rust/safe_abstraction/fbc_precise.rs](../../../verifast-26.01/tests/rust/safe_abstraction/fbc_precise.rs) | Typen: Foo, Bar. Funktionen/Methoden: drop. Stichworte: Prädikate, Fixpunkte. | — |
| [tests/rust/safe_abstraction/frac_borrow_tutorial.rs](../../../verifast-26.01/tests/rust/safe_abstraction/frac_borrow_tutorial.rs) | Funktionen/Methoden: add, double, main. Stichworte: Verträge. | assume im Text; Dateioptionen: disable_overflow_check ignore_ref_creation ignore_unwind_paths |
| [tests/rust/safe_abstraction/full_bor_primitive_types.rs](../../../verifast-26.01/tests/rust/safe_abstraction/full_bor_primitive_types.rs) | Funktionen/Methoden: bool_set, char_set, raw_ptr_set, i8_set, i16_set, i32_set, i64_set, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/full_borrow_tutorial.rs](../../../verifast-26.01/tests/rust/safe_abstraction/full_borrow_tutorial.rs) | Funktionen/Methoden: increment, main. Stichworte: Verträge. | assume im Text; Dateioptionen: disable_overflow_check ignore_unwind_paths |
| [tests/rust/safe_abstraction/generic_pair.rs](../../../verifast-26.01/tests/rust/safe_abstraction/generic_pair.rs) | Typen: Pair. Funktionen/Methoden: Pair_own_mono, Pair_drop, Pair_send, Pair_share_mono, Pair_split_full_borrow_m, Pair_split_full_borrow, Pair_share_full, …. Stichworte: Verträge, Prädikate, Lemmas. | Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [tests/rust/safe_abstraction/mutex.rs](../../../verifast-26.01/tests/rust/safe_abstraction/mutex.rs) | Typen: Mutex, MutexGuard. Funktionen/Methoden: Mutex_drop, t0, Mutex_share_mono, Mutex_share_full, init_ref_Mutex, Mutex_send, MutexGuard_own_mono, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text; assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation extern:../unverified/sys |
| [tests/rust/safe_abstraction/mutex_u32.rs](../../../verifast-26.01/tests/rust/safe_abstraction/mutex_u32.rs) | Typen: MutexU32, MutexGuardU32. Funktionen/Methoden: MutexU32_drop, t0, MutexU32_share_mono, MutexU32_share_full, init_ref_MutexU32, MutexU32_send, new, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation extern:../unverified/sys |
| [tests/rust/safe_abstraction/my_range_iterator.rs](../../../verifast-26.01/tests/rust/safe_abstraction/my_range_iterator.rs) | Typen: MyStruct. Funktionen/Methoden: MyStruct_drop, MyStruct_own_mono, MyStruct_send, next, main. Stichworte: Verträge, Prädikate, Lemmas. | assume im Text |
| [tests/rust/safe_abstraction/proof_obligs_quick_fix_test.rs](../../../verifast-26.01/tests/rust/safe_abstraction/proof_obligs_quick_fix_test.rs) | Typen: Foo. Stichworte: Prädikate. | — |
| [tests/rust/safe_abstraction/proof_obligs_quick_fix_test_generic.rs](../../../verifast-26.01/tests/rust/safe_abstraction/proof_obligs_quick_fix_test_generic.rs) | Typen: Foo. Stichworte: Prädikate. | — |
| [tests/rust/safe_abstraction/public_fields.rs](../../../verifast-26.01/tests/rust/safe_abstraction/public_fields.rs) | Typen: Pair. Funktionen/Methoden: bad_own, bad_share, drop, get_x. | Negativ-/Testmarkierung im Text |
| [tests/rust/safe_abstraction/rc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/rc.rs) | Typen: RcBox, Rc. Funktionen/Methoden: Rc_own_mono, Rc_share_mono, Rc_fbor_split, Rc_share_full, init_ref_Rc, new, deref, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [tests/rust/safe_abstraction/rc_u32.rs](../../../verifast-26.01/tests/rust/safe_abstraction/rc_u32.rs) | Typen: RcU32, RcBoxU32. Funktionen/Methoden: RcU32_share_mono, RcU32_fbor_split, RcU32_share_full, init_ref_RcU32, new, deref, close_dlft_pred_, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation |
| [tests/rust/safe_abstraction/ref_cell.rs](../../../verifast-26.01/tests/rust/safe_abstraction/ref_cell.rs) | Typen: RefCell, RefMut, Ref. Funktionen/Methoden: init_ref_RefCell, RefCell_send, RefCell_share_mono, RefCell_share_full, new, borrow_mut, borrow, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas. | assume im Text; Dateioptionen: ignore_ref_creation |
| [tests/rust/safe_abstraction/shared_primitive_types.rs](../../../verifast-26.01/tests/rust/safe_abstraction/shared_primitive_types.rs) | Funktionen/Methoden: bool_get, char_get, raw_ptr_get, i8_get, i16_get, i32_get, i64_get, …. | — |
| [tests/rust/safe_abstraction/str.rs](../../../verifast-26.01/tests/rust/safe_abstraction/str.rs) | Funktionen/Methoden: test_str. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/tests.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/tparam_own.rs](../../../verifast-26.01/tests/rust/safe_abstraction/tparam_own.rs) | Funktionen/Methoden: replace, swap, share. | Dateioptionen: ignore_ref_creation |
| [tests/rust/safe_abstraction/tree.rs](../../../verifast-26.01/tests/rust/safe_abstraction/tree.rs) | Typen: Node, tree, TreeVisitor, Tree. Funktionen/Methoden: set_lsb, clear_lsb, node_count, tree_elems, tree_root, visit, new_empty, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | assume im Text; Dateioptionen: ignore_unwind_paths ignore_ref_creation |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/.gitignore](../../../verifast-26.01/tests/rust/safe_abstraction/.gitignore) | Projektbegleitdatei. | — |

## Rust: LinkedList

Bereich: `tests/rust/safe_abstraction/linked_list`

Original und annotierte Fassung mit Tests. Der Beweis gilt nur im Umfang der lokalen README und ihrer Caveats.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/linked_list/orig/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/orig/lib.rs) | Typen: SpecExtend. Funktionen/Methoden: spec_extend. | Dateioptionen: skip_specless_fns |
| [tests/rust/safe_abstraction/linked_list/orig/linked_list.rs](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/orig/linked_list.rs) | Typen: LinkedList, Node, Iter, IterMut, IntoIter, …. Funktionen/Methoden: fmt, clone, new, into_element, push_front_node, pop_front_node, push_back_node, …. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/safe_abstraction/linked_list/orig/linked_list/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/orig/linked_list/tests.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/linked_list/verified/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/verified/lib.rs) | Typen: SpecExtend. Funktionen/Methoden: spec_extend. | Dateioptionen: skip_specless_fns ignore_unwind_paths |
| [tests/rust/safe_abstraction/linked_list/verified/linked_list.rs](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/verified/linked_list.rs) | Typen: LinkedList, Node, LinkedList_share_info, Iter, Iter_info, …. Funktionen/Methoden: foreach_unappend, foreachp2_append, foreachp2_unappend, Node_drop, Node_own_mono, Node_send, Nodes_last_lemma, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/safe_abstraction/linked_list/verified/linked_list/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/verified/linked_list/tests.rs) | Rust-Quelltext | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/linked_list/README.md](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/README.md) | Mitgelieferte Dokumentation | — |
| [tests/rust/safe_abstraction/linked_list/verified/.cargo/config.toml](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/verified/.cargo/config.toml) | Cargo-/Toolkonfiguration. | — |
| [tests/rust/safe_abstraction/linked_list/verified/Cargo.lock](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/verified/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [tests/rust/safe_abstraction/linked_list/verified/Cargo.toml](../../../verifast-26.01/tests/rust/safe_abstraction/linked_list/verified/Cargo.toml) | Cargo-/Toolkonfiguration. | — |

## Rust: RawVec

Bereich: `tests/rust/safe_abstraction/raw_vec`

Original, Direktiven und annotierte Fassung; die README nennt geprüfte Methoden und Einschränkungen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/raw_vec/original/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/original/lib.rs) | Rust-Quelltext | Dateioptionen: skip_specless_fns |
| [tests/rust/safe_abstraction/raw_vec/original/raw_vec.rs](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/original/raw_vec.rs) | Typen: AllocInit, RawVec, RawVecInner. Funktionen/Methoden: capacity_overflow, new_cap, new, with_capacity, with_capacity_zeroed, min_non_zero_cap, new_in, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/raw_vec/verified/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/verified/lib.rs) | Rust-Quelltext | Dateioptionen: skip_specless_fns ignore_unwind_paths |
| [tests/rust/safe_abstraction/raw_vec/verified/raw_vec.rs](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/verified/raw_vec.rs) | Typen: AllocInit, RawVec, RawVecInner. Funktionen/Methoden: mul_zero, capacity_overflow, new_cap, logical_capacity, RawVecInner_send_, RawVecInner_drop, RawVecInner_own_mono, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/safe_abstraction/raw_vec/with-directives/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/with-directives/lib.rs) | Rust-Quelltext | Dateioptionen: skip_specless_fns |
| [tests/rust/safe_abstraction/raw_vec/with-directives/raw_vec.rs](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/with-directives/raw_vec.rs) | Typen: AllocInit, RawVec, RawVecInner. Funktionen/Methoden: capacity_overflow, new_cap, new, with_capacity, with_capacity_zeroed, min_non_zero_cap, new_in, …. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/raw_vec/README.md](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/README.md) | Mitgelieferte Dokumentation | — |
| [tests/rust/safe_abstraction/raw_vec/verified/Cargo.lock](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/verified/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [tests/rust/safe_abstraction/raw_vec/verified/Cargo.toml](../../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/verified/Cargo.toml) | Cargo-/Toolkonfiguration. | — |

## Rust: alloc/Vec-Bibliotheksstand

Bereich: `tests/rust/safe_abstraction/vec`

Drei Quellstände original, with-directives und verified. Auch nicht verifizierte und kopierte Standardbibliotheksmodule sind enthalten.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/vec/original/alloc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/alloc.rs) | Typen: Global. Funktionen/Methoden: __rust_alloc, __rust_dealloc, __rust_realloc, __rust_alloc_zeroed, __rust_no_alloc_shim_is_unstable_v2, alloc, dealloc, …. Stichworte: Allokation. | — |
| [tests/rust/safe_abstraction/vec/original/borrow.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/borrow.rs) | Typen: ToOwned, Cow. Funktionen/Methoden: borrow, to_owned, clone_into, clone, clone_from, is_borrowed, is_owned, …. | — |
| [tests/rust/safe_abstraction/vec/original/boxed.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/boxed.rs) | Typen: Box. Funktionen/Methoden: box_new, new, new_uninit, new_zeroed, pin, try_new, try_new_uninit, …. Stichworte: Allokation. | — |
| [tests/rust/safe_abstraction/vec/original/boxed/convert.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/boxed/convert.rs) | Typen: BoxFromSlice, StringError. Funktionen/Methoden: from, from_slice, boxed_slice_as_array_unchecked, try_from, downcast, downcast_unchecked, fmt. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/boxed/iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/boxed/iter.rs) | Typen: BoxIter. Funktionen/Methoden: next, size_hint, nth, last, some, next_back, nth_back, …. | — |
| [tests/rust/safe_abstraction/vec/original/boxed/thin.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/boxed/thin.rs) | Typen: ThinBox, WithHeader, WithOpaqueHeader, DropGuard. Funktionen/Methoden: new, try_new, new_unsize, fmt, deref, deref_mut, drop, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tests/rust/safe_abstraction/vec/original/bstr.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/bstr.rs) | Typen: ByteString. Funktionen/Methoden: as_bytes, as_bytestr, as_mut_bytestr, deref, deref_mut, fmt, as_ref, …. | — |
| [tests/rust/safe_abstraction/vec/original/collections/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/mod.rs) | Typen: TryReserveError, TryReserveErrorKind. Funktionen/Methoden: kind, from, fmt. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/drain.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/drain.rs) | Typen: Drain, DropGuard. Funktionen/Methoden: new, as_slices, fmt, drop, join_head_and_tail_wrapping, next, size_hint, …. Stichworte: Invarianten. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/extract_if.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/extract_if.rs) | Typen: ExtractIf. Funktionen/Methoden: new, allocator, next, size_hint, drop, fmt. Stichworte: Invarianten, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/into_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/into_iter.rs) | Typen: IntoIter, Guard. Funktionen/Methoden: new, into_vecdeque, fmt, next, size_hint, advance_by, count, …. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/iter.rs) | Typen: Iter. Funktionen/Methoden: new, as_slices, fmt, default, clone, next, advance_by, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/iter_mut.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/iter_mut.rs) | Typen: IterMut. Funktionen/Methoden: new, into_slices, as_slices, as_mut_slices, fmt, default, next, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/macros.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/macros.rs) | Funktionen/Methoden: eq. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/mod.rs) | Typen: VecDeque, Dropper, Guard, SpecExtendFromWithin. Funktionen/Methoden: clone, clone_from, drop, default, ptr, push_unchecked, push_front_unchecked, …. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/spec_extend.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/spec_extend.rs) | Typen: SpecExtend, SpecExtendFront. Funktionen/Methoden: spec_extend, spec_extend_front, prepend, prepend_reversed. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/spec_from_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/spec_from_iter.rs) | Typen: SpecFromIter. Funktionen/Methoden: spec_from_iter. | — |
| [tests/rust/safe_abstraction/vec/original/collections/vec_deque/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/collections/vec_deque/tests.rs) | Typen: VecDequeTester, BasicIterator, SimpleHasher. Funktionen/Methoden: bench_push_back_100, bench_push_front_100, bench_pop_back_100, bench_retain_whole_10000, bench_retain_odd_10000, bench_retain_half_10000, bench_pop_front_100, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/ffi/c_str.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/ffi/c_str.rs) | Typen: CString, NulError, FromBytesWithNulErrorKind, FromVecWithNulError, IntoStringError, …. Funktionen/Methoden: as_bytes, into_bytes, new, spec_new_impl, spec_new_impl_bytes, from_vec_unchecked, _from_vec_unchecked, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tests/rust/safe_abstraction/vec/original/ffi/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/ffi/mod.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/vec/original/fmt.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/fmt.rs) | Funktionen/Methoden: format, format_inner. | — |
| [tests/rust/safe_abstraction/vec/original/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/lib.rs) | Stichworte: Verträge. | Dateioptionen: skip_specless_fns |
| [tests/rust/safe_abstraction/vec/original/macros.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/macros.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/vec/original/raw_vec/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/raw_vec/mod.rs) | Typen: AllocInit, RawVec, RawVecInner. Funktionen/Methoden: capacity_overflow, new_cap, new, with_capacity, with_capacity_zeroed, min_non_zero_cap, new_in, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/raw_vec/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/raw_vec/tests.rs) | Typen: BoundedAlloc, ZST. Funktionen/Methoden: allocator_param, allocate, deallocate, reserve_does_not_overallocate, zst_sanity, zst, zst_reserve_panic, …. | — |
| [tests/rust/safe_abstraction/vec/original/rc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/rc.rs) | Typen: RcInner, Rc, Guard, RcFromSlice, RcEqIdent, …. Funktionen/Methoden: rc_inner_layout_for_value_layout, from_inner, from_ptr, inner, into_inner_with_allocator, from_inner_in, from_ptr_in, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/slice.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/slice.rs) | Typen: ConvertVec, DropGuard, Concat, Join, SpecCloneIntoVec. Funktionen/Methoden: sort, sort_by, sort_by_key, sort_by_cached_key, to_vec, to_vec_in, drop, …. Stichworte: Verträge, Invarianten. | Negativ-/Testmarkierung im Text |
| [tests/rust/safe_abstraction/vec/original/str.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/str.rs) | Funktionen/Methoden: concat, join, join_generic_copy, borrow, borrow_mut, to_owned, clone_into, …. Stichworte: Verträge, Fixpunkte. | — |
| [tests/rust/safe_abstraction/vec/original/string.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/string.rs) | Typen: String, FromUtf8Error, FromUtf16Error, SetLenOnDrop, ToString, …. Funktionen/Methoden: new, with_capacity, try_with_capacity, from_utf8, from_utf8_lossy, from_utf8_lossy_owned, from_utf16, …. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/original/sync.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/sync.rs) | Typen: Arc, Weak, ArcInner, Guard, ArcFromSlice, …. Funktionen/Methoden: from_inner, from_ptr, into_inner_with_allocator, from_inner_in, from_ptr_in, fmt, arcinner_layout_for_value_layout, …. Stichworte: Verträge, Invarianten. | — |
| [tests/rust/safe_abstraction/vec/original/task.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/task.rs) | Typen: Wake, LocalWake. Funktionen/Methoden: wake, wake_by_ref, from, raw_waker, clone_waker, drop_waker, local_raw_waker. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/vec/cow.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/cow.rs) | Funktionen/Methoden: from, from_iter. | — |
| [tests/rust/safe_abstraction/vec/original/vec/drain.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/drain.rs) | Typen: Drain, DropGuard. Funktionen/Methoden: fmt, as_slice, allocator, keep_rest, as_ref, next, size_hint, …. | — |
| [tests/rust/safe_abstraction/vec/original/vec/extract_if.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/extract_if.rs) | Typen: ExtractIf. Funktionen/Methoden: new, allocator, next, size_hint, drop, fmt. Stichworte: Invarianten, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/original/vec/in_place_collect.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/in_place_collect.rs) | Typen: InPlaceCollect, SpecInPlaceCollect. Funktionen/Methoden: in_place_collectible, needs_realloc, from_iter_in_place, write_in_place_with_drop, collect_in_place, as_into_iter. Stichworte: Verträge, Invarianten. | — |
| [tests/rust/safe_abstraction/vec/original/vec/in_place_drop.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/in_place_drop.rs) | Typen: InPlaceDrop, InPlaceDstDataSrcBufDrop. Funktionen/Methoden: len, drop. | — |
| [tests/rust/safe_abstraction/vec/original/vec/into_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/into_iter.rs) | Typen: IntoIter, NonDrop, DropGuard. Funktionen/Methoden: fmt, as_slice, as_mut_slice, allocator, as_raw_mut_slice, forget_allocation_drop_remaining, forget_remaining_elements, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/original/vec/is_zero.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/is_zero.rs) | Funktionen/Methoden: is_zero. | — |
| [tests/rust/safe_abstraction/vec/original/vec/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/mod.rs) | Typen: Vec, BackshiftOnDrop, FillGapOnDrop, ExtendFromWithinSpec. Funktionen/Methoden: new, with_capacity, try_with_capacity, from_raw_parts, from_parts, into_raw_parts, into_parts, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | assume im Text |
| [tests/rust/safe_abstraction/vec/original/vec/partial_eq.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/partial_eq.rs) | Funktionen/Methoden: eq, ne. | — |
| [tests/rust/safe_abstraction/vec/original/vec/peek_mut.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/peek_mut.rs) | Typen: PeekMut. Funktionen/Methoden: fmt, new, pop, deref, deref_mut. | — |
| [tests/rust/safe_abstraction/vec/original/vec/set_len_on_drop.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/set_len_on_drop.rs) | Typen: SetLenOnDrop. Funktionen/Methoden: new, increment_len, current_len, drop. | — |
| [tests/rust/safe_abstraction/vec/original/vec/spec_extend.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/spec_extend.rs) | Typen: SpecExtend. Funktionen/Methoden: spec_extend. | — |
| [tests/rust/safe_abstraction/vec/original/vec/spec_from_elem.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/spec_from_elem.rs) | Typen: SpecFromElem. Funktionen/Methoden: from_elem. | — |
| [tests/rust/safe_abstraction/vec/original/vec/spec_from_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/spec_from_iter.rs) | Typen: SpecFromIter. Funktionen/Methoden: from_iter. | — |
| [tests/rust/safe_abstraction/vec/original/vec/spec_from_iter_nested.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/spec_from_iter_nested.rs) | Typen: SpecFromIterNested. Funktionen/Methoden: from_iter. | — |
| [tests/rust/safe_abstraction/vec/original/vec/splice.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/vec/splice.rs) | Typen: Splice. Funktionen/Methoden: next, size_hint, next_back, drop, fill, move_tail. | — |
| [tests/rust/safe_abstraction/vec/original/wtf8/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/wtf8/mod.rs) | Typen: Wtf8Buf. Funktionen/Methoden: deref, deref_mut, fmt, new, with_capacity, from_bytes_unchecked, from_string, …. | — |
| [tests/rust/safe_abstraction/vec/original/wtf8/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/wtf8/tests.rs) | Funktionen/Methoden: code_point_from_u32, code_point_to_u32, c, code_point_to_lead_surrogate, code_point_to_trail_surrogate, code_point_from_char, code_point_to_string, …. | — |
| [tests/rust/safe_abstraction/vec/verified/alloc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/alloc.rs) | Typen: Global. Funktionen/Methoden: __rust_alloc, __rust_dealloc, __rust_realloc, __rust_alloc_zeroed, __rust_no_alloc_shim_is_unstable_v2, Global_alloc_id, produce_Allocator_Global, …. Stichworte: Verträge, Terminierung, Lemmas, Fixpunkte, Allokation. | assume im Text |
| [tests/rust/safe_abstraction/vec/verified/borrow.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/borrow.rs) | Typen: ToOwned, Cow. Funktionen/Methoden: borrow, to_owned, clone_into, clone, clone_from, is_borrowed, is_owned, …. | — |
| [tests/rust/safe_abstraction/vec/verified/boxed.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/boxed.rs) | Typen: Box. Funktionen/Methoden: Box_to_own, own_to_Box_in, Box_in_to_own, Box_separate_contents, Box_unseparate_contents, open_ref_init_perm_Box_in, init_ref_Box_in, …. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | assume im Text |
| [tests/rust/safe_abstraction/vec/verified/boxed/convert.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/boxed/convert.rs) | Typen: BoxFromSlice, StringError. Funktionen/Methoden: from, from_slice, boxed_slice_as_array_unchecked, try_from, downcast, downcast_unchecked, fmt. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/verified/boxed/iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/boxed/iter.rs) | Typen: BoxIter. Funktionen/Methoden: next, size_hint, nth, last, some, next_back, nth_back, …. | — |
| [tests/rust/safe_abstraction/vec/verified/boxed/thin.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/boxed/thin.rs) | Typen: ThinBox, WithHeader, WithOpaqueHeader, DropGuard. Funktionen/Methoden: new, try_new, new_unsize, fmt, deref, deref_mut, drop, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tests/rust/safe_abstraction/vec/verified/bstr.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/bstr.rs) | Typen: ByteString. Funktionen/Methoden: as_bytes, as_bytestr, as_mut_bytestr, deref, deref_mut, fmt, as_ref, …. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/mod.rs) | Typen: TryReserveError, TryReserveErrorKind. Funktionen/Methoden: kind, from, fmt. Stichworte: Verträge. | assume im Text |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/drain.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/drain.rs) | Typen: Drain, DropGuard. Funktionen/Methoden: new, as_slices, fmt, drop, join_head_and_tail_wrapping, next, size_hint, …. Stichworte: Invarianten. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/extract_if.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/extract_if.rs) | Typen: ExtractIf. Funktionen/Methoden: new, allocator, next, size_hint, drop, fmt. Stichworte: Invarianten, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/into_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/into_iter.rs) | Typen: IntoIter, Guard. Funktionen/Methoden: new, into_vecdeque, fmt, next, size_hint, advance_by, count, …. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/iter.rs) | Typen: Iter. Funktionen/Methoden: new, as_slices, fmt, default, clone, next, advance_by, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/iter_mut.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/iter_mut.rs) | Typen: IterMut. Funktionen/Methoden: new, into_slices, as_slices, as_mut_slices, fmt, default, next, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/macros.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/macros.rs) | Funktionen/Methoden: eq. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/mod.rs) | Typen: VecDeque, Dropper, Guard, SpecExtendFromWithin. Funktionen/Methoden: clone, clone_from, drop, default, ptr, push_unchecked, push_front_unchecked, …. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/spec_extend.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/spec_extend.rs) | Typen: SpecExtend, SpecExtendFront. Funktionen/Methoden: spec_extend, spec_extend_front, prepend, prepend_reversed. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/spec_from_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/spec_from_iter.rs) | Typen: SpecFromIter. Funktionen/Methoden: spec_from_iter. | — |
| [tests/rust/safe_abstraction/vec/verified/collections/vec_deque/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/collections/vec_deque/tests.rs) | Typen: VecDequeTester, BasicIterator, SimpleHasher. Funktionen/Methoden: bench_push_back_100, bench_push_front_100, bench_pop_back_100, bench_retain_whole_10000, bench_retain_odd_10000, bench_retain_half_10000, bench_pop_front_100, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/verified/ffi/c_str.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/ffi/c_str.rs) | Typen: CString, NulError, FromBytesWithNulErrorKind, FromVecWithNulError, IntoStringError, …. Funktionen/Methoden: as_bytes, into_bytes, new, spec_new_impl, spec_new_impl_bytes, from_vec_unchecked, _from_vec_unchecked, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tests/rust/safe_abstraction/vec/verified/ffi/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/ffi/mod.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/vec/verified/fmt.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/fmt.rs) | Funktionen/Methoden: format, format_inner. | — |
| [tests/rust/safe_abstraction/vec/verified/lib.miri.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/lib.miri.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/vec/verified/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/lib.rs) | Stichworte: Verträge. | Dateioptionen: skip_specless_fns ignore_unwind_paths |
| [tests/rust/safe_abstraction/vec/verified/macros.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/macros.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/vec/verified/raw_vec/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/raw_vec/mod.rs) | Typen: AllocInit, RawVec, RawVecInner. Funktionen/Methoden: mul_zero, capacity_overflow, new_cap, logical_capacity, RawVecInner_send_, RawVecInner_drop, RawVecInner_own_mono, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/safe_abstraction/vec/verified/raw_vec/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/raw_vec/tests.rs) | Typen: BoundedAlloc, ZST. Funktionen/Methoden: allocator_param, allocate, deallocate, reserve_does_not_overallocate, zst_sanity, zst, zst_reserve_panic, …. | — |
| [tests/rust/safe_abstraction/vec/verified/rc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/rc.rs) | Typen: RcInner, Rc, Guard, RcFromSlice, RcEqIdent, …. Funktionen/Methoden: rc_inner_layout_for_value_layout, from_inner, from_ptr, inner, into_inner_with_allocator, from_inner_in, from_ptr_in, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/verified/slice.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/slice.rs) | Typen: ConvertVec, DropGuard, Concat, Join, SpecCloneIntoVec. Funktionen/Methoden: sort, sort_by, sort_by_key, sort_by_cached_key, to_vec, to_vec_in, drop, …. Stichworte: Verträge, Invarianten. | Negativ-/Testmarkierung im Text |
| [tests/rust/safe_abstraction/vec/verified/str.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/str.rs) | Funktionen/Methoden: concat, join, join_generic_copy, borrow, borrow_mut, to_owned, clone_into, …. Stichworte: Verträge, Fixpunkte. | — |
| [tests/rust/safe_abstraction/vec/verified/string.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/string.rs) | Typen: String, FromUtf8Error, FromUtf16Error, SetLenOnDrop, ToString, …. Funktionen/Methoden: new, with_capacity, try_with_capacity, from_utf8, from_utf8_lossy, from_utf8_lossy_owned, from_utf16, …. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/verified/sync.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/sync.rs) | Typen: Arc, Weak, ArcInner, Guard, ArcFromSlice, …. Funktionen/Methoden: from_inner, from_ptr, into_inner_with_allocator, from_inner_in, from_ptr_in, fmt, arcinner_layout_for_value_layout, …. Stichworte: Verträge, Invarianten. | — |
| [tests/rust/safe_abstraction/vec/verified/task.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/task.rs) | Typen: Wake, LocalWake. Funktionen/Methoden: wake, wake_by_ref, from, raw_waker, clone_waker, drop_waker, local_raw_waker. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/cow.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/cow.rs) | Funktionen/Methoden: from, from_iter. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/drain.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/drain.rs) | Typen: Drain, DropGuard. Funktionen/Methoden: fmt, as_slice, allocator, keep_rest, as_ref, next, size_hint, …. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/extract_if.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/extract_if.rs) | Typen: ExtractIf. Funktionen/Methoden: new, allocator, next, size_hint, drop, fmt. Stichworte: Invarianten, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/in_place_collect.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/in_place_collect.rs) | Typen: InPlaceCollect, SpecInPlaceCollect. Funktionen/Methoden: in_place_collectible, needs_realloc, from_iter_in_place, write_in_place_with_drop, collect_in_place, as_into_iter. Stichworte: Verträge, Invarianten. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/in_place_drop.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/in_place_drop.rs) | Typen: InPlaceDrop, InPlaceDstDataSrcBufDrop. Funktionen/Methoden: len, drop. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/into_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/into_iter.rs) | Typen: IntoIter, NonDrop, DropGuard. Funktionen/Methoden: fmt, as_slice, as_mut_slice, allocator, as_raw_mut_slice, forget_allocation_drop_remaining, forget_remaining_elements, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/is_zero.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/is_zero.rs) | Funktionen/Methoden: is_zero. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/mod.rs) | Typen: Vec, BackshiftOnDrop, FillGapOnDrop, ExtendFromWithinSpec. Funktionen/Methoden: Vec, Vec_inv2, Vec_inv, Vec_send_, Vec_own_mono, Vec_send, iter, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Allokation. | Negativ-/Testmarkierung im Text; assume im Text |
| [tests/rust/safe_abstraction/vec/verified/vec/partial_eq.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/partial_eq.rs) | Funktionen/Methoden: eq, ne. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/peek_mut.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/peek_mut.rs) | Typen: PeekMut. Funktionen/Methoden: fmt, new, pop, deref, deref_mut. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/set_len_on_drop.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/set_len_on_drop.rs) | Typen: SetLenOnDrop. Funktionen/Methoden: new, increment_len, current_len, drop. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/spec_extend.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/spec_extend.rs) | Typen: SpecExtend. Funktionen/Methoden: spec_extend. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/spec_from_elem.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/spec_from_elem.rs) | Typen: SpecFromElem. Funktionen/Methoden: from_elem. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/spec_from_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/spec_from_iter.rs) | Typen: SpecFromIter. Funktionen/Methoden: from_iter. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/spec_from_iter_nested.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/spec_from_iter_nested.rs) | Typen: SpecFromIterNested. Funktionen/Methoden: from_iter. | — |
| [tests/rust/safe_abstraction/vec/verified/vec/splice.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/vec/splice.rs) | Typen: Splice. Funktionen/Methoden: next, size_hint, next_back, drop, fill, move_tail. | — |
| [tests/rust/safe_abstraction/vec/verified/wtf8/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/wtf8/mod.rs) | Typen: Wtf8Buf. Funktionen/Methoden: deref, deref_mut, fmt, new, with_capacity, from_bytes_unchecked, from_string, …. | — |
| [tests/rust/safe_abstraction/vec/verified/wtf8/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/wtf8/tests.rs) | Funktionen/Methoden: code_point_from_u32, code_point_to_u32, c, code_point_to_lead_surrogate, code_point_to_trail_surrogate, code_point_from_char, code_point_to_string, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/alloc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/alloc.rs) | Typen: Global. Funktionen/Methoden: __rust_alloc, __rust_dealloc, __rust_realloc, __rust_alloc_zeroed, __rust_no_alloc_shim_is_unstable_v2, alloc, dealloc, …. Stichworte: Allokation. | — |
| [tests/rust/safe_abstraction/vec/with-directives/borrow.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/borrow.rs) | Typen: ToOwned, Cow. Funktionen/Methoden: borrow, to_owned, clone_into, clone, clone_from, is_borrowed, is_owned, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/boxed.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/boxed.rs) | Typen: Box. Funktionen/Methoden: box_new, new, new_uninit, new_zeroed, pin, try_new, try_new_uninit, …. Stichworte: Allokation. | — |
| [tests/rust/safe_abstraction/vec/with-directives/boxed/convert.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/boxed/convert.rs) | Typen: BoxFromSlice, StringError. Funktionen/Methoden: from, from_slice, boxed_slice_as_array_unchecked, try_from, downcast, downcast_unchecked, fmt. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/boxed/iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/boxed/iter.rs) | Typen: BoxIter. Funktionen/Methoden: next, size_hint, nth, last, some, next_back, nth_back, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/boxed/thin.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/boxed/thin.rs) | Typen: ThinBox, WithHeader, WithOpaqueHeader, DropGuard. Funktionen/Methoden: new, try_new, new_unsize, fmt, deref, deref_mut, drop, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tests/rust/safe_abstraction/vec/with-directives/bstr.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/bstr.rs) | Typen: ByteString. Funktionen/Methoden: as_bytes, as_bytestr, as_mut_bytestr, deref, deref_mut, fmt, as_ref, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/mod.rs) | Typen: TryReserveError, TryReserveErrorKind. Funktionen/Methoden: kind, from, fmt. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/drain.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/drain.rs) | Typen: Drain, DropGuard. Funktionen/Methoden: new, as_slices, fmt, drop, join_head_and_tail_wrapping, next, size_hint, …. Stichworte: Invarianten. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/extract_if.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/extract_if.rs) | Typen: ExtractIf. Funktionen/Methoden: new, allocator, next, size_hint, drop, fmt. Stichworte: Invarianten, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/into_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/into_iter.rs) | Typen: IntoIter, Guard. Funktionen/Methoden: new, into_vecdeque, fmt, next, size_hint, advance_by, count, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/iter.rs) | Typen: Iter. Funktionen/Methoden: new, as_slices, fmt, default, clone, next, advance_by, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/iter_mut.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/iter_mut.rs) | Typen: IterMut. Funktionen/Methoden: new, into_slices, as_slices, as_mut_slices, fmt, default, next, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/macros.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/macros.rs) | Funktionen/Methoden: eq. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/mod.rs) | Typen: VecDeque, Dropper, Guard, SpecExtendFromWithin. Funktionen/Methoden: clone, clone_from, drop, default, ptr, push_unchecked, push_front_unchecked, …. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/spec_extend.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/spec_extend.rs) | Typen: SpecExtend, SpecExtendFront. Funktionen/Methoden: spec_extend, spec_extend_front, prepend, prepend_reversed. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/spec_from_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/spec_from_iter.rs) | Typen: SpecFromIter. Funktionen/Methoden: spec_from_iter. | — |
| [tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/collections/vec_deque/tests.rs) | Typen: VecDequeTester, BasicIterator, SimpleHasher. Funktionen/Methoden: bench_push_back_100, bench_push_front_100, bench_pop_back_100, bench_retain_whole_10000, bench_retain_odd_10000, bench_retain_half_10000, bench_pop_front_100, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/ffi/c_str.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/ffi/c_str.rs) | Typen: CString, NulError, FromBytesWithNulErrorKind, FromVecWithNulError, IntoStringError, …. Funktionen/Methoden: as_bytes, into_bytes, new, spec_new_impl, spec_new_impl_bytes, from_vec_unchecked, _from_vec_unchecked, …. Stichworte: Verträge, Invarianten, Allokation. | — |
| [tests/rust/safe_abstraction/vec/with-directives/ffi/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/ffi/mod.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/vec/with-directives/fmt.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/fmt.rs) | Funktionen/Methoden: format, format_inner. | — |
| [tests/rust/safe_abstraction/vec/with-directives/lib.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/lib.rs) | Stichworte: Verträge. | Dateioptionen: skip_specless_fns |
| [tests/rust/safe_abstraction/vec/with-directives/macros.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/macros.rs) | Rust-Quelltext | — |
| [tests/rust/safe_abstraction/vec/with-directives/raw_vec/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/raw_vec/mod.rs) | Typen: AllocInit, RawVec, RawVecInner. Funktionen/Methoden: capacity_overflow, new_cap, new, with_capacity, with_capacity_zeroed, min_non_zero_cap, new_in, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/raw_vec/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/raw_vec/tests.rs) | Typen: BoundedAlloc, ZST. Funktionen/Methoden: allocator_param, allocate, deallocate, reserve_does_not_overallocate, zst_sanity, zst, zst_reserve_panic, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/rc.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/rc.rs) | Typen: RcInner, Rc, Guard, RcFromSlice, RcEqIdent, …. Funktionen/Methoden: rc_inner_layout_for_value_layout, from_inner, from_ptr, inner, into_inner_with_allocator, from_inner_in, from_ptr_in, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/slice.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/slice.rs) | Typen: ConvertVec, DropGuard, Concat, Join, SpecCloneIntoVec. Funktionen/Methoden: sort, sort_by, sort_by_key, sort_by_cached_key, to_vec, to_vec_in, drop, …. Stichworte: Verträge, Invarianten. | Negativ-/Testmarkierung im Text |
| [tests/rust/safe_abstraction/vec/with-directives/str.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/str.rs) | Funktionen/Methoden: concat, join, join_generic_copy, borrow, borrow_mut, to_owned, clone_into, …. Stichworte: Verträge, Fixpunkte. | — |
| [tests/rust/safe_abstraction/vec/with-directives/string.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/string.rs) | Typen: String, FromUtf8Error, FromUtf16Error, SetLenOnDrop, ToString, …. Funktionen/Methoden: new, with_capacity, try_with_capacity, from_utf8, from_utf8_lossy, from_utf8_lossy_owned, from_utf16, …. Stichworte: Verträge, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/with-directives/sync.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/sync.rs) | Typen: Arc, Weak, ArcInner, Guard, ArcFromSlice, …. Funktionen/Methoden: from_inner, from_ptr, into_inner_with_allocator, from_inner_in, from_ptr_in, fmt, arcinner_layout_for_value_layout, …. Stichworte: Verträge, Invarianten. | — |
| [tests/rust/safe_abstraction/vec/with-directives/task.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/task.rs) | Typen: Wake, LocalWake. Funktionen/Methoden: wake, wake_by_ref, from, raw_waker, clone_waker, drop_waker, local_raw_waker. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/cow.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/cow.rs) | Funktionen/Methoden: from, from_iter. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/drain.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/drain.rs) | Typen: Drain, DropGuard. Funktionen/Methoden: fmt, as_slice, allocator, keep_rest, as_ref, next, size_hint, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/extract_if.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/extract_if.rs) | Typen: ExtractIf. Funktionen/Methoden: new, allocator, next, size_hint, drop, fmt. Stichworte: Invarianten, Prädikate. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/in_place_collect.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/in_place_collect.rs) | Typen: InPlaceCollect, SpecInPlaceCollect. Funktionen/Methoden: in_place_collectible, needs_realloc, from_iter_in_place, write_in_place_with_drop, collect_in_place, as_into_iter. Stichworte: Verträge, Invarianten. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/in_place_drop.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/in_place_drop.rs) | Typen: InPlaceDrop, InPlaceDstDataSrcBufDrop. Funktionen/Methoden: len, drop. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/into_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/into_iter.rs) | Typen: IntoIter, NonDrop, DropGuard. Funktionen/Methoden: fmt, as_slice, as_mut_slice, allocator, as_raw_mut_slice, forget_allocation_drop_remaining, forget_remaining_elements, …. Stichworte: Verträge. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/is_zero.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/is_zero.rs) | Funktionen/Methoden: is_zero. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/mod.rs) | Typen: Vec, BackshiftOnDrop, FillGapOnDrop, ExtendFromWithinSpec. Funktionen/Methoden: new, with_capacity, try_with_capacity, from_raw_parts, from_parts, into_raw_parts, into_parts, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | assume im Text |
| [tests/rust/safe_abstraction/vec/with-directives/vec/partial_eq.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/partial_eq.rs) | Funktionen/Methoden: eq, ne. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/peek_mut.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/peek_mut.rs) | Typen: PeekMut. Funktionen/Methoden: fmt, new, pop, deref, deref_mut. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/set_len_on_drop.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/set_len_on_drop.rs) | Typen: SetLenOnDrop. Funktionen/Methoden: new, increment_len, current_len, drop. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/spec_extend.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/spec_extend.rs) | Typen: SpecExtend. Funktionen/Methoden: spec_extend. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/spec_from_elem.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/spec_from_elem.rs) | Typen: SpecFromElem. Funktionen/Methoden: from_elem. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/spec_from_iter.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/spec_from_iter.rs) | Typen: SpecFromIter. Funktionen/Methoden: from_iter. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/spec_from_iter_nested.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/spec_from_iter_nested.rs) | Typen: SpecFromIterNested. Funktionen/Methoden: from_iter. | — |
| [tests/rust/safe_abstraction/vec/with-directives/vec/splice.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/vec/splice.rs) | Typen: Splice. Funktionen/Methoden: next, size_hint, next_back, drop, fill, move_tail. | — |
| [tests/rust/safe_abstraction/vec/with-directives/wtf8/mod.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/wtf8/mod.rs) | Typen: Wtf8Buf. Funktionen/Methoden: deref, deref_mut, fmt, new, with_capacity, from_bytes_unchecked, from_string, …. | — |
| [tests/rust/safe_abstraction/vec/with-directives/wtf8/tests.rs](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/wtf8/tests.rs) | Funktionen/Methoden: code_point_from_u32, code_point_to_u32, c, code_point_to_lead_surrogate, code_point_to_trail_surrogate, code_point_from_char, code_point_to_string, …. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/safe_abstraction/vec/.gitignore](../../../verifast-26.01/tests/rust/safe_abstraction/vec/.gitignore) | Projektbegleitdatei. | — |
| [tests/rust/safe_abstraction/vec/README.md](../../../verifast-26.01/tests/rust/safe_abstraction/vec/README.md) | Mitgelieferte Dokumentation | — |
| [tests/rust/safe_abstraction/vec/metadata.sh](../../../verifast-26.01/tests/rust/safe_abstraction/vec/metadata.sh) | Shell-/Hilfsskript. | — |
| [tests/rust/safe_abstraction/vec/original/Cargo.toml](../../../verifast-26.01/tests/rust/safe_abstraction/vec/original/Cargo.toml) | Cargo-/Toolkonfiguration. | — |
| [tests/rust/safe_abstraction/vec/update.sh](../../../verifast-26.01/tests/rust/safe_abstraction/vec/update.sh) | Shell-/Hilfsskript. | — |
| [tests/rust/safe_abstraction/vec/verified/.cargo/config.toml](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/.cargo/config.toml) | Cargo-/Toolkonfiguration. | — |
| [tests/rust/safe_abstraction/vec/verified/Cargo.lock](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | — |
| [tests/rust/safe_abstraction/vec/verified/Cargo.toml](../../../verifast-26.01/tests/rust/safe_abstraction/vec/verified/Cargo.toml) | Cargo-/Toolkonfiguration. | — |
| [tests/rust/safe_abstraction/vec/with-directives/Cargo.toml](../../../verifast-26.01/tests/rust/safe_abstraction/vec/with-directives/Cargo.toml) | Cargo-/Toolkonfiguration. | — |

## Rust: Unverifizierte Plattformbibliotheken

Bereich: `tests/rust/unverified`

Vertrauensbasis für Betriebssystem-, Socket- und Thread-Zugriffe. API-Spezifikation ist nicht gleich verifizierte Implementierung.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/unverified/platform/src/lib.rs](../../../verifast-26.01/tests/rust/unverified/platform/src/lib.rs) | Rust-Quelltext | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/platform/src/sockets.rs](../../../verifast-26.01/tests/rust/unverified/platform/src/sockets.rs) | Typen: WSADATA, in_addr, sockaddr, sockaddr_in, Socket. Funktionen/Methoden: WSAStartup, WSAGetLastError, socket, bind, listen, accept, recv, …. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/platform/src/threading_unix.rs](../../../verifast-26.01/tests/rust/unverified/platform/src/threading_unix.rs) | Typen: Thread, RunClosure, Mutex. Funktionen/Methoden: fork_joinable, join, fork, new, acquire, try_acquire, release, …. Stichworte: Allokation. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/platform/src/threading_windows.rs](../../../verifast-26.01/tests/rust/unverified/platform/src/threading_windows.rs) | Typen: CRITICAL_SECTION, Thread, RunClosure, MutexState, Mutex. Funktionen/Methoden: GetLastError, CreateThread, WaitForSingleObject, CloseHandle, InitializeCriticalSection, EnterCriticalSection, TryEnterCriticalSection, …. Stichworte: Allokation. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/sys/src/lib.rs](../../../verifast-26.01/tests/rust/unverified/sys/src/lib.rs) | Typen: Mutex. Funktionen/Methoden: new, lock, unlock. | Unverifizierte Implementierung / Vertrauensbasis |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [tests/rust/unverified/platform/.gitignore](../../../verifast-26.01/tests/rust/unverified/platform/.gitignore) | Projektbegleitdatei. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/platform/Cargo.lock](../../../verifast-26.01/tests/rust/unverified/platform/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/platform/Cargo.toml](../../../verifast-26.01/tests/rust/unverified/platform/Cargo.toml) | Cargo-/Toolkonfiguration. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/platform/spec/lib.rsspec](../../../verifast-26.01/tests/rust/unverified/platform/spec/lib.rsspec) | Rust-API-Verträge. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/sys/.gitignore](../../../verifast-26.01/tests/rust/unverified/sys/.gitignore) | Projektbegleitdatei. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/sys/Cargo.lock](../../../verifast-26.01/tests/rust/unverified/sys/Cargo.lock) | Fixierte Cargo-Abhängigkeiten. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/sys/Cargo.toml](../../../verifast-26.01/tests/rust/unverified/sys/Cargo.toml) | Cargo-/Toolkonfiguration. | Unverifizierte Implementierung / Vertrauensbasis |
| [tests/rust/unverified/sys/spec/lib.rsspec](../../../verifast-26.01/tests/rust/unverified/sys/spec/lib.rsspec) | Rust-API-Verträge. | Unverifizierte Implementierung / Vertrauensbasis |
