# Beispiele direkt in Themenordnern

Zusätzlich zum bestehenden Katalog gibt es **echte Beispielkopien auf der
Festplatte**, nicht nur Verweise. Sie liegen im Ordner
[`verifast-beispiele`](../../verifast-beispiele/README.md).

## Ordner öffnen

Zum Beispiel:

```text
verifast-beispiele/
  README.md
  01-einstieg/
    README.md
    tutorial/
      account.c
      account.c.erklaerung.md
    tutorial_solutions/
      account.c
      account.c.erklaerung.md
  03-datenstrukturen/
    examples/
      arraylist.c
      arraylist.c.erklaerung.md
      arraylist.h
      arraylist.h.erklaerung.md
  ...
  manifest.json
```

Alle 20 Themen des Katalogs besitzen einen eigenen Ordner. Darunter bleibt der
alte Pfad erkennbar, damit gleichnamige Dateien, Aufgaben, Lösungen und alternative
Implementierungen nicht miteinander vermischt werden.

Jede erfasste Datei wird kopiert. Auch notwendige Header, Ghost-Bibliotheken,
Spezifikationen, Skripte und Begleitdokumente erscheinen im passenden Thema.
Cargo-Buildverzeichnisse und Binärartefakte sind weiterhin ausgeschlossen.

## Was ist kommentiert?

- C-, C++-, Java-, Rust- und Scala-Quellkopien erhalten zusätzliche deutsche
  Kommentare mit der Markierung `Lernhilfe Z…`.
- Header, Ghost-Header und Java-/Rust-API-Spezifikationen werden ebenfalls
  berücksichtigt.
- Zu **jeder Datei** gehört eine `.erklaerung.md` mit einer einfachen Einführung,
  wichtigen Begriffen, Hinweisen zu Fehlerfällen und Links zum Original.
- Bei Textdateien ordnet eine Tabelle **jede Originalzeile** einer Erklärung zu.
  Leerzeilen und vorhandene Autorenkommentare sind zur eindeutigen Zuordnung
  ebenfalls enthalten.
- Mehrzeilige Strings, Blockkommentare, VeriFast-Blockannotation und fortgesetzte
  Makros werden innen nicht mit zusätzlichen Kommentaren verändert. Ihre Zeilen
  werden in der Erklärungstabelle behandelt.
- Builddateien, Manifeste und Skripte bleiben inhaltlich unverändert; ihre Zeilen
  werden in der Begleitdatei erläutert. Word-/PowerPoint-Dateien werden bytegetreu
  kopiert und erhalten eine Beschreibung ihrer Rolle, keine erfundenen
  Quelltextzeilen oder automatische Übersetzung des Dokumentinhalts.

Die Z-Nummer eines Lernkommentars bezieht sich auf die ursprüngliche Datei.
Beispielsweise heißt `Lernhilfe Z13`: Die Erklärung gehört zur Originalzeile 13.
Durch eingefügte Kommentare sind die tatsächlichen Zeilennummern der Kopie größer.

## Beispiel einfach erklärt

Bei [account.c](../../verifast-beispiele/01-einstieg/tutorial_solutions/account.c)
geht es um ein Konto mit einem Feld `balance`, also dem Kontostand:

1. `struct account` beschreibt, welche Daten zu einem Konto gehören. Hier wird
   noch kein konkretes Konto angelegt.
2. `create_account` reserviert Speicher. Bei einem Fehlschlag wird abgebrochen;
   andernfalls wird `balance` auf 0 gesetzt und das neue Konto zurückgegeben.
3. Die Nachbedingung sagt nicht nur „der Wert ist 0“, sondern gibt auch die
   Besitzrechte am Feld und am Allokationsblock an den Aufrufer zurück.
4. `account_set_balance` darf den Kontostand ändern, wenn der Aufrufer die dafür
   nötigen Feldrechte besitzt. Danach beschreibt die Nachbedingung den neuen Wert.
5. `account_dispose` benötigt zusätzlich den Allokationsnachweis und gibt den
   Speicher mit `free` frei. Anschließend darf der alte Zeiger nicht mehr für
   Zugriffe auf dieses Konto benutzt werden.
6. `main` legt ein Konto an, setzt den Stand auf 5 und gibt den Speicher frei.

Die [zugehörige Zeilentabelle](../../verifast-beispiele/01-einstieg/tutorial_solutions/account.c.erklaerung.md)
zeigt daneben den genauen Originaltext.

## Grenzen der Lesehilfen

Die Erläuterungen sind **automatisch aus erkannten Sprachkonstrukten und gepflegten
Beschreibungen erzeugt**. Es handelt sich nicht um eine individuell fachlich
geprüfte Erklärung jedes Algorithmus und jedes Beweisschritts. Komplexe oder nicht
sicher erkannte Fortsetzungszeilen werden ausdrücklich als kontextabhängig
gekennzeichnet. Bei vorhandenen Autorenkommentaren wird ihre Rolle benannt; eine
vollständige Übersetzung sämtlicher englischer Kommentare wird nicht behauptet.

Eine Erklärung wie „setzt das Feld auf einen Wert“ beschreibt die Schreibweise,
beweist aber nicht, dass der Zugriff an dieser Stelle zulässig ist. Das muss der
Vertrag zusammen mit dem VeriFast-Beweis rechtfertigen.

Die Quelldateien enthalten sämtliche Originalzeilen unverändert. Entfernt man
ausschließlich die markierten Lernkommentare, entsteht bytegetreu das Original.
Dies wird für die gesamte erzeugte Sammlung automatisiert geprüft.

Ein zusätzlicher Stichprobenvergleich mit dem lokalen VeriFast wurde für sieben
Original-/Kopienpaare ausgeführt. Mit denselben Optionen
`-c -disable_overflow_check` ergaben sich bei `account.c`, `stack.c`, `reverse.c`,
`counter_with_pred.c` und `arraylist.c` jeweils dieselben erfolgreichen Ergebnisse
und Anweisungszahlen. `javacard_tutorial/min.java` und `fail1.c` wurden in beiden
Fassungen abgelehnt. Das ersetzt keine Verifikation sämtlicher Lernkopien und
belegt ausdrücklich keine Überlauffreiheit.

**Die thematische Sammlung ist eine Lesesammlung, keine vollständig umgebaute
Buildumgebung.** Relative Includes, Java-Module, Cargo-Abhängigkeiten und Skripte
können über Themengrenzen hinweg aufeinander verweisen. `__LINE__`, Fehlermarker
oder andere positionsabhängige Tests können auf eingefügte Zeilen reagieren.
Verifikation und Ausführung deshalb im unveränderten Originalprojekt starten.

## Neu erzeugen und prüfen

Vom Repository-Hauptverzeichnis aus:

```powershell
node scripts/prepare-verifast-learning-examples.mjs
node scripts/prepare-verifast-learning-examples.mjs --check
node --test scripts/test/verifast-learning-notes.test.mjs
```

Der Ausgabeordner ist als regenerierbare Lernsammlung in `.gitignore` eingetragen.
In Git bleiben der Erzeuger, die Themenregeln, die Tests und diese Anleitung.
Nach einem neuen Klonen legt der erste Befehl die Ordner und Dateien wieder an.
Der ursprüngliche Katalog bleibt daneben bestehen.

`manifest.json` verzeichnet Originalpfad, Prüfsummen, Zeilenzahl und erzeugte
Dateien. Der Erzeuger überschreibt keine nachträglich lokal geänderten Lernkopien
und löscht keine Dateien automatisch. Eigene dauerhafte fachliche Verbesserungen
sollten in die Erklärungsregeln aufgenommen werden, nicht nur in eine Kopie.
