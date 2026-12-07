# Vollständiger Dateikatalog

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Einstieg und Lesehilfe](README.md)

Erfasst: **2253 Dateien**, davon **1530 Programmquelldateien**. Header, Spezifikationen, Skripte und Begleitmaterial werden separat ausgewiesen.

## Themen

| Thema | Programmquellen | Begleitdateien |
| --- | ---: | ---: |
| [Einstieg und C-Tutorial](katalog/01-einstieg.md) | 106 | 6 |
| [C-Sprache und Speicher](katalog/02-c-speicher.md) | 45 | 27 |
| [Sequenzielle Datenstrukturen](katalog/03-datenstrukturen.md) | 30 | 3 |
| [Algorithmen und funktionale Korrektheit](katalog/04-algorithmen.md) | 6 | 0 |
| [Beweistechniken und Ghost-Code](katalog/05-beweistechniken.md) | 40 | 4 |
| [Schleifen und Terminierung](katalog/06-terminierung.md) | 58 | 55 |
| [Strings, Dateien und I/O-Verträge](katalog/07-io.md) | 55 | 48 |
| [Threads und Synchronisation](katalog/08-threads.md) | 19 | 10 |
| [Locks, Busy-Waiting und Liveness](katalog/09-locks.md) | 41 | 59 |
| [Lockfreie und nebenläufige Datenstrukturen](katalog/10-lockfree.md) | 104 | 105 |
| [Module, Linking und Schnittstellen](katalog/11-module.md) | 65 | 78 |
| [Systemcode, Treiber und Sicherheit](katalog/12-systeme.md) | 86 | 147 |
| [Arithmetik und Gleitkomma](katalog/13-numerik.md) | 10 | 6 |
| [Verifikationswettbewerbe](katalog/14-wettbewerbe.md) | 29 | 11 |
| [Java und objektorientierte Verifikation](katalog/15-java.md) | 146 | 83 |
| [Java Card](katalog/16-javacard.md) | 35 | 13 |
| [Rust-Tutorial und Rust-Fallstudien](katalog/17-rust.md) | 405 | 46 |
| [Regressionen und Negativtests](katalog/18-regressionen.md) | 179 | 14 |
| [C++-Frontend und Sprachtests](katalog/19-cpp.md) | 65 | 6 |
| [Zusätzliche Dateien im Distributionshauptverzeichnis](katalog/20-distributionswurzel.md) | 6 | 2 |

## Abdeckung nach Herkunft

| Verzeichnis | Programmquellen | Begleitdateien | Gesamt |
| --- | ---: | ---: | ---: |
| examples | 781 | 654 | 1435 |
| tutorial | 42 | 0 | 42 |
| tutorial_solutions | 42 | 1 | 43 |
| javacard_tutorial | 10 | 0 | 10 |
| rust_tutorials | 84 | 7 | 91 |
| tests | 565 | 59 | 624 |
| (Hauptverzeichnis) | 6 | 2 | 8 |

## Nicht als Beispiele gezählt

Alle Dateien der sechs genannten Verzeichnisbäume sind entweder im Katalog oder in der folgenden Ausschlussstatistik enthalten. Auch Hilfsquellen, unverifizierte Rust-Bibliotheken und Original-/Vergleichsstände sind erfasst; sie sind nicht automatisch eigenständige Beispielprogramme.

| Ausschluss | Dateien |
| --- | ---: |
| Cargo-target | 679 |

Cargo-`target` enthält lokal erzeugte Compiler-, Cache-, Objekt- und Binärdateien, keine zusätzlichen Tutorialaufgaben. `bin`, `lib`, `etc`, `share` und `help` sind Werkzeuge, Laufzeit-/API-Bibliotheken, Konfiguration, Themes und Hilfetexte und liegen außerhalb der Beispielinventur. Die Bibliotheken können trotzdem Voraussetzungen der Beispiele sein.

## Nachvollziehbarkeit

- Erzeugen: `node scripts/catalog-verifast-examples.mjs`
- Vollständigkeit und Aktualität prüfen: `node scripts/catalog-verifast-examples.mjs --check`
- Katalogtests: `node --test scripts/test/verifast-catalog.test.mjs`
- Keine Dateien in der VeriFast-Distribution werden verändert. Es werden keine Beispielprogramme oder mitgelieferten Skripte ausgeführt.
- Neue, noch nicht zugeordnete Beispiele führen zu einem Fehler statt zu einem stillen Weglassen.
