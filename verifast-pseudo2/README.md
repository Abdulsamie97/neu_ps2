# C-Beispiele als Pseudo2-Programme

Die Programme sind nach Themen geordnet. Jede `.pseudo2`-Datei lässt sich einzeln
im Pseudo2-Editor öffnen und ausführen. Die Kommentare erklären den jeweiligen
Algorithmus in einfacher Sprache und nennen die C-Quelle. Eigene `vf_`-Aufrufe
werden nicht verwendet.

- [Katalog: Erklärung, Herkunft, Unterschiede und Beweisstatus jeder Portierung](KATALOG.md)
- [Abdeckung: Zuordnung aller C-Dateien der lokalen Distribution](ABDECKUNG.md)
- [Maschinenlesbare Quellen, Ausgaben und Beweisstände](manifest.json)

## Stand und Umfang

**Die Portierung aller geeigneten C-Beispiele ist noch nicht abgeschlossen.**
Diese Sammlung enthält 56 Programme in neun Themenordnern.
Der Abdeckungsbericht führt auch jede noch nicht portierte C-Datei auf.
Ein Eintrag ohne Portierung bedeutet nicht, dass die Datei unmöglich zu
übertragen wäre. Mehrere C-Beweisvarianten können denselben Algorithmus haben;
ihre Zuordnung ersetzt keine Übernahme aller Beweise dieser Varianten.

Die ursprüngliche Distribution und der bisherige VeriFast-Katalog bleiben
unverändert. Die Programme liegen absichtlich nicht im alten Xtext-Testkorpus.

## Beweisstände

- **Vertrag verifiziert:** VeriFast akzeptiert das gesamte erzeugte Programm
  einschließlich seiner angegebenen Assertions und Nachbedingungen.
- **Speicher-/Bereichsnachweis verifiziert:** VeriFast akzeptiert das Programm,
  aber es wird kein vollständiger funktionaler Inhaltsbeweis behauptet.
- **Beweis offen:** Das Programm läuft, VeriFast weist den erzeugten Nachweis
  jedoch noch zurück. Ein vorhandener Vertrag allein ist kein bestandener Beweis.
- **Vertragsmodus nicht unterstützt:** Der ausführbare C-Direkt-Modus ist
  verwendbar, das native Vertragsmodell kann eine benötigte Operation noch nicht
  übersetzen.
- **Erwarteter Verifikationsfehler:** Der Vertrag ist absichtlich falsch.
  Das Zurückweisen ist hier das erwartete Testergebnis.

Pseudo2 kann zurzeit keine eigenen rekursiven Prädikate, Ghost-Listenmodelle,
Fixpunkte und Lemmas deklarieren. Genau diese Konstrukte tragen viele originale
C-Beweise. Kopierte Beweiszeilen in einem gewöhnlichen Kommentar würden daran
nichts ändern und werden deshalb nicht als Beweis ausgegeben. Ebenso werden
keine `assume`- oder `leak`-Anweisungen hinzugefügt, um einen grünen Status zu
erzwingen.

## Unterschiede zu C

Arrays beginnen in diesen Programmen bei 1. Struct-Variablen halten Referenzen;
eine C-Wertkopie wird bei Bedarf feldweise geschrieben. Allgemeine C-Zeiger,
Pointerarithmetik, Funktionszeiger, Threads, atomare Speicheroperationen,
Betriebssystemzugriffe und ausdrückliche Speicherfreigaben sind nicht durch
gleichwertige Sprachmittel verfügbar. Entsprechende Vereinfachungen stehen
jeweils im Katalog. Byte- und Zeichenarrays sind keine vollständige Abbildung
des JavaScript-Stringmodells oder aller C-Zeichenkodierungen.

JavaScript verwendet ein anderes Zahlenmodell als natives C. Die Beweise gelten
für das erzeugte native `int`-Modell und seine Vorbedingungen. Erfolgreiche
Beispielausgaben oder endlich viele Tests beweisen keine allgemeine Korrektheit.

## Prüfung

Im Repository-Hauptverzeichnis:

```sh
npm run compile
node scripts/verifast-port-catalog.mjs --check
node --test scripts/test/verifast-ports.test.mjs
```

Build und Tests können auch gemeinsam mit `npm run test:verifast-ports` gestartet werden.

Der Test validiert jedes Programm mit Langium, erzeugt JavaScript und C-Direkt,
prüft die genaue JavaScript-Ausgabe und startet den mitgelieferten VeriFast.
VeriFast läuft mit `-c -target Win64` unter Windows beziehungsweise `Linux64`
unter Linux, **ohne abgeschaltete Overflow-Prüfung**. `-c` bedeutet, dass keine
zusätzliche modulübergreifende Linkprüfung erfolgt. Fehlt auf einer anderen
Plattform das passende VeriFast-Binary, wird dies als ausgelassene Prüfung
sichtbar, nicht als bestandener Beweis.

Standardmäßig wird Redux verwendet. Die Paritäts- und Wochentagsverträge werden mit dem
ebenfalls mitgelieferten Beweiser `Z3v4.5` geprüft; diese Auswahl steht in
`manifest.json` und im Katalog. Es werden keine zusätzlichen Axiome eingeführt.

Zusätzlich mit echtem C-Compiler kompilieren, ausführen und die C-Ausgaben
gegen dieselben Sollwerte prüfen:

```powershell
$env:PSEUDO2_TEST_NATIVE_C = '1'
node --test scripts/test/verifast-ports.test.mjs
```

Unter Linux lautet die entsprechende Präfixschreibweise
`PSEUDO2_TEST_NATIVE_C=1 node --test scripts/test/verifast-ports.test.mjs`.
GCC, Clang oder MSVC müssen installiert sein. Zusatzfälle prüfen unter anderem
Ringpuffer-Umläufe, leere Sortierbereiche, unabhängige Iteratoren, Objektidentität
und das Wiederherstellen von Schorr-Waite-Zeigern. Für den Baumaufbau werden alle
vollen binären Baumformen mit höchstens vier Blättern geprüft. Die Klammerprüfung
wird für alle Klammerfolgen bis Länge vier mit einem unabhängigen Zähler verglichen.
Erwartete Abbrüche müssen die passende Fehlermeldung liefern; ein Compilerfehler
oder eine Zeitüberschreitung zählt nicht als erfolgreicher Abbruchtest.

`node scripts/check-verifast-ports.mjs` liefert ausführliche Einzelberichte im
JSONL-Format. Nach Änderungen an `manifest.json` erzeugt
`node scripts/verifast-port-catalog.mjs` die beiden Übersichten neu. Die bisherigen
Katalogdateien in `docs/verifast-beispiele` werden dabei nicht überschrieben.
