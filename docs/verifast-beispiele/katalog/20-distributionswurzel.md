# Zusätzliche Dateien im Distributionshauptverzeichnis

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Lose C-Dateien und der zentrale Teststarter. Ihre Zugehörigkeit zur unveränderten Upstream-Auslieferung ist lokal nicht nachgewiesen.

**8 Dateien: 6 Programmquellen, 2 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Distributionshauptverzeichnis

Bereich: `.`

Zentraler Teststarter und lose C-Dateien. Die Herkunft der losen Dateien ist nicht gesichert; insbesondere pass/fail sind keine verlässlichen Statusangaben.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [basics.c](../../../verifast-26.01/basics.c) | Mehrere bewusst problematische Speicher-/Vertragsbeispiele; kein erfolgreicher Einstiegstest. Typen: cell, node. Funktionen/Methoden: foo1, foo2, foo3, foo4, foo5, foo6, foo7, …. Stichworte: Verträge, Allokation. | — |
| [fail.c](../../../verifast-26.01/fail.c) | Rückgabewert 1 widerspricht der Nachbedingung result == 0. Funktionen/Methoden: f, main. Stichworte: Verträge. | — |
| [fail1.c](../../../verifast-26.01/fail1.c) | Die Schleifeninvariante i <= 3 passt nicht zur Schleife bis i == 5. Funktionen/Methoden: main. Stichworte: Verträge, Invarianten. | — |
| [fraction-of-fraction.c](../../../verifast-26.01/fraction-of-fraction.c) | Funktionen/Methoden: test. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [issue589.c](../../../verifast-26.01/issue589.c) | Funktionen/Methoden: error. Stichworte: Verträge, Invarianten. | — |
| [pass.c](../../../verifast-26.01/pass.c) | Kleine Funktion mit passendem Rückgabevertrag. Funktionen/Methoden: f. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [test.bat](../../../verifast-26.01/test.bat) | Windows-Start-/Buildskript. | — |
| [testsuite.mysh](../../../verifast-26.01/testsuite.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_assume, -allow_should_fail, -assume_no_provenance, -assume_no_subobject_provenance, -disable_overflow_check, -fno-strict-aliasing |
