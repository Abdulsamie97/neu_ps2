# Algorithmen und funktionale Korrektheit

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Sortieren, Suchen, Permutationen, Graphmarkierung und Invarianten über Inhalte.

**6 Dateien: 6 Programmquellen, 0 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Algorithmische C-Beispiele

Bereich: `examples/ (einzelne Dateien)`

Inhalte, Sortierung und Mengenbeziehungen in Verträgen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/insertion_sort.c](../../../verifast-26.01/examples/insertion_sort.c) | Insertion Sort für verkettete Listen; laut lokalem Beispielindex steht Speichersicherheit im Vordergrund. Typen: list_node. Funktionen/Methoden: list_to_lseg, lseg_to_list, lseg_append_node, lseg_concat, lseg_concat_full, compare, insertion_sort_core, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/inverse.c](../../../verifast-26.01/examples/inverse.c) | Funktionen/Methoden: between, is_inverse, ints_split, ints_unseparate_same, ints_merge, ints_unseparate, forall_with_index_take_is_inverse, …. Stichworte: Verträge, Invarianten, Lemmas, Fixpunkte. | — |
| [examples/mergesort_and_binarysearch.c](../../../verifast-26.01/examples/mergesort_and_binarysearch.c) | Merge Sort und binäre Suche mit Sortiertheits- und Permutationsargumenten. Funktionen/Methoden: read_int, is_sorted_between, count_insert_sorted, count_sorted, is_permutation_sorted, insert_sorted_commut, insert_sorted_append_cons, …. Stichworte: Verträge, Invarianten, Lemmas, Fixpunkte, Allokation. | — |
| [examples/priorityqueue-forall_nth.c](../../../verifast-26.01/examples/priorityqueue-forall_nth.c) | Arraybasierter Heap als Prioritätswarteschlange. Typen: heap. Funktionen/Methoden: heap_index, heap_index_e, ge, ge_nth, ge_nth_except, heap_create, heap_is_empty, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte, Allokation. | Dateioptionen: disable_overflow_check prover:z3v4.5 |
| [examples/quicksort.c](../../../verifast-26.01/examples/quicksort.c) | Partitionierung und rekursives Quicksort. Funktionen/Methoden: option_le, option_le_option, is_sorted_between, le, ge, swap, partition, …. Stichworte: Verträge, Invarianten, Lemmas, Fixpunkte. | — |
| [examples/schorr_waite.c](../../../verifast-26.01/examples/schorr_waite.c) | Graphmarkierung mit dem Schorr-Waite-Algorithmus. Typen: node. Funktionen/Methoden: schorr_waite. Stichworte: Verträge, Invarianten, Prädikate. | — |
