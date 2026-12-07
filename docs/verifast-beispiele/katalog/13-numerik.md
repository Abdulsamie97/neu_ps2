# Arithmetik und Gleitkomma

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Ganzzahlgrenzen, Bitoperationen, Abschneiden, exakte Wurzeln, Rundung und Intervallarithmetik.

**16 Dateien: 10 Programmquellen, 6 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Ganzzahlen und Bitoperationen

Bereich: `examples/ (einzelne Dateien)`

Grenzen, Maschinenmodelle und Abschneiden.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/16bittest.c](../../../verifast-26.01/examples/16bittest.c) | Funktionen/Methoden: test. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/64bittest.c](../../../verifast-26.01/examples/64bittest.c) | Funktionen/Methoden: test. Stichworte: Verträge. | Dateioptionen: target:LP64 |
| [examples/bitops_examples.c](../../../verifast-26.01/examples/bitops_examples.c) | Funktionen/Methoden: test, Z_of_uint8_eq, bitand_uint8_symm, limits_test, limits_test_64, limits_test_24, truncate_unsigned_test, …. Stichworte: Verträge, Lemmas. | — |
| [examples/limits.c](../../../verifast-26.01/examples/limits.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | — |
| [examples/reallittest.c](../../../verifast-26.01/examples/reallittest.c) | Funktionen/Methoden: foo, main. Stichworte: Verträge, Lemmas. | — |
| [examples/short.c](../../../verifast-26.01/examples/short.c) | Typen: myStruct. Funktionen/Methoden: m. Stichworte: Verträge, Allokation. | — |
| [examples/truncating.c](../../../verifast-26.01/examples/truncating.c) | Funktionen/Methoden: truncate_int32_def, test. Stichworte: Verträge, Lemmas. | — |

## Gleitkomma

Bereich: `examples/floating_point`

Exakte Quadratwurzel, Quadratwurzel mit Rundung und Intervallarithmetik.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/floating_point/interval_arithmetic/interval.c](../../../verifast-26.01/examples/floating_point/interval_arithmetic/interval.c) | Typen: interval. Funktionen/Methoden: leq_double_real, leq_real_double, between, is_pos_double, between_lemma, double_add_lower_bound, double_add_upper_bound, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/floating_point/sqrt_exact/sqrt_exact.c](../../../verifast-26.01/examples/floating_point/sqrt_exact/sqrt_exact.c) | Funktionen/Methoden: vector_size, my_sqrt, overestimation_lemma1, overestimation_lemma2, decreases_lemma. Stichworte: Verträge, Invarianten, Terminierung, Lemmas. | — |
| [examples/floating_point/sqrt_with_rounding/sqrt_with_rounding.c](../../../verifast-26.01/examples/floating_point/sqrt_with_rounding/sqrt_with_rounding.c) | Funktionen/Methoden: vector_size, next, test, my_sqrt, overestimation_lemma1, overestimation_lemma2, decreases_lemma, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/floating_point/interval_arithmetic/interval_math.h](../../../verifast-26.01/examples/floating_point/interval_arithmetic/interval_math.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/floating_point/interval_arithmetic/vf__interval_floating_point.h](../../../verifast-26.01/examples/floating_point/interval_arithmetic/vf__interval_floating_point.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/floating_point/sqrt_exact/exact_math.h](../../../verifast-26.01/examples/floating_point/sqrt_exact/exact_math.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/floating_point/sqrt_exact/vf__exact_floating_point.h](../../../verifast-26.01/examples/floating_point/sqrt_exact/vf__exact_floating_point.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/floating_point/sqrt_with_rounding/rounding_math.h](../../../verifast-26.01/examples/floating_point/sqrt_with_rounding/rounding_math.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/floating_point/sqrt_with_rounding/vf__rounding_floating_point.h](../../../verifast-26.01/examples/floating_point/sqrt_with_rounding/vf__rounding_floating_point.h) | C/C++-Header und Schnittstellenverträge. | — |
