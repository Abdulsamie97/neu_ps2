# VeriFast 26.01: Beispiele nach Themen

Diese Dokumentation erschließt den **lokal vorhandenen** Verzeichnisbaum
[`verifast-26.01`](../../verifast-26.01). Sie verändert weder die Beispiele noch
ihre Verifikationsoptionen und portiert sie nicht nach Pseudo2.

**[Zum vollständigen Dateikatalog mit allen Themen und Zählwerten](KATALOG.md)**

**[Beispiele direkt in Themenordnern mit Lernkommentaren und Zeilenerklärungen](LERNKOPIEN.md)**
Die Originaldistribution bleibt unverändert; die zusätzlich erzeugten Dateien
liegen in `verifast-beispiele/` im Repository-Hauptverzeichnis.

Die zusätzliche [Pseudo2-Sammlung](../../verifast-pseudo2/README.md) enthält
ausführbare Portierungen mit normalen deutschen Kommentaren, Einzelbeschreibungen
und separat ausgewiesenem VeriFast-Beweisstand. Ihr Abdeckungsbericht nennt auch
alle noch nicht portierten C-Dateien.

## Was ist erfasst?

- `examples`: größere Fallstudien, kleine Sprachbeispiele und Beweisbibliotheken.
- `tutorial` und `tutorial_solutions`: Aufgaben und annotierte Gegenstücke des
  C-Tutorials, jeweils 42 C-Dateien.
- `javacard_tutorial`: zehn Java-Card-Tutorialdateien.
- `rust_tutorials`: Unsafe-Rust-Aufgaben und Lösungen einschließlich Cargo-Projekten.
- `tests`: Regressionen und Negativfälle, aber auch größere Rust-Fallstudien und
  C++-Sprachbeispiele.
- Lose C-Dateien und Teststarter im Distributionshauptverzeichnis werden zusätzlich
  erfasst. Ob diese losen Dateien aus dem Originalpaket oder aus lokalen Versuchen
  stammen, ist nicht nachgewiesen.

Jede erfasste Datei steht **genau einmal** im Katalog. Auch Header, Ghost-Dateien,
Java-/Rust-Spezifikationen, Modulmanifeste, Skripte und Begleitdokumente sind
verlinkt, aber von den Programmquellen getrennt. Eine Quelldatei ist nicht
notwendigerweise ein eigenständig startbares Beispiel: Ein Projekt kann aus
mehreren Dateien bestehen, ein Tutorial aus mehreren Zwischenständen.

Lokale Cargo-`target`-Verzeichnisse und binäre Build-Artefakte sind ausgeschlossen.
Werkzeuge und Laufzeit-/API-Bibliotheken in `bin`, `lib`, `etc`, `share` sowie
Hilfeseiten in `help` sind keine zusätzlichen Beispielprogramme. Die genaue
Abdeckung und die Ausschlusszahlen stehen im [Katalog](KATALOG.md).

## Themenübersicht

| Thema | Inhalt und typische Beispiele |
| --- | --- |
| [Einstieg und C-Tutorial](katalog/01-einstieg.md) | Konto, Counter, Stack; Aufgaben getrennt von Lösungen. |
| [C-Sprache und Speicher](katalog/02-c-speicher.md) | Structs, Zeiger, Arrayzugriffe, globale Variablen, Casts, Unions, Präprozessor. |
| [Sequenzielle Datenstrukturen](katalog/03-datenstrukturen.md) | Listen, Stack, dynamisches Array, Mengen, Maps, Suchbäume, Iteratoren, Ownership. |
| [Algorithmen](katalog/04-algorithmen.md) | Quicksort, Merge Sort, binäre Suche, Heap, Inversion und Schorr-Waite. |
| [Beweistechniken](katalog/05-beweistechniken.md) | Prädikate, Ghost-Code, Lemmas, Fixpunkte, Funktionszeiger und Automatisierung. |
| [Schleifen und Terminierung](katalog/06-terminierung.md) | Invarianten, Tuerk-Schleifenverträge, decreases, wohlfundierte Rekursion. |
| [Strings und I/O](katalog/07-io.md) | Zeichenpuffer, Dateien, Netzwerk, abstrakte I/O-Verträge und Prophecies. |
| [Threads](katalog/08-threads.md) | Fractional Permissions, gemeinsame Counter, Barrieren, Monitore. |
| [Locks und Liveness](katalog/09-locks.md) | Futexe, Spinlocks, CLH-, Ticket- und Cohort-Locks, Lock-Handoff. |
| [Nebenläufige Datenstrukturen](katalog/10-lockfree.md) | CAS, MCAS, Shared Boxes, Queue, Stack, Mengen und Snapshots. Nicht alle sind lockfrei. |
| [Module und Linking](katalog/11-module.md) | Mehrdatei-Projekte, Imports, DLLs, ladbare Module und reduzierte Annotationen. |
| [Systeme und Sicherheit](katalog/12-systeme.md) | Linux-Kernel, USB-Tastaturtreiber, Heartbleed und kryptografische Protokolle. |
| [Numerik](katalog/13-numerik.md) | Ganzzahlgrenzen, Bitoperationen, Abschneiden, Gleitkomma und Rundung. |
| [Wettbewerbsaufgaben](katalog/14-wettbewerbe.md) | VSTTE, VerifyThis, FM und VACID-0. |
| [Java](katalog/15-java.md) | Objektorientierung, Instanzprädikate, Collections, Vererbung und Frontend-Fälle. |
| [Java Card](katalog/16-javacard.md) | Applets, Transaktionen, Geldbörse, EID-Karte und geteilte Dienste. |
| [Rust](katalog/17-rust.md) | Unsafe-Tutorial, Borrowing, sichere Abstraktionen, partielle Bibliotheksbeweise und Refinement Checker. |
| [Regressionen](katalog/18-regressionen.md) | Parser-/Typfehler, unzulässige Beweisschritte und andere positive/negative Tests. |
| [C++](katalog/19-cpp.md) | Konstruktoren, Destruktoren, virtuelle Methoden, Referenzen, Templates und new/delete. |
| [Zusätzliche Root-Dateien](katalog/20-distributionswurzel.md) | Teststarter und lose pass/fail-/Fehlerbeispiele mit ungeklärter Herkunft. |

Die Einordnung hat ein Hauptthema pro Datei. Überschneidungen sind beabsichtigt:
Ein Java-Ticketlock steht bei Locks, Java-Card-Code bei Java Card, Wettbewerbsbeispiele
bei ihrem Wettbewerb. Das vermeidet doppelte Einträge und doppelte Zählung.

## Empfohlener Lernweg

1. **Verträge und Speicherbesitz:**
   [account.c](../../verifast-26.01/tutorial_solutions/account.c),
   [deposit.c](../../verifast-26.01/tutorial_solutions/deposit.c),
   [limit.c](../../verifast-26.01/tutorial_solutions/limit.c),
   [pred.c](../../verifast-26.01/tutorial_solutions/pred.c).
   Vor- und Nachbedingungen, Besitz von Feldern, Kapselung durch Prädikate.
2. **Rekursive Daten und Schleifen:**
   [stack.c](../../verifast-26.01/tutorial_solutions/stack.c),
   [dispose.c](../../verifast-26.01/tutorial_solutions/dispose.c),
   [popn.c](../../verifast-26.01/tutorial_solutions/popn.c),
   [reverse.c](../../verifast-26.01/tutorial_solutions/reverse.c).
   Heap-Struktur, Freigabe und Schleifeninvarianten.
3. **Mehr als Speichersicherheit:**
   [sum.c](../../verifast-26.01/tutorial_solutions/sum.c) mit
   [sum_full.c](../../verifast-26.01/tutorial_solutions/sum_full.c) vergleichen;
   anschließend [fixpoints.c](../../verifast-26.01/tutorial_solutions/fixpoints.c),
   [lemma.c](../../verifast-26.01/tutorial_solutions/lemma.c) und
   [leftpad.c](../../verifast-26.01/examples/leftpad.c).
   Welche Aussage über das Ergebnis steht tatsächlich im Vertrag?
4. **Arrays, Strings und Algorithmen:**
   [students.c](../../verifast-26.01/tutorial_solutions/students.c),
   [strlen.c](../../verifast-26.01/tutorial_solutions/strlen.c),
   [arraylist.c](../../verifast-26.01/examples/arraylist.c),
   [quicksort.c](../../verifast-26.01/examples/quicksort.c).
   Grenzen, Speichersegmente, abstrakte Inhalte und Sortiertheit.
5. **Nebenläufigkeit:**
   [threads.c](../../verifast-26.01/tutorial_solutions/threads.c),
   [fractions.c](../../verifast-26.01/tutorial_solutions/fractions.c),
   [precise.c](../../verifast-26.01/tutorial_solutions/precise.c),
   [mutexes.c](../../verifast-26.01/tutorial_solutions/mutexes.c).
   Danach Monitore, Shared Boxes und Locks, erst dann MCAS und Treiber.
6. **Andere Sprachen:** Java-Grundlagen beziehungsweise Rust-Aufgaben und ihre
   Lösungen lesen. Rust-Bibliotheksfallstudien mit ihren Einschränkungen sind kein
   Ersatz für einen Einstieg in Ownership und Borrowing.

Die gleichnamigen Dateien in `tutorial` sind die Übungsstände zu
`tutorial_solutions`. Dasselbe Prinzip gilt für Rust `problems` und `solutions`.
Der Dateikatalog benennt für die C-Tutorialdateien die konkrete Übungsaufgabe.
Die Lösungen sind keine Zusicherung, dass jede Datei ohne die vorgesehenen
Optionen erfolgreich verifiziert wird.

## Was bedeuten die Dateien?

| Dateityp | Bedeutung |
| --- | --- |
| `.c`, `.cpp`, `.java`, `.rs`, `.scala` | Programmquellen, möglicherweise nur Teil eines Projekts oder ein Teststand. |
| `.h`, `.gh` | C-/C++-Schnittstelle beziehungsweise Ghost-/Beweisbibliothek. |
| `.jarsrc` | Java-Quellmodul; oft der richtige Einstieg für ein Mehrdatei-Beispiel. |
| `.jarspec`, `.javaspec`, `.rsspec` | Modul-/API-Spezifikationen. Ein Vertrag allein verifiziert nicht seine Implementierung. |
| `.vfmanifest`, `.dlsymspec`, `.def` | Linking, exportierte Symbole und ihre Verträge. |
| `.mysh` | Skript für VeriFasts eigenes `mysh`, nicht für Bash oder PowerShell. |
| `Makefile`, `.bat`, `.sh`, `Cargo.toml` | Build-/Hilfsdateien. Ein erfolgreicher Compilerlauf ist keine formale Verifikation. |
| `.v` | Rocq-/Coq-Beweisdatei oder erwartete Beweisausgabe. |

Typ-/Funktionsnamen und Stichworte im generierten Katalog sind automatisch
extrahierte **Textmerkmale**. Sie sind weder ein vollständiger AST noch ein
semantischer Verifikationsbericht. Kommentare oder unvollständige Quellen können
diese Merkmale beeinflussen. Die Themenbeschreibungen und ausgewählten
Beispielerläuterungen sind gesondert gepflegt.

## Verifikation starten

**Hier wurden die Dateien inventarisiert und dokumentiert, nicht sämtliche
Programme ausgeführt oder neu verifiziert.** Ein nicht markierter Eintrag heißt
nicht „erfolgreich geprüft“.

Für ein einzelnes Beispiel zuerst den passenden Befehl in
[`testsuite.mysh`](../../verifast-26.01/testsuite.mysh) oder im projektnahen
`.mysh`-Skript lesen. Diese Skripte legen Include-Pfade, abhängige Module,
Prover, Maschinenmodell und erlaubte Vereinfachungen fest.

Beispiel aus dem zentralen Testskript, vom Repository-Hauptverzeichnis aus:

```powershell
.\verifast-26.01\bin\verifast.exe -disable_overflow_check .\verifast-26.01\examples\counter.c
```

Hier wird die Überlaufprüfung **absichtlich deaktiviert**, genau wie im
mitgelieferten Szenario. Das ist kein Beweis der Überlauffreiheit.
Für einen vergleichbaren Lauf im Pseudo2-C-Direkt-Editor müssen dieselben
relevanten Optionen und Verträge gelten; nicht jedes native Beispiel wird durch
den Pseudo2-Generator oder den Webeditor abgedeckt.

Den lokalen Teststarter benutzt man aus dem Distributionsordner:

```powershell
Set-Location .\verifast-26.01
.\test.bat
```

Das ist **kein reiner Lesetest**: Die Suite kann Dateien erzeugen, bauen oder
entfernen und benötigt je Teilbereich zusätzliche Werkzeuge. Vor einem Gesamtlauf
die Skripte prüfen. Kernel-, Java-Frontend- und Rust-Projekte können weitere
Plattform-/Toolchain-Voraussetzungen haben; eine mitgelieferte README kann
historische Build-Anweisungen enthalten.

Wichtige projektspezifische Anleitungen:

- [Rust-Suite und bekannte Grenzen](../../verifast-26.01/tests/rust/README.md)
  sowie [Rust-Tutorial-Aufrufe](../../verifast-26.01/rust_tutorials/purely_unsafe/solutions/verify.mysh).
- [Faire Java-Locks](../../verifast-26.01/examples/busywaiting/flexiblespecs/ticketlock-java/README.md).
- [Helloproc bauen oder nur verifizieren](../../verifast-26.01/examples/helloproc/helloproc_README.txt)
  und [Kernel Verification Kit](../../verifast-26.01/examples/helloproc/vf_README.txt).
- [Java-Frontend](../../verifast-26.01/examples/java/frontend/README): dessen
  README nennt einen zusätzlichen AST-Server und `VERIFAST_JAVA_AST_SERVER`.

## Grenzen und absichtliche Fehlerfälle

**Erwartete Fehler:** `tests/errors` enthält gezielte Ablehnungsfälle. Auch in
anderen Verzeichnissen gibt es `//~`-/`/*~`-Markierungen. Im Katalog wird ihr
Vorkommen als Textmerkmal angezeigt. `-allow_should_fail` erlaubt die erwarteten
Ablehnungen innerhalb eines Tests; es macht den problematischen Code nicht korrekt.
Fehlende Markierungen beweisen umgekehrt nicht, dass eine Datei erfolgreich ist.

**Optionen beeinflussen die Aussage:** `-disable_overflow_check`,
`-allow_assume`, `-skip_specless_fns`, `-ignore_unwind_paths`,
`-ignore_ref_creation` und Provenance-/Aliasing-Optionen dürfen nicht stillschweigend
entfallen oder als gleichwertig mit einer vollständigen Prüfung behandelt werden.
Mit `-read_options_from_source_file` können Optionen aus `verifast_options{…}`
gelesen werden. Der Katalog zeigt solche Dateioptionen und wichtige Skriptoptionen.

**Konkrete inhaltliche Grenzen:**

- Auch im [Java-Card-Tutorial](katalog/16-javacard.md) sind didaktische
  Problemstände enthalten: `min.java` und `minsep.java` geben bei `x=3, y=2, z=1`
  den Wert 2 statt 1 zurück. `abs.java` schließt den problematischen
  `short`-Randwert -32768 nicht aus; `abs_trunc.java` garantiert in der aktiven
  Nachbedingung nur `true`. Der Vertrag von `rotate.java` sagt nichts über die
  Reihenfolge der Arrayinhalte nach dem Aufruf aus. Diese Hinweise stammen aus
  der Quelltextlektüre, nicht aus einem hier ausgeführten Verifikationslauf.
- [VSTTE 2012](../../verifast-26.01/examples/vstte2012/README.txt): Die Breitensuche
  belegt einen Pfad der Ergebnislänge, aber weder Minimalität noch Vollständigkeit.
  Die Queue-Beschreibung nennt ein unbewiesenes Hilfslemma. Bei der Baumrekonstruktion
  unterscheiden sich die Terminierungsaussagen des reinen Modells und des C-Codes.
- [MCAS im alten mitgelieferten Index](../../verifast-26.01/examples/index.html):
  Dort steht ein TODO zu noch nicht bewiesenen Hilfslemmas. Dies ist ein Hinweis der
  lokalen Begleitdokumentation, keine aktuelle Gesamtbewertung jedes Beweisstands.
- [Rust](../../verifast-26.01/tests/rust/README.md): Die README beschreibt
  Einschränkungen bei den Aliasing-Regeln und der Prüfung neu erzeugter Referenzen.
  `tests/rust/unverified` ist ausdrücklich eine **unverifizierte Vertrauensbasis**.
- [RawVec](../../verifast-26.01/tests/rust/safe_abstraction/raw_vec/README.md) und
  [LinkedList](../../verifast-26.01/tests/rust/safe_abstraction/linked_list/README.md)
  beschreiben partielle Verifikation mit Caveats. Die unter `vec` enthaltenen
  `original`-, `with-directives`- und `verified`-Bäume sind unterschiedliche
  Bibliotheksstände, nicht drei vollständig verifizierte Beispielserien.
- Netzwerk-, Kryptografie- und Treiberbeispiele hängen an ihren modellierten
  Schnittstellen. Ein Ergebnis gilt relativ zu diesen Verträgen und Annahmen,
  nicht automatisch für sämtliche reale Plattformimplementierungen.

Der [ursprüngliche lokale Beispielindex](../../verifast-26.01/examples/index.html)
enthält hilfreiche Erläuterungen, verweist aber teilweise auf nicht mitgelieferte
`.html`-Quellansichten. Deshalb verlinkt dieser Katalog direkt auf vorhandene
Quelldateien. Er ist eine Bestandsaufnahme dieser lokalen Installation und kein
Abgleich mit einem frisch heruntergeladenen Releasearchiv.

## Katalog aktuell halten

```powershell
node scripts/catalog-verifast-examples.mjs
node scripts/catalog-verifast-examples.mjs --check
node --test scripts/test/verifast-catalog.test.mjs
```

Die Themenzuordnung und fachlichen Kurzbeschreibungen stehen in
[`scripts/verifast-catalog-data.mjs`](../../scripts/verifast-catalog-data.mjs),
die Inventur in
[`scripts/catalog-verifast-examples.mjs`](../../scripts/catalog-verifast-examples.mjs).
Die Prüfung kontrolliert Abdeckung, Links und Übereinstimmung der erzeugten
Kapitel mit dem aktuellen Dateibestand. Nicht zugeordnete neue Bereiche werden
als Fehler gemeldet. Die generierten Kapitel nicht von Hand bearbeiten.

Eine Pseudo2-Versionsänderung ist hierfür nicht nötig: Diese Änderung betrifft
nur die Dokumentation und ihre Inventur, nicht Sprache, Generatoren oder Editoren.
