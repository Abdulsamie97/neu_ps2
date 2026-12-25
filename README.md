# Pseudo2 Langium Workspace

Dieses Repository enthaelt die Langium-Portierung von Pseudo2 mit Parser,
Scoping, Validator, JavaScript-Generator, C-Generator, Graphviz-Generatoren,
CLI und Weboberflaeche. Der C-Generator erzeugt VeriFast-faehigen C-Code und
unterstuetzt einfache Pseudo2-Annotationen fuer VeriFast.

## VeriFast-Beispielsammlung

Die lokal vorhandenen Beispiele aus `verifast-26.01` sind im
[thematischen VeriFast-Katalog](docs/verifast-beispiele/README.md) dokumentiert.
Er trennt Tutorialaufgaben, Loesungen, Fallstudien und Regressionstests und
verlinkt auch die benoetigten Spezifikationen und Verifikationsskripte.
Eine zusaetzliche [thematische Lernsammlung](docs/verifast-beispiele/LERNKOPIEN.md)
enthaelt echte Dateikopien mit deutschen Lernkommentaren und Zeilenerklaerungen.
Sie wird mit `node scripts/prepare-verifast-learning-examples.mjs` erzeugt;
die unveraenderten Originale bleiben unter `verifast-26.01`.

Ausführbare, thematisch geordnete [Pseudo2-Portierungen](verifast-pseudo2/README.md)
haben einen eigenen Katalog mit Quellen, erwarteten Ausgaben und ausdrücklich
getrennten Beweisständen. Die vollständige Portierung ist noch in Arbeit.

## Pseudo2-Sprachversion

Version 0.16.0 ergänzt die [Zahlengrenzen](docs/zahlengrenzen.md) `MAX_Number`
und `Min_Number`. Nicht endliche Ergebnisse und zu große Zahlenliterale werden
in JavaScript und ausführbarem Runtime-C zu `undef`. Die Grenzen der bisherigen
C-Direkt- und VeriFast-Zahlenmodelle bleiben ausdrücklich sichtbar.

Version 0.15.0 ergänzt [ausführbare Assertions](docs/assert.md): `assert seven()==7`
wirft in JavaScript bei Fehlschlag eine Exception. Beide C-Generatoren erzeugen
eine VeriFast-Assertion. `@assert` bleibt eine reine Beweisannotation.

Version 0.14.0 ergänzt [kompakte Heapverträge](docs/verifast-kompakte-vertraege.md)
für C-Direkt: `=`, logische Namen wie `?head` und Allokationsbeschreibungen wie
`new_List`. Die Syntax bleibt auf Annotationen beschränkt. Es gibt geprüfte
Stack-Beispiele mit einem Stack-Objekt und mit einem globalen Kopfzeiger.

Version 0.13.0 ergänzt explizite native Struct-Verträge im C-Direkt-Generator.
Das [Stack-Beispiel mit leak](examples/verifast/valid_stack_leak.pseudo2) erhält
die Rechte an erreichbaren Knoten und gibt entfernte Knoten sowie den leeren
Stack nur im Beweis auf. Beide C-Direkt-Varianten werden mit VeriFast geprüft;
eine tatsächliche Speicherfreigabe wird dadurch nicht nachgewiesen.
[Vertragsmodus und Grenzen](docs/sprachmodell/README.md#native-struct-verträge).

Version 0.12.3 verhindert lange Blockaden beim Tippen unvollständiger
Funktionsaufrufe. Parser und Autovervollständigung berechnen nur die direkt
erwarteten Token für Fehlermeldungen; die adaptive Syntaxerkennung bleibt erhalten.

Version 0.12.2 ergänzt eine optionale Ausführungsausgabe unten im Editor-Vollbild.
Die Option **Ansicht > Ausgabe im Editor-Vollbild** ist zunächst ausgeschaltet,
wird lokal gespeichert und verändert das normale Ergebnisfenster nicht.
Seit Version 0.12.1 kommentiert zusätzlich `Strg+#` die ausgewählten Zeilen.

Version 0.12.0 verlangt für jedes Array mindestens ein Element. Das Array selbst
darf weder `undef` noch leer sein. Primitive Elemente dürfen weiterhin `undef`
sein, zum Beispiel bei `var A[4] = undef as num` oder `A[1] = undef`.
Neue Struct-Arrayfelder beginnen mit einem Element: primitive Arrays mit
`[undef]`, Struct-Arrays mit `[null]`. Verschachtelte Arrayfelder folgen derselben
Regel auf jeder Ebene. Dynamische Größen werden vor dem Anlegen geprüft.

Version 0.11.0 verwendet im Offline-Bundle einen vollständig lokal eingebetteten
CodeMirror-Editor. Hinzu kommen Code-Faltung, zwei gleichzeitig bearbeitbare
Editoransichten, Workspace-Suche mit Ersetzen sowie Suchoptionen für reguläre
Ausdrücke, ganze Wörter und Groß-/Kleinschreibung. AST-basierte Symbolaktionen
und gespeicherte Einstellungen stehen über die gemeinsame Menüleiste bereit.

Version 0.10.3 markiert Suchtreffer im Offline-Editor direkt im Code. Der aktuelle
Treffer wird hervorgehoben und bei Bedarf auch horizontal ins Sichtfeld gescrollt.

Version 0.10.2 übernimmt VS-Code-Tastenkürzel für die vorhandenen Webeditorfunktionen
und ergänzt Zeilenbefehle sowie Suchen/Ersetzen im Offline-Editor. Im hellen Modus
bleibt der Codebereich wie ursprünglich weiß, die übrigen Werkzeugbereiche dunkel.
Der vollständig dunkle Modus bleibt unverändert.

Version 0.10.1 ergänzt ein helles und dunkles Design für alle Webeditoren.
Der Wechsel erfolgt über das Design-Symbol in der Kopfzeile oder über
**Ansicht > Helles Design / Dunkles Design**. Die Auswahl wird lokal gespeichert.

Version 0.10.0 trennt fehlende Structreferenzen von undefinierten Werten:
Structreferenzen verwenden `null`, primitive Typen `undef`.
Beispiele sind `var e = null as Edge`, `var a = undef as num` und
`var A[4] = undef as num`. Neue primitive Structfelder sind zunächst `undef`;
Structreferenzfelder sind `null`. Eine Division durch null ergibt `undef`.
Arrayparameter wie `A[1..n]` verlangen mindestens ein Element. Seit Version
0.12.0 gilt diese Mindestlänge für alle Arrays.
[Sprachregeln, C-Grenzen und Stack-Beweis](docs/sprachmodell/README.md).

Version 0.9.0 verlangt bei jeder `var`-Deklaration sofort einen Initialwert:
`var a = 10`, `var A[4] = 0` oder `var A = [1, 2, 3, 4]`.
Der dadurch bestimmte Variablentyp und der Elementtyp eines Arrays bleiben fest.
`var a`, `var A[4]`, gemischte Arrayliterale und spätere Typwechsel sind nicht erlaubt.
`var A[0] = 0` ist seit Version 0.12.0 nicht zulässig. Für Structreferenzen ist
zum Beispiel `var E[6] = null as Edge` möglich.

Logische Negation bindet jetzt zwischen Gleichheit und UND:
`!x < 4` bedeutet `!(x < 4)`, und `!a == b && c` bedeutet `(!(a == b)) && c`.
`!` erwartet weiterhin einen booleschen Ausdruck. Wer nur den linken Operanden
negieren möchte, schreibt ausdrücklich `(!a) == b`.
Eine Negation auf der rechten Seite eines stärker bindenden Operators braucht
ebenfalls Klammern, zum Beispiel `a == (!b)` statt `a == !b`.
Die Reihenfolge von stark nach schwach lautet: Zugriffe/Updates, Potenz `^`,
unäres `-`, `* / % mod`, `+ -`, `< <= > >=`, `== !=`, `!`, `&&`, `||`, `?:`.

Seit Version 0.8.0 gilt für Potenzen mit dem Operator `^`:
`-2 ^ 2` bedeutet `-(2 ^ 2)` und ergibt -4; `2 ^ 3 ^ 2` bedeutet
`2 ^ (3 ^ 2)` und ergibt 512. Negative Exponenten wie `2 ^ -2` bleiben erlaubt.
Wer eine negative Basis oder eine linke Gruppierung braucht, schreibt ausdrücklich
`(-2) ^ 2` beziehungsweise `(2 ^ 3) ^ 2`. Bestehende Programme mit ungeklammerten
negativen Basen müssen bei Bedarf angepasst werden.

Version 0.7.3 prüft Arrayindizes auch zur Laufzeit auf sichere Ganzzahlen.
Bruchzahlen, NaN und unendliche Werte führen beim Lesen und Schreiben zu einer
Fehlermeldung. Bereichsfehler nennen den einsbasierten Index und die Arraylänge.

Version 0.7.2 korrigiert die Namensauflösung in verschachtelten Blöcken:
Eine zuvor deklarierte lokale Variable verdeckt dort weiterhin eine gleichnamige
globale Variable. Eine spätere lokale Deklaration wirkt nicht rückwärts.

Ab Version 0.6.0 unterstuetzt Pseudo2 den ternaeren Operator
`Bedingung ? WertBeiTrue : WertBeiFalse`, zum Beispiel
`var maximum = a > b ? a : b`. Die Bedingung muss `bool` sein, beide Zweige
muessen typvertraeglich sein. Nur der gewaehlte Zweig wird ausgewertet.
`?:` bindet schwaecher als `||` und ist rechtsassoziativ:
`a ? b : c ? d : e` bedeutet `a ? b : (c ? d : e)`.
Ein vollstaendiges Beispiel steht in `examples/ternary-operator.pseudo2`.

Die aktuelle Sprachversion wird ausschliesslich in
`packages/language/src/version.ts` festgelegt. Der Wert wird in der VS-Code-Statusleiste
bei aktiven Pseudo2-Dateien sowie in den Statusleisten des JavaScript-Runners,
der Web-Workbench und des Standalone-Webeditors angezeigt.

Die Sprachversion ist unabhaengig von den npm-Paket- und Erweiterungsversionen.
Bei inkompatiblen Syntax- oder Semantikaenderungen wird die Hauptversion,
bei kompatiblen Spracherweiterungen die Nebenversion und bei Korrekturen ohne
beabsichtigte Sprachaenderung die Patchversion erhoeht. Nach jeder Aenderung
muessen die Web-Bundles und die VS-Code-Erweiterung neu gebaut werden. Die
Versionsnummer wird aktuell nicht in `.pseudo2`-Quelldateien gespeichert.
Solange Pseudo2 die Hauptversion 0 verwendet, kennzeichnen auch neue
Nebenversionen inkompatible Semantikaenderungen.

## Mehrdatei-Projekte in den Webeditoren

Ab Pseudo2 0.5.0 besitzen die Startseite, die Workbench und das Offline-HTML-Bundle
denselben Datei-Explorer. Die Umsetzung ist bewusst unabhaengig vom jeweiligen
Editor: Monaco verwendet ein eigenes Modell je Datei; das Offline-Bundle benoetigt
weiterhin weder Monaco noch einen Server.

- **Explorer-Symbol links:** Dateibaum ein-/ausblenden. Der Workspace-Knoten
  und einzelne Ordner lassen sich unabhaengig davon auf- und zuklappen.
- **Neue Datei / Neuer Ordner:** Symbolaktionen oder Rechtsklick auf den
  Zielordner. Ein Name wie `math.pseudo2` wird direkt in diesem Ordner angelegt;
  die Endung `.pseudo2` wird bei Bedarf ergaenzt.
- **Dateien verschieben ab 0.5.7:** eine Datei im Explorer auf einen Ordner oder
  den Workspace-Hauptknoten ziehen. Alternativ im Datei-/Reiter-Kontextmenue
  **Verschieben...** waehlen und einen vorhandenen Zielordner auswaehlen. Inhalte,
  offene Reiter, Cursorpositionen und Haltepunkte werden dem neuen Pfad zugeordnet;
  vorhandene Dateien werden nie ueberschrieben. Ein laufender Debug-Lauf wird bei
  Pfadaenderungen beendet und kann anschliessend neu gestartet werden. Die Aktion
  betrifft den virtuellen Workspace, nicht die urspruenglichen lokalen Dateien.
- **Dateien umbenennen und loeschen ab 0.5.8:** im Datei-/Reiter-Kontextmenue
  **Umbenennen...** oder **Loeschen...** waehlen. F2 benennt die fokussierte Datei
  im Explorer oder Dateireiter um; Entf oeffnet im Explorer den Loeschdialog.
  Die Endung `.pseudo2` wird beim Umbenennen ergaenzt. Namenskollisionen werden
  abgelehnt. Loeschen erfordert eine Bestaetigung, ist nicht rueckgaengig und
  entfernt keine lokale Originaldatei. Nach dem Loeschen der letzten Datei bleibt
  ein leerer, speicherbarer Workspace; neue Dateien und Importe sind weiter moeglich.
- **Bereiche zuklappen und Editor-Vollbild ab 0.5.9:** Ergebnis und Variablen
  lassen sich ueber die Bereichsbuttons oder **Ansicht** ausblenden und wieder
  oeffnen. Im Offline-Editor bleiben schmale Rueckkehrleisten sichtbar; die
  Sichtbarkeit und Bereichsgroessen werden lokal gespeichert. Das Vollbildsymbol
  am Editor maximiert die Quelltextansicht, ohne Inhalte oder Layoutpraeferenzen
  zu aendern. Rueckkehr ueber dasselbe Symbol oder Escape. Verweigert der Browser
  echtes Vollbild, wird stattdessen innerhalb des Browserfensters maximiert.
- **Dateien oeffnen:** im Explorer-Menue mehrere `.pseudo2`-Dateien hinzufuegen.
- **Symbolaktionen ab 0.5.10:** die gemeinsamen oberen Programmaktionen nutzen
  Icons mit Tooltips und Screenreader-Beschriftungen. Dokument/Haken validiert,
  Code-Datei/Pfeil generiert, Zauberstab erzeugt Pretty Print, die Schrittfolge
  mit rotem Punkt zeichnet einen Trace auf. Ausfuehren und Debuggen sind gruen,
  Speichern verwendet die Diskette. Zusaetzliche C- und Editoraktionen behalten
  zur Unterscheidung ihre Textbeschriftungen. Menues und Tastenkombinationen bleiben unveraendert.
  Die Symbolbuttons sind wieder kompakte 32 x 30 Pixel mit 20-Pixel-Icons.
  Ab 0.5.12 oeffnen Programmaktionen einen zugeklappten Ergebnisbereich wieder,
  damit ihre Rueckmeldung unmittelbar sichtbar ist.
- **Ordner oeffnen:** einen lokalen Ordner samt Unterordnern als Workspace oeffnen.
  Nur `.pseudo2`-Dateien werden uebernommen; die bisherige Arbeitsumgebung wird
  erst nach Bestaetigung ersetzt. Leere importierte Ordner sind im Datei-Dialog
  des Browsers nicht erkennbar, selbst angelegte leere Ordner bleiben erhalten.
- **Workspace oeffnen / Workspace speichern im Explorer-Menue:** das Projekt als
  `project.pseudo2-workspace.json` importieren oder exportieren.
- **Aktiver Dateireiter:** entscheidet, welches Programm ausgefuehrt, debuggt
  oder generiert wird. Das Startsymbol im Explorer markiert diese Datei.
- **Reiter schliessen:** ueber das X, die mittlere Maustaste, das Reiter-Kontextmenue
  oder `Strg/Cmd+Alt+W`. Dateien und Entwuerfe bleiben im Workspace erhalten und
  koennen im Explorer erneut geoeffnet werden. Ohne offenen Reiter ist die
  Programmausfuehrung deaktiviert. Offene Reiter werden lokal wiederhergestellt.
- **Menueleiste ab 0.5.3:** Datei, Bearbeiten, Auswahl, Ansicht, Gehe zu,
  Ausfuehren und Hilfe. Eintraege verwenden dieselben Aktionen wie die Toolbar.
  Ein Terminal wird nicht vorgetaeuscht. Unter **Hilfe** stehen Versions-/Editorinfos
  und die gemeinsamen Datei-, Editor-, Debug- und Navigationskuerzel.
- **Kompakte Kopfzeile ab 0.5.4:** P2-Symbol und Menue teilen eine schmale Zeile;
  die Sprachversion bleibt rechts sichtbar und die Aktionsbuttons darunter.
  Der volle Editorname erscheint beim Zeigen auf das Symbol oder beim
  Fokussieren per Tastatur. Die ausfuehrliche Beschreibung steht unter Hilfe.
- **Korrekturen ab 0.5.6:** Verzoegertes Einfuegen/Ausschneiden wird nach einem
  Datei- oder Textwechsel abgebrochen. Workspace-JSON darf groesser als 2 MB sein;
  die Grenzen von 2 MB je Quelldatei und 10 MB Quelltext insgesamt bleiben bestehen.
- **Weitere Dateikuerzel:** `Strg/Cmd+Alt+N` neue Datei,
  `Strg/Cmd+Alt+O` Dateien oeffnen, `Strg/Cmd+S` aktive Datei speichern,
  `Strg/Cmd+Umschalt+S` aktive Datei unter neuem Namen speichern,
  `Strg/Cmd+K S` gesamten Workspace exportieren.
- **Pseudo2 speichern / Speichern in der Hauptleiste:** nur die aktive Quelldatei
  herunterladen, nicht das gesamte Projekt.

**Ab 0.6.6 ist jede Datei ein eigenstaendiges Programm.** Variablen, Funktionen
und Structs anderer Dateien sind weder sichtbar noch automatisch eingebunden,
auch nicht im selben Ordner oder Workspace. Gleiche Namen in verschiedenen
Dateien sind erlaubt. Es gibt keine impliziten Bibliotheken.
Fehler anderer Dateien blockieren das aktive Programm nicht.
Das bisherige JSON-Feld `entryFile` bleibt fuer vorhandene Workspace-Dateien als
Metadatum erhalten, bestimmt aber weder Namensraum noch Ausfuehrung.
Beim manuellen Dateireiterwechsel werden alte Ergebnisse und Variablenwerte
verworfen. Debug-/Trace-Spruenge behalten den laufenden Programmkontext bei.
Runtime-C behaelt innerhalb der aktiven Datei seine bisherige Initialisierungsregel
bei: globale Deklarationen werden vor sonstigen Top-Level-Anweisungen initialisiert.
Jede Datei muss fuer sich syntaktisch vollstaendig sein. Bloecke, Kommentare oder
Ausdruecke duerfen nicht ueber Dateigrenzen reichen.

Beispiel zum direkten Import ueber **Workspace oeffnen** im Dreipunkt-Menue:
`examples/multi-file.pseudo2-workspace.json`. Es enthaelt `lib/edge.pseudo2`,
`lib/math.pseudo2` und `main.pseudo2`; die JavaScript-Ausgabe lautet `49`.

**Ab 0.7.0 koennen Dateien explizit importiert werden:**

```pseudo2
import "lib/math.pseudo2"
var answer = double(21)
print answer
```

In `lib/math.pseudo2` steht zum Beispiel:

```pseudo2
func double(value)
    return value * 2
```

`import` ist nur auf Programmebene erlaubt. Pfade sind relativ zur importierenden
Datei, verwenden `/` und die Endung `.pseudo2`; `../` ist innerhalb des Workspace
moeglich. Absolute Pfade und URLs werden abgelehnt. Im Webeditor muessen die
Dateien zuvor im Workspace vorhanden sein; es werden keine Dateien aus dem Netz geladen.
CLI und VS-Code-Extension lesen relative Imports aus dem lokalen Dateisystem;
VS Code beruecksichtigt auch noch nicht gespeicherte Editorinhalte.

Importiert werden Funktionen, Structs und globale Variablendeklarationen samt
Initialisierung. Andere Top-Level-Anweisungen einer importierten Datei, etwa
Demo-Ausgaben, Aufrufe, Schleifen oder nachtraegliche Zuweisungen, laufen nicht mit.
Bibliotheken muessen deshalb ihre benoetigte Initialisierung direkt in der
Variablendeklaration oder in einer explizit aufgerufenen Funktion vornehmen.
Transitive Imports werden einmal geladen, in Abhaengigkeitsreihenfolge vor dem
Hauptprogramm. Importzyklen, fehlende Dateien und Namenskonflikte sind Fehler.
Eine Bibliothek sieht ihre eigenen Imports, aber keine Namen ihres Aufrufers
oder anderer, nur vom Hauptprogramm importierter Bibliotheken.

Vollstaendiges Beispiel: `examples/imports.pseudo2-workspace.json` (Ausgabe `42`).
Ohne `import` bleibt das bisherige Verhalten unveraendert.
Validierung, Autovervollstaendigung, Generatoren, VeriFast und Graphviz verwenden
das aktive Programm mit seinen expliziten Imports. Die Variablenansicht zeigt diesen Programmkontext.
Diagnosen, Variablenorte und Debug-Spruenge werden auf die
urspruengliche Datei mit lokaler Zeilennummer abgebildet. Haltepunkte werden je
Datei verwaltet; ein manueller Reiterwechsel beendet den bisherigen Debug-Lauf.

Der Browser liest importierte Dateien nur als Kopien. Aenderungen ueberschreiben
keine lokalen Dateien automatisch. Workspace-Entwuerfe werden nach Moeglichkeit
im lokalen Browser-Speicher wiederhergestellt; der JSON-Export ist die portable
Sicherung. Grenzen: 200 Quelldateien, 2 MB je Datei und 10 MB insgesamt.
Ab Version 0.5.1 werden Explorer, Editor, Ergebnis und Variablen durch verschiebbare
Trenner aufgeteilt. Auf schmalen Bildschirmen sind die Bereiche untereinander
angeordnet und in der Hoehe anpassbar. In Root und Workbench sind zusaetzlich die
einzelnen JS-/C-Ausgabeabschnitte in der Hoehe veraenderbar. Pfeiltasten bewegen
den fokussierten Trenner, Umschalt beschleunigt, Doppelklick setzt die Groesse
zurueck. Die Browser speichern Groessen und Explorer-Sichtbarkeit lokal.
Die CLI, VPL und VS-Code-Ausfuehrung behalten ihren bisherigen Einzeldatei-Aufruf;
der VS-Code-Explorer selbst ist bereits Bestandteil von VS Code. Diese Erweiterung
fuehrt kein allgemeines Modul-/Importsystem fuer diese Ausfuehrungswege ein.

Build und Tests:

```powershell
npm run build:web
npx vitest run packages/language/test/workspace/Workspace.test.ts
# Optional, mit lokal installiertem Playwright/Chrome:
node packages/web/test/workspace-browser-smoke.mjs
```

Der Browser-Test kann ueber `PSEUDO2_PLAYWRIGHT_MODULE` auf ein vorhandenes
Playwright-Modul und ueber `PSEUDO2_CHROME` auf eine Chrome-Installation zeigen.

## Typisierte Nullwerte

Ab Pseudo2 0.4.0 kann ein Nullwert den Typ einer Struct-Referenz erhalten:

```pseudo2
struct Edge
    num v
    Edge next

var E[6] = null as Edge
var first = null as Edge

print E[1] == null    // true: alle sechs Elemente enthalten null
E[2] = new Edge
E[2].v = 7
first = E[2]
print first.v        // 7
E[2] = null          // Weiterhin erlaubt, der Elementtyp bleibt Edge.
```

`null as Edge` erzeugt kein Objekt. `as Edge` liefert nur die statische
Typinformation: `E` ist ein Array von Edge-Referenzen, `first` eine einzelne
Edge-Referenz. Zuweisungen anderer Struct-Typen oder von Zahlen werden abgelehnt.
Attribute und Methoden lassen sich anhand dieses Typs aufloesen; ein Zugriff
auf einen noch nullwertigen Empfaenger ist weiterhin ein Laufzeitfehler.

Die Syntax ist auf `null as Structname` beschraenkt; allgemeine Typumwandlungen
und skalare Typen wie `null as num` werden nicht unterstuetzt. Auch in
Arrayliteralen und Rueckgaben ist der typisierte Nullwert moeglich.
`var E[6] = null` und `var first = null` bleiben mangels konkretem Struct-Typ
ungueltig. JavaScript erzeugt den Wert `null`, Runtime-C `ps2_null()` und
Direct-C einen passend typisierten Pointer mit Wert `NULL`. Pretty Print
erhaelt die Typangabe. Das vollstaendige Beispiel steht in
`examples/typed-null-edges.pseudo2`.

## Neue Struct-Objekte

Primitive Felder eines neuen Struct-Objekts enthalten zunächst `undef`,
Structreferenzfelder `null`. Arrayfelder beginnen mit einem Element, das je
nach Elementtyp `undef`, `null` oder ein weiteres nichtleeres Array enthält.
Das neue Objekt selbst ist nicht null:

```pseudo2
struct Link
    num key
    Link next

var L = new Link
print L.key           // undef
print L.next == null  // true
print L == null       // false
L.key = 5
```

Die Variablenansicht zeigt anfangs `{key: undef, next: null}`.
JavaScript und die beiden C-Generatoren verwenden denselben Standardwert.
VeriFast-Nachbedingungen fuer frische Felder lauten entsprechend etwa
`@ensures result.key == null`. Fuer die bisherige Undefined-Semantik
geschriebene Verträge muessen angepasst werden.

## Veraendernde Operatoren

Pseudo2 unterstuetzt Kurzzuweisungen an Variablen, Arrayelemente und
Struct-Attribute: `x += 3`, `x -= 3`, `x *= 3` und `x /= 3`. Bei `+=` ist auch
eine Stringverkettung wie `text += 2` moeglich. Das Zuweisungsziel und sein
Arrayindex werden jeweils nur einmal ausgewertet.

Fuer numerische Variablen gibt es Praefix- und Postfix-Updates:

```pseudo2
var cnt = 1
var A = [0, 0]
A[cnt++] = 7  // verwendet Index 1; cnt wird danach 2
print ++cnt  // erhoeht auf 3 und gibt 3 aus
print cnt--  // gibt 3 aus; danach ist cnt 2
print --cnt  // verringert auf 1 und gibt 1 aus
```

`++` und `--` sind nicht fuer Arrayelemente, Struct-Attribute,
Schleifeniteratoren oder VeriFast-Annotationen zugelassen. Die Operatoren
funktionieren in JavaScript sowie im Runtime-basierten und direkten C-Generator.
Mehrfachzugriffe auf dieselbe geaenderte Variable innerhalb eines Ausdrucks,
etwa `cnt++ + cnt`, werden abgelehnt, weil C dort keine einheitliche
Auswertungsreihenfolge garantiert. Auf getrennten Zeilen ist dies erlaubt.
Auf der nur bedingt ausgefuehrten rechten Seite von `&&` und `||` sind
Updates ebenfalls nicht erlaubt. Ebenso muss ein davor stehender Funktions-,
Methoden- oder `new`-Aufruf im selben Ausdruck auf eine eigene Zeile, damit
JavaScript und C dieselbe Auswertungsreihenfolge behalten.
Die neuen C-Helfer besitzen VeriFast-Vertraege. Ein durchgaengig verifizierbares
Beispiel steht in `examples/verifast/valid_update_operators.pseudo2`.

Vergleichsketten wie `3 > 2 > 1` und `a == b == c` sind Syntaxfehler.
Einzelne Vergleiche lassen sich mit `&&` verknuepfen, etwa
`(3 > 2) && (2 > 1)`.

## Voraussetzungen

- Node.js 22 ab 22.12, Node.js 24 oder Node.js ab 26 fuer Build und Tests
- npm 10.2.3 oder neuer
- VeriFast im Repo unter `verifast-26.01`
- Fuer die C-Ausfuehrung: GCC, Clang oder Visual Studio C++ Build Tools

Der standardmaessig verwendete VeriFast-Pfad ist repo-lokal:

```powershell
.\verifast-26.01\bin\verifast.exe
```

Wenn ausnahmsweise ein anderer VeriFast verwendet werden soll, kann der Pfad
bei der CLI explizit ueber `--vf` ueberschrieben werden. Die Weboberflaeche
verwendet bewusst den repo-lokalen VeriFast.

Der C-Runner erkennt `gcc`, `clang`, `cc` und `cl` automatisch. Unter Windows
wird eine Visual-Studio-Installation auch dann gefunden, wenn `cl.exe` nicht im
normalen `PATH` steht. Ein abweichender Compiler kann mit
`PSEUDO2_C_COMPILER` oder der CLI-Option `--cc` gewaehlt werden.

## Projektstruktur

- `packages/language`: Grammatik, AST, Scoping, Validator, Typing und alle Generator-Kernfunktionen.
- `packages/cli`: Kommandozeilenwerkzeug fuer JS-, Pretty-Pseudo2-, Graphviz-, C-Generierung und VeriFast.
- `packages/web`: Monaco/Langium-Weboberflaeche mit JS- und C-Ausfuehrung, VeriFast und gerenderten Graphviz-Graphen.
- `packages/standalone-web`: Leichter Pseudo2-JavaScript-Runner, der als einzelne HTML-Datei gebaut wird.
- `packages/vpl`: Gebuendelter Node-Runner fuer Ausfuehrung und automatische Bewertung in Moodle VPL.
- `packages/extension`: VS-Code-Erweiterung.
- `examples`: Pseudo2-Beispielprogramme.
- `out`: uebliches Zielverzeichnis fuer generierte Ausgaben.

Wichtige Generator-Dateien:

- `packages/language/src/generators/javascript`: JavaScript-Generator und gemeinsamer Namenskontext.
- `packages/language/src/generators/c`: Runtime-basierter und direkter C-/VeriFast-Generator.
- `packages/language/src/generators/c/runtime`: abstrakte C-Vertraege und ausfuehrbare Runtime-Implementierung.
- `packages/language/src/generators/c/direct-runtime`: kleine Runtime-Bausteine des direkten C-Generators.
- `packages/language/src/generators/pretty`: Pretty-Printer fuer Pseudo2 mit geschweiften Klammern.
- `packages/language/src/generators/graphviz`: AST-, Dependency- und CFG-Graphviz-Generatoren.
- `packages/language/src/generators/generator-artifacts.ts`: gemeinsamer Einstieg fuer JS-, Pretty-Pseudo2- und Graphviz-Artefakte.

Weitere Quellcodegliederung:

- `packages/language/src/pseudo2.langium`: Pseudo2-Kernsyntax und Einbettungspunkte fuer Verifikationsregeln.
- `packages/language/src/pseudo2-verifast.langium`: VeriFast-Vertraege, Schleifenannotationen, Verifikationsanweisungen und Spezifikationsausdruecke. `&*&` ist nur in Annotationen erlaubt; normale Pseudo2-Ausdruecke verwenden `&&`. Beide Grammatikdateien importieren einander, weil sie die unteren Ausdrucksstufen gemeinsam verwenden.
- `packages/language/src/runtime`: JavaScript-Runtime fuer Skalare, Arrays und Structs.
- `packages/language/src/scoping`: Pseudo2-Namensaufloesung und Sichtbarkeitsregeln.
- `packages/language/src/typing`: Typmodell und Typberechnung.
- `packages/language/src/generated`: von Langium erzeugter Code; nicht manuell bearbeiten.
- `packages/cli/src/main.ts`: stabiler Einstiegspunkt der Kommandozeilenanwendung.
- `packages/cli/src/generation`: dateibasierte JS-, Pretty-Pseudo2- und C-Generatoradapter.
- `packages/cli/src/execution`: C-Compiler-/Programmausfuehrung und VeriFast-Anbindung.
- `packages/cli/src/common`: gemeinsam genutzte CLI-Hilfsfunktionen.
- `packages/web/src/main.ts`, `index.ts` und `node.ts`: Browser-, Bibliotheks- und Node-Einstiege.
- `packages/web/src/verification`: Aufbereitung und Darstellung des Pseudo2-Verifikationsbaums.
- `packages/web/src/worker`: Language Server im Web Worker.
- `packages/web/src/common`: zwischen Browser- und Node-Seite getrennte Web-Hilfsfunktionen.
- `packages/standalone-web/src`: Einstieg, Vorlage und Styles des eigenstaendigen Ein-Datei-JS-Runners.
- `packages/vpl/src`: Serverseitige Validierung, isolierte JS-Ausfuehrung und gewichtete VPL-Bewertung.
- `packages/extension/src/extension` und `packages/extension/src/language`: VS-Code- und Language-Server-Einstiege.

## Installation

Im Repository-Root ausfuehren:

```powershell
npm install
```

Falls `node_modules` bereits vorhanden ist, kann dieser Schritt uebersprungen
werden. Nach Aenderungen an `package-lock.json` oder Dependencies sollte er
erneut ausgefuehrt werden.

## Build und Tests

Langium-Dateien aus der Grammatik neu generieren:

```powershell
npm run langium:generate
```

TypeScript fuer alle Workspace-Pakete kompilieren:

```powershell
npm run compile
```

Kompletter Build:

```powershell
npm run build
```

Alle Tests ausfuehren:

```powershell
npm test
```

Nur Language-Tests:

```powershell
npm run --workspace packages/language test
```

Nur CLI-Tests:

```powershell
npm run --workspace packages/cli test
```

Nur Moodle-VPL-Runner bauen und testen:

```powershell
npm run build:vpl
npm run test --workspace pseudo2-vpl
```

Web-Paket separat bauen:

```powershell
npm run build --workspace packages/web
```

## Ausgabe mit `print`

`print` schreibt standardmaessig nach jedem Wert einen Zeilenumbruch. Mit dem
optionalen, direkt an die Anweisung angehaengten `end` kann dieses Abschlusszeichen
gewaehlt werden:

```pseudo2
print "erste Zeile"
print 1 end=" "
print 2 end=" "
print 3
print "ohne Zeilenumbruch" end=""
print "\nnaechste Zeile" end=""
```

`end=""` erzeugt keinen Abschluss, `end=" "` bleibt auf derselben Zeile und trennt
mit einem Leerzeichen, und Escape-Sequenzen wie `end="\n"` beziehungsweise
`end="\n\n"` erzeugen einen oder mehrere Zeilenumbrueche. Der Wert vor `end` kann
wie bisher ein Skalar, Array oder Struct sein. JavaScript, Runtime-C, Direct-C,
Pretty-Pseudo2, die Weboberflaeche, der Standalone-Runner und der VPL-Runner
verwenden dieselbe Semantik. `end` ist ein kontextuelles Schluesselwort und darf
ausserhalb dieser Option weiterhin als Variablen- oder Parametername vorkommen.

## CLI verwenden

Die CLI wird direkt ueber das lokale Bin-Skript gestartet:

```powershell
node .\packages\cli\bin\cli.js <command>
```

Vor der CLI-Nutzung sollte mindestens einmal gebaut worden sein:

```powershell
npm run build
```

### JavaScript und Graphviz erzeugen

Standardmaessig erzeugt `generate` JavaScript plus Graphviz-Artefakte:

```powershell
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out
```

Typische Ausgaben:

- `out\test1.js`
- `out\graphvizAST.dot`
- `out\graphvizDep.dot`
- `out\graphvizCfg_<funktionsname>.dot`

Nuetzliche Optionen:

```powershell
# Nur JavaScript erzeugen
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out --only-js

# JavaScript ohne Graphviz erzeugen
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out --no-graphviz

# Kein JavaScript, nur Graphviz-Artefakte
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out --no-js

# Nur bestimmte Graphviz-Artefakte erzeugen
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out --no-js --ast
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out --no-js --dep
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out --no-js --cfg

# Zusaetzlich eine geklammerte Pretty-Pseudo2-Version erzeugen
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out --pretty
```

Die Graphviz-Dateien sind `.dot`-Dateien. Sie koennen mit Graphviz weiter in
PDF, SVG oder PNG umgewandelt werden, z. B.:

```powershell
dot -Tsvg .\out\graphvizAST.dot -o .\out\graphvizAST.svg
```

### Pretty-Pseudo2 erzeugen

Der Pretty-Pseudo2-Generator erzeugt eine zweite Pseudo2-Version mit
geschweiften Klammern statt Einrueckungsbloecken. Das ist hilfreich, wenn der
AST in eine kanonische, explizit geklammerte Schreibweise zurueckgeschrieben
werden soll.

Nur diese Pretty-Ausgabe erzeugen:

```powershell
node .\packages\cli\bin\cli.js generate-pretty .\examples\test1.pseudo2 -d .\out
```

Ergebnis:

```powershell
.\out\test1.braced.pseudo2
```

Die Ausgabe bleibt Pseudo2-Code und kann wieder vom Parser gelesen werden.
Kommentare werden dabei nicht erhalten, weil sie nicht Teil des AST sind.

### C-Code erzeugen

Der C-Generator wird separat aufgerufen:

```powershell
node .\packages\cli\bin\cli.js generate-c .\examples\test1.pseudo2 -d .\out
```

Ohne weitere Option wird der Vertragsmodus fuer VeriFast erzeugt. Fuer eine
kompilierbare Runtime-Implementierung wird `--runtime implementation` benutzt:

```powershell
node .\packages\cli\bin\cli.js generate-c .\examples\test1.pseudo2 -d .\out\runnable --runtime implementation
```

Fuer gut lesbares, natives C ohne Pseudo2-Runtime gibt es einen zweiten Modus:

```powershell
node .\packages\cli\bin\cli.js generate-c .\examples\direct-c-demo.pseudo2 -d .\out --direct
node .\packages\cli\bin\cli.js run-c .\examples\direct-c-demo.pseudo2 --direct
node .\packages\cli\bin\cli.js verifast .\out\directcdemo.direct.c
```

`--direct` schreibt `<name>.direct.c` und `<name>.direct.c.map.json`. Die Source Map
ordnet VeriFast-Diagnosen und den Verifikationsbaum wieder den Pseudo2-Zeilen zu.
Die CLI erkennt die Endung `.direct.c` und ueberspringt automatisch die beiden
Pseudo2-Runtime-Kerne, weil der native Code sie nicht verwendet. Native C-Typen (`int`,
`double`, `bool`,
`const char *`, `struct` und C-Arrays/Pointer) machen den Code naeher am
Pseudo2-Quelltext. Funktionen und Methoden werden als freie Funktionen mit
explizitem Empfaenger erzeugt. Pseudo2-Arrayindizes werden durch den verifizierten
Helfer `ps2_checked_index` einsbasiert geprueft und danach in C-Indizes umgerechnet.
Lokale dynamische Arrays verwenden `calloc`; konstante Fuellwerte erhalten eine
Slice-Invariante. Eindeutig besessene lokale Arrays und Structs werden freigegeben.

Auch dieser Modus uebersetzt `@requires`, `@ensures`, `@terminates`, `@invariant`,
`@decreases`, `@assert`, `@assume`, `@open`, `@close` und `@leak`. Anders als der
Runtime-Generator beziehen sich die Formeln direkt auf native C-Werte. Daher kann
beispielsweise `@ensures result == 5` unveraendert als nativer Vertrag erscheinen.
Fuer Arrayparameter erzeugt der Generator automatisch Slice-/Laengenvertraege;
fuer Stringparameter Inhaltspraedikate und fuer Structparameter beziehungsweise
Methodenempfaenger Feld- und `malloc_block`-Besitz. Explizite Feld- und Arrayformeln
werden mit den zugehoerigen Ghostwerten verbunden.

Rein ganzzahlige Direct-C-Programme verwenden C-`int`, damit VeriFast echte
arithmetische Ueberlaeufe pruefen kann. Der ausfuehrbare Modus verwendet fuer
Programme mit Division oder Potenz `double`; beispielsweise liefert `3 / 2` dort
`1.5`. Die Direct-C-Vertragsvariante weist solche Programme mit Pseudo2-Zeile ab,
weil VeriFast native Gleitkommaausdruecke nicht wie mathematische reelle Zahlen in
Vertraegen behandelt. `Run C` bleibt davon unabhaengig und erzeugt nur die
kompilierbare Implementierungsvariante.

Unterstuetzt und real mit VeriFast getestet sind skalare Vertraege, Schleifen,
Arrayparameter und lokale Arrays, Arrayupdates, Structs und Methoden sowie
Stringliterale, Inhaltsvergleich, Stringparameter, Stringrueckgaben und
Stringverkettung. Arrayrueckgaben, Arrayfelder in Structs, verschachtelte Arrays,
Structs als Arrayelemente, Aliasparameter und das Ersetzen besessener Child-Objekte
werden ueber typisierte native Deskriptoren und praezise Ownership-Vertraege
abgebildet. `print` akzeptiert neben Skalaren auch Arrays, verschachtelte Arrays und
Struct-Referenzen. Die Arrayausgabe folgt der JavaScript-Stringkonvertierung mit
Kommatrennung; eine vorhandene Struct-Referenz erscheint als `[object Object]`,
`null` und noch nicht initialisierte Felder bleiben unterscheidbar.

Die vollstaendige dynamische JavaScript-Semantik ist ohne Tagged Values trotzdem
nicht in statisch typisiertes natives C uebertragbar. Laufzeitliche Typwechsel sowie
VeriFast-Vertraege fuer funktionsuebergreifende globale Heapwerte werden im
Direct-C-Modus deshalb weiterhin mit einer Pseudo2-Zeile abgewiesen; dafuer bleibt
der Runtime-C-Generator vorgesehen. Nicht-ganzzahlige Direct-C-Programme sind
ausfuehrbar, fuer formale Vertrage mit Division oder Potenzen ist jedoch ein eigenes
Gleitkomma-/Rationalmodell erforderlich.

Ergebnis:

```powershell
.\out\test1.c
.\out\test1.c.map.json
```

Der erzeugte C-Code enthaelt:

- Pseudo2-Runtime-Signaturen bzw. Runtime-Code je nach Generatoroption.
- VeriFast-Kommentare fuer Runtime-Funktionen.
- eindeutige generierte Namen fuer Pseudo2-Deklarationen.
- freie Funktionen fuer Methoden mit explizitem `mythis`-Parameter.
- 1-basige Pseudo2-Arrayzugriffe ueber Runtime-Helfer.
- automatische VeriFast-Modulvertraege fuer Top-Level-Variablen.
- triviale VeriFast-Loop-Invarianten fuer generierte C-Schleifen.

Die zusaetzliche Datei `.c.map.json` enthaelt das Mapping von generierten
C-Zeilen zur urspruenglichen Pseudo2-Zeile. Sie wird von `verifast` automatisch
gelesen, wenn sie neben der `.c`-Datei liegt.

### C-Code kompilieren und ausfuehren

`run-c` kann Pseudo2 direkt in Implementierungs-C uebersetzen, kompilieren und
ausfuehren:

```powershell
node .\packages\cli\bin\cli.js run-c .\examples\serverExamples\arithmetic\fibonacci.pseudo2
```

Alternativ kann eine mit `--runtime implementation` erzeugte C-Datei gestartet
werden:

```powershell
node .\packages\cli\bin\cli.js run-c .\out\runnable\test1.c
```

Compiler und Timeout koennen explizit gesetzt werden:

```powershell
node .\packages\cli\bin\cli.js run-c .\examples\test1.pseudo2 --cc clang --timeout 15000
$env:PSEUDO2_C_COMPILER = "C:\Pfad\zu\gcc.exe"
```

Die JSON-Ausgabe unterscheidet die Phasen `compiler`, `compile` und `run`.
Programm- und Compiler-Ausgaben enthalten keine internen temporaeren Pfade.

### VeriFast ueber CLI ausfuehren

VeriFast kann ueber die CLI auf eine generierte `.c`-Datei angewendet werden.
Der Standardmodus ist Compile-only mit `-c`.

```powershell
node .\packages\cli\bin\cli.js verifast .\out\test1.c
```

Dieser eine Aufruf verifiziert zuerst die beiden konkreten Runtime-Kernel im
Repo und danach das generierte Programm gegen die Runtime-Vertraege. Ein
Runtime-Fehler bricht das Buendel ab.

Die CLI verwendet dabei automatisch `.\verifast-26.01\bin\verifast.exe`.
Alternativ kann ein anderer Pfad explizit angegeben werden:

```powershell
node .\packages\cli\bin\cli.js verifast .\out\test1.c --vf "C:\Pfad\zu\verifast.exe"
```

Ein VeriFast-Prozess wird standardmaessig nach 60 Sekunden beendet. Das Limit
kann fuer aufwendigere Beweise angepasst werden:

```powershell
node .\packages\cli\bin\cli.js verifast .\out\test1.c --timeout 120000
```

Redux bleibt der Standard-Prover fuer Programme und die konkreten Runtimes.
Bei annotierten Schleifen, die Struct-Felder veraendern, schreibt der
C-Generator automatisch eine VeriFast-Option fuer `Z3v4.5` in die C-Datei.
Der gemeinsame Runner liest diese Option. Diese gezielte Auswahl verhindert
nicht terminierende Redux-Beweissuchen, ohne die Runtime-Pruefung auf den dort
ungeeigneten Z3-Prover umzustellen.

Die Ausgabe ist JSON, z. B.:

```json
{
  "ok": true,
  "exitCode": 0,
  "stdout": "0 errors found ...",
  "stderr": "",
  "errors": [],
  "runtimeChecks": [
    { "component": "pseudo2_heap_runtime.c", "ok": true, "exitCode": 0 },
    { "component": "pseudo2_scalar_runtime.c", "ok": true, "exitCode": 0 }
  ]
}
```

Bei Fehlern versucht die CLI, VeriFast-Diagnosen auf Pseudo2-Zeilen
zurueckzufuehren. Beispielstruktur:

```json
{
  "ok": false,
  "errors": [
    {
      "file": "out\\invalid_assert_false.c",
      "line": 98,
      "kind": "error",
      "message": "Assertion might not hold.",
      "sourceFile": "examples\\verifast\\invalid_assert_false.pseudo2",
      "sourceLine": 4
    }
  ]
}
```

`line` bleibt die VeriFast-Zeile in der generierten C-Datei.
`sourceLine` ist die relevante Zeile im Pseudo2-Editor bzw. in der
Pseudo2-Quelldatei.

Weitere Optionen:

```powershell
# Zusaetzliche VeriFast-Argumente
node .\packages\cli\bin\cli.js verifast .\out\test1.c --extra <arg1> <arg2>

# Link-Checking aktivieren
node .\packages\cli\bin\cli.js verifast .\out\test1.c --link

# Nur das angegebene C-Programm pruefen
node .\packages\cli\bin\cli.js verifast .\out\test1.c --no-runtime

# Prozesslimit auf zwei Minuten setzen
node .\packages\cli\bin\cli.js verifast .\out\test1.c --timeout 120000
```

`--link` sollte nur verwendet werden, wenn konkrete Runtime-Manifeste oder
Implementierungen fuer die externen Pseudo2-Runtime-Funktionen bereitstehen.
Fuer den aktuell generierten C-Code ist der Standardmodus ohne `--link`
normalerweise der richtige Modus.

### Vollstaendiger CLI-Workflow

```powershell
npm run build
node .\packages\cli\bin\cli.js generate-c .\examples\verifast_annotations.pseudo2 -d .\out
node .\packages\cli\bin\cli.js verifast .\out\verifast_annotations.c
node .\packages\cli\bin\cli.js run-c .\examples\serverExamples\arithmetic\fibonacci.pseudo2
```

## Pseudo2-Annotationen fuer VeriFast

Annotationen werden direkt in Pseudo2 geschrieben. Der C-Generator uebersetzt
sie in VeriFast-Kommentare. Sowohl die kompakte Pseudo2-Schreibweise `@...`
als auch die kommentarartige Form `//@ ...` werden akzeptiert. Pseudo2-
Annotationen besitzen kein abschliessendes Semikolon. Das Semikolon wird erst
vom C-Generator in den erzeugten VeriFast-Kommentaren ergaenzt.

Beispiel:

```pseudo2
@requires true
@ensures result != null
@terminates
func verified()
  @assume true
  @assert true
  return 5

@invariant true
@decreases "0"
while false
  @assert true

print verified()
```

Dasselbe kann mit VeriFast-aehnlicher Syntax geschrieben werden:

```pseudo2
//@ requires 0 < a &*& 0 <= b &*& a*b <= INT_MAX
//@ ensures result == a*b
func multByAdd(a, b)
  var xa = a
  var res = 0
  //@ invariant true
  while xa > 0
    res = res + b
    xa = xa - 1
  return res
```

`&*&`, `INT_MAX` und `INT_MIN` sind Teil der Pseudo2-Annotationssyntax.
Natuerliche Integerausdruecke werden automatisch auf das abstrakte Wertmodell
projiziert. Daher ist `result == a*b` ausreichend; interne
`ps2_model_*`-Projektionen gehoeren nicht in die Pseudo2-Annotation.

Enthaelt ein Integervertrag `INT_MAX` oder `INT_MIN`, erzeugt der C-Generator
zusaetzliche native C-Arithmetikchecks. In der Weboberflaeche werden diese
Pruefstellen im Verifikations-C auch ohne solche Vertragsgrenzen erzeugt. In der
CLI aktiviert `generate-c <datei.pseudo2> --check-overflow` dieses Verhalten.
Die Pruefstellen betreffen derzeit numerische Zuweisungen und den C-Integerwert
der Operanden, nicht alle Pseudo2-Zahlenoperationen. VeriFast kann dadurch
`Potential arithmetic overflow` direkt an der verursachenden Pseudo2-Zuweisung
melden. Ohne eine ausreichende fachliche Schleifeninvariante scheitert der
anschliessende Beweis weiterhin korrekt an `result == a*b`.

In der Weboberflaeche ist **Check arithmetic overflow** standardmaessig aktiv.
Die Option kann fuer einen zweiten Beweislauf ausgeschaltet werden; dann zeigt
das obige Beispiel statt des Ueberlaufs den Fehler an der `@ensures`-Zeile.
In der CLI entspricht dies `verifast <datei.c> --no-overflow-check`. Fuer das
Beispiel ohne `INT_MAX` im Vertrag muss die C-Datei vorher mit
`generate-c <datei.pseudo2> --check-overflow` erzeugt werden; der VeriFast-Schalter
allein kann keine fehlenden Pruefstellen nachtraeglich einfuegen.
Graue Endknoten im Pseudo2-Verifikationsbaum bezeichnen nach einem Fehler noch
nicht abgeschlossene Alternativpfade und sind kein erfolgreicher Beweis.
Das Beispiel `examples/verifast/valid_bounded_multiply.pseudo2` zeigt einen
erfolgreichen Beweis mit eingeschalteter Overflow-Pruefung. Fuer die allgemeine
Schleife `multByAdd` reicht `invariant true` nicht aus; auch die mathematische
Produktinvariante braucht im aktuellen Modell noch Unterstuetzung fuer
nichtlineare Multiplikation.

Generierter C-Ausschnitt:

```c
Ps2Value* func_verified_0(void)
//@ requires true;
//@ ensures (result != 0);
//@ terminates;
{
  //@ assume(true);
  //@ assert true;
  return ps2_copy_value(ps2_int(5));
}
```

Unterstuetzte Pseudo2-Annotationen:

- `@requires <Expression>` vor einer Funktion.
- `@ensures <Expression>` vor einer Funktion.
- `@terminates` vor einer Funktion. Der C-Generator erzeugt daraus `//@ terminates;`.
- `result` innerhalb von VeriFast-Annotationen, z. B. `@ensures result != null`.
- `@assert <Expression>` im Funktionsrumpf.
- `@assume <Expression>` im Funktionsrumpf.
- `@open <Expression>`, `@close <Expression>` und `@leak <Expression>` im Funktionsrumpf. Fuer komplexe Praedikate ist meistens ein roher String sinnvoll, z. B. `@open "P()"`.
- `@invariant <Expression>` direkt vor `while`, `for` oder `do`.
- `@decreases <Expression>` direkt vor `while`, `for` oder `do`.
- direkte Werte und Operatoren, etwa `result == 5`, `result == "abc"`,
  `result == null`, `result.value == null`, `result == a*b` und `!!x`.
- Array- und Struct-Zugriffe wie `A[i]`, `matrix[i][j]`, `s.value` und
  `result.values[2]`. Indizes bleiben in Pseudo2 einsbasiert.
- `length(A)` fuer die Arraylaenge; eine Grenze schreibt man beispielsweise
  `1 <= i && i <= length(A)`.
- `A == B` bzw. `left == right` in Vertraegen fuer Heap-Identitaet.
  Der normale Pseudo2-Programmcode erlaubt weiterhin keinen Arrayvergleich.
- konstante rationale Bedingungen wie `result == 5 / 2`. Der C-Generator
  projiziert sie auf exakte VeriFast-Realzahlen.

Einfache Pseudo2-Ausdruecke wie `true`, `false`, Zahlen, Variablen und einfache
Operatoren werden direkt in VeriFast-Spec-Ausdruecke uebersetzt.

Arithmetik und boolesche Auswertung werden im generierten C nicht mehr durch
unspezifische Runtime-Vertraege abstrahiert. Fuer `+`, `-`, `*`, `/`, `mod`
und `^` erzeugt der Generator operator-spezifische Aufrufe mit Beziehungen
zwischen den abstrakten Eingabe- und Ergebniswerten. Ganzzahlige Division wird
konkret modelliert, wenn der Divisor nicht null ist und ohne Rest teilt. Dasselbe gilt fuer `<`,
`<=`, `>`, `>=`, `==`, `!=`, `&&`, `||` und `!`. Division und Modulo liefern
bei einem von null verschiedenen Divisor die entsprechende mathematische
Integer-Beziehung. Nichtnegative ganzzahlige Potenzen werden durch
`ps2_model_power` auf Basis des VeriFast-Nat-Modells auswertbar dargestellt,
sodass beispielsweise `2 ^ 3 == 8` bewiesen wird.

`for`-Schleifen verwenden dieselben modellierten Vergleichs- und
Arithmetikoperationen. Der Generator konserviert Endwert und Schrittweite in
internen Invarianten, sodass ganzzahlige Eigenschaften ueber die Iteration
erhalten bleiben. Der Schleifeniterator ist sowohl in
`@invariant` als auch in Beweisanweisungen im Schleifenrumpf sichtbar.

Arrays und Structs besitzen im generierten VeriFast-Modell jetzt explizite
Zustandspraedikate. `ps2_array_state` traegt die aktuelle Elementliste,
`ps2_struct_state` die aktuellen Feldwerte. Array- und Struct-Zuweisungen
erzeugen jeweils den Folgezustand; Lesezugriffe, Funktionsvertraege,
`@assert` und Schleifeninvarianten verwenden denselben Zustand. Dadurch lassen
sich wiederholte Mutationen in Schleifen sowie lokale Aliase beweisen. Wenn
beispielsweise `B = A` gilt und `B[1]` veraendert wird, beschreibt eine
anschliessende Aussage ueber `A[1]` denselben Arrayzustand.

Direkt besessene Arrays und Structs werden auch in verschachtelten `if`-,
Schleifen- und Block-Sichtbarkeiten verfolgt. Lokale Aliase und mit `==`
deklarierte Parameter-Aliase teilen denselben Zustand. Die konkrete
Heap-Realisierung unter `runtime/c/pseudo2_heap_runtime.c` verifiziert reale
C-Felder, Pointer-Arrays, Arrayzugriffe, Struct-Aufbau und Feldmutationen gegen
dieselben Zustandsideen.

Heapwerte innerhalb von Containern werden als getrennte, uebertragene
Ownership-Chunks modelliert. Damit sind Structs als Arrayelemente, Arrays in
Struct-Feldern und Arrays in Arrays inklusive tiefer Lese- und Schreibzugriffe
verifizierbar. Die Typisierung erhaelt jede Arraydimension; Quellcode kann
`matrix[i][j]` und Struct-Felder beispielsweise `num[][] matrix` verwenden.
Verschachtelte Vertraege verwenden dieselbe Pseudo2-Syntax, zum Beispiel
`matrix[2][1]`, `buffer.values[2]` oder `cells[1].value`.
Da die Chunks flach gekoppelt werden, bleiben auch erlaubte zyklische
Struct-Referenzen endlich modellierbar.

Beim Ersetzen eines bereits besetzten Child-Slots verfolgt der C-Generator die
vorherige Belegung. Sobald das alte Child keinen weiteren bekannten
Container-Slot mehr besitzt, materialisiert der Generator den alten Wert und
konsumiert automatisch dessen `ps2_array_state`- oder `ps2_struct_state`-Chunk.
Das gilt fuer Struct-Felder und statisch verfolgbare Arrayelemente; mehrere
Slots fuer dasselbe Child werden beruecksichtigt. Der konkrete Heap-Kernel
verifiziert die Child-Ersetzung sowohl in Structs als auch in Parent-Arrays.

Die konkreten Runtime-Kernel liegen getrennt vom Generator unter `runtime/c`:

- `pseudo2_heap_runtime.c` verifiziert Array-/Struct-Speicher, Mutation,
  Child-Ersetzung und Freigabe der Containerdaten.
- `pseudo2_scalar_runtime.c` verifiziert skalare Werte, Stringkopien und
  Stringgleichheit, den gespeicherten `double`-Wert ueber `fp_of_double`,
  Ein-/Ausgabewrapper sowie die vollstaendige Freigabe der skalaren Objekte.

Der generierte Programmcode verwendet abstrakte Runtime-Vertraege, damit
Pseudo2-Vertraege modular bewiesen werden koennen. CLI und Weboberflaeche
verifizieren diese Client-Vertraege und beide konkreten Runtime-Kernel in einem
verpflichtenden Buendel. Ein Aufruf ist nur erfolgreich, wenn Heap-Kernel,
Scalar-Kernel und generiertes Programm erfolgreich sind; `--no-runtime` dient
nur der gezielten Einzeldiagnose.

Wichtig: `@decreases` ist in Pseudo2 aktuell eine Loop-Annotation. Fuer
C-Funktionen verwendet VeriFast `terminates`; deshalb gibt es dafuer die
separate Pseudo2-Annotation `@terminates`.

Falls eine C-/VeriFast-spezifische Spezifikation gebraucht wird, kann als erster
einfacher Weg ein Stringliteral verwendet werden. Der Stringinhalt wird roh in
den VeriFast-Kommentar geschrieben:

```pseudo2
@requires "true"
@ensures "result != 0"
@terminates
func f()
  @assume "true"
  @assert "true"
  return 1

@invariant "true"
@decreases "0"
for i = 1 to 2
  @assert true
```

Beispiele fuer direkte Pseudo2-Vertraege:

```pseudo2
@requires true
@ensures length(result) == 2 && result[2] == 2
func makeArray()
  return [1, 2]

struct S
  num value

@requires true
@ensures result.value == 7
func makeStructWithField()
  var s = new S
  s.value = 7
  return s

@requires a >= INT_MIN && b >= INT_MIN
@ensures result == a + b
func add(a, b)
  return a + b

@requires true
@ensures result == 5 / 2
func halfFive()
  return 5 / 2

@requires 1 <= i && i <= length(A) && A[i] == 7
@ensures result == 7
func getAt(A[1..n], i)
  return A[i]

@requires A == B && 1 <= length(A)
@ensures A[1] == 7 && B[1] == 7
func writeAlias(A[1..n], B[1..m])
  B[1] = 7
  return A[1]

@requires true
@ensures result[1] == 3
func countArray()
  var A[1] = 0
  var i = 0
  @invariant length(A) == 1 && A[1] == i && i >= 0 && i <= 3
  while i < 3
    A[1] = A[1] + 1
    i = i + 1
  return A
```

Intern bildet der C-Generator
Wertarten und Skalare auf abstrakte VeriFast-Fixpoints wie
`ps2_model_array(...)`, `ps2_model_int(...)` und
`ps2_model_string_content(...)` ab. Veraenderliche Arrayelemente und
Struct-Felder werden ueber `ps2_array_state(...)`, `ps2_struct_state(...)`,
`nth(...)` und `ps2_struct_field_lookup(...)` an den jeweils aktuellen
Heapzustand gebunden.

Die konkreten Runtime-Kernel werden beim normalen `verifast`-Aufruf automatisch
mitgeprueft. Fuer eine isolierte Diagnose koennen sie weiterhin einzeln gestartet
werden:

```powershell
node .\packages\cli\bin\cli.js verifast .\runtime\c\pseudo2_heap_runtime.c
node .\packages\cli\bin\cli.js verifast .\runtime\c\pseudo2_scalar_runtime.c
```

## Weboberflaeche starten

Die Weboberflaeche wird ueber Vite gestartet:

```powershell
npm run dev
```

Danach im Browser oeffnen:

```text
http://localhost:21002/pseudo2-workbench
```

Falls der Port bereits belegt ist, meldet Vite den tatsaechlichen Port in der
Konsole.

Hinweis: `http://localhost:21002` oeffnet die Root-`index.html`, die als
einfacherer JavaScript-Runner mit Debugger, aber ohne C-/VeriFast-Controls
aufgebaut ist. Fuer den
vollstaendigen Workflow mit `Run C`, `Generate & Verify C` und `Verify C` die
`/pseudo2-workbench`-Adresse verwenden. Die eigentliche HTML-Datei liegt unter
`packages/web/pseudo2-workbench.html`.

### Statisches JavaScript-Bundle

Die reduzierte Root-Seite kann als eigenstaendiges Browser-Bundle gebaut werden.
Editor, Validierung, JavaScript-Generierung, Ausfuehrung und Debugger benoetigen
dabei kein Node-Backend auf dem Zielserver:

```powershell
npm run build:web
```

Das vollstaendige Upload-Verzeichnis ist danach `dist`. Die JavaScript-Seite
liegt dort als `index.html` und wird am Server-Root `/` ausgeliefert. Eine lokale
Vorschau des tatsaechlich gebauten Bundles startet mit:

```powershell
npm run preview:web
```

Danach ist die statische Vorschau unter `http://127.0.0.1:4173` erreichbar. Der
Produktions-Webserver muss fuer diese Dateien ebenfalls die Header
`Cross-Origin-Opener-Policy: same-origin` und
`Cross-Origin-Embedder-Policy: require-corp` setzen. Die statische Root-Seite
enthaelt bewusst keine serverseitige C-Ausfuehrung und keine VeriFast-Anbindung.
Nach dem automatischen Editorstart setzt ein Klick auf die Zeilennummer einen
Haltepunkt. `Debuggen` oeffnet den Debugger im Ergebnisbereich. Dort beginnt
`Starten` den Lauf und haelt vor der ersten ausfuehrbaren Pseudo2-Zeile.
`Weiter`, `Hinein`, `Darueber` und `Heraus` steuern den Lauf; `Beenden` stoppt ihn.
Die Haltezeile bleibt im Editor markiert. Beim Klicken auf einen Aufruf im
`Aufrufstapel` springt der Editor zu dessen Zeile und `Lokal` zeigt seine Werte.
Die Ausfuehrung erfolgt lokal in einem Browser-Worker.

Auf der Root-Seite, in der Workbench und im Einzeldatei-Editor gelten dieselben
Debug-Kürzel: `F5` startet den Lauf oder setzt ihn bis zum nächsten Haltepunkt
fort. `F11` geht hinein, `F10` geht darüber und `Umschalt+F11` läuft bis zum
Aufrufer. `Umschalt+F5` stoppt, `Strg+Umschalt+F5` startet neu und `F9` schaltet
einen Haltepunkt an der Cursorzeile um. Die Kürzel stehen auch
in den Tooltips der Schaltflaechen und greifen nur, wenn der jeweilige Befehl
verfuegbar ist. In Dialogen und anderen Eingabefeldern sind sie deaktiviert.

Die eigenen Editor-Kuerzel stehen in `packages/language/src/browser/editor-shortcuts.ts`.
`Strg/Cmd+F5` führt das Programm ohne Debugger aus. `Strg/Cmd+Enter` fügt eine
Zeile darunter ein, `Strg/Cmd+Umschalt+Enter` eine Zeile darüber. `Strg/Cmd+Leertaste`
zeigt Vorschlaege und `Tab` rueckt ein. Bei offener Vorschlagsliste waehlen die
Pfeiltasten den Vorschlag, `Tab` oder `Enter` uebernehmen ihn und `Esc` schliesst
die Liste. Das Kommentar-Kuerzel ist mit Root-Seite und Workbench geteilt;
weitere Standardkuerzel in diesen beiden Editoren verwaltet Monaco selbst.

Die gemeinsame Belegung folgt der [offiziellen VS-Code-Liste für Windows](https://code.visualstudio.com/shortcuts/keyboard-shortcuts-windows.pdf).
`Strg+K Strg+C/U` fügt Zeilenkommentare hinzu oder entfernt sie; diese Tasten werden
nacheinander gedrückt. `Alt+Pfeil auf/ab` verschiebt Zeilen,
`Alt+Umschalt+Pfeil auf/ab` kopiert sie. `Strg+Umschalt+K` löscht Zeilen,
`Strg+F/H` öffnet Suchen/Ersetzen. `Strg+P` sucht Workspace-Dateien,
`Strg+Umschalt+P` oder `F1` öffnet die Befehlspalette und `Strg+K Strg+S` die Hilfe.
Die vollständige verfügbare Belegung steht unter **Hilfe > Tastenkürzel**.
Die lokale Suche markiert alle Fundstellen beim Tippen. `Enter` oder `F3` springt
zum nächsten Treffer, mit `Umschalt` zum vorherigen; `Escape` schließt die Suche.

Browser können `Strg+N/W/Tab` und `Strg+Umschalt+T` für Fenster und Tabs reservieren.
Dann bleiben Menüs sowie `Strg+Alt+N/O/W` und `Strg+Bild auf/ab` verfügbar.
`Strg+Umschalt+S` speichert die aktive Datei unter einem gewählten Namen;
`Strg+K S` exportiert alle Workspace-Inhalte zusammen als JSON. Es gibt keine
stillschweigenden Schreibrechte auf lokale Dateien. Terminal, Git und
Erweiterungsverwaltung sind nicht enthalten. Root und Workbench verwenden Monaco,
das Offline-Bundle CodeMirror; beide Editorbasen sind ohne externe Editor-CDNs eingebunden.

### Erweiterte Editorfunktionen

- **Ansicht > Editor teilen** öffnet im Offline-Bundle eine zweite bearbeitbare
  Ansicht. Die Dateiauswahl befindet sich über jeder Ansicht. Ein verschiebbarer
  Trenner passt die Größe an, das Kreuz schließt die Teilung. Ausführung und
  Variablen folgen der aktiven Ansicht. In schmalen Bereichen stehen die Ansichten untereinander.
- **Ansicht > Block/Alle Blöcke einklappen** faltet Funktionen, Structs und
  Kontrollblöcke; die Quelltexte und ihre Zeilennummern bleiben unverändert.
- **Bearbeiten > Im Workspace suchen und ersetzen** (`Strg+Umschalt+F`) sucht
  über alle virtuellen Dateien. Ersetzungen erfolgen erst nach Bestätigung,
  atomar und nur für den unveränderten Suchstand. Reguläre Ersetzungen unterstützen
  `$1` bis `$99`, `$&` und `$$`. Bei mehr als 5000 Treffern muss die Suche eingegrenzt werden.
- **Gehe zu > Definition** (`F12`), **Referenzen anzeigen** (`Umschalt+F12`) und
  **Symbol umbenennen** (`F2`) verwenden aufgelöste Langium-AST-Referenzen.
  Explizite Imports werden berücksichtigt, unabhängige Programme nicht verbunden.
  Kommentare und Strings werden beim Umbenennen nicht geändert. Syntaxfehler,
  Namenskonflikte und umgelenkte Referenzen verhindern die gesamte Änderung.
- **Datei > Einstellungen** (`Strg+,`) speichert Schriftgröße, Tabulator-/
  Einrückungsbreite, Zeilenumbruch und eigene Tastenkürzel für Menübefehle lokal.
  Zum Aufnehmen eines Kürzels das Feld fokussieren und die gewünschte Kombination
  drücken; zwei Tastenfolgen sind möglich. Rückschritt entfernt eine Belegung,
  **Zurücksetzen** stellt sie wieder her. Debugger-Funktionstasten bleiben reserviert.

Für ein echtes Terminal und Git ist ein zusätzlicher Dienst notwendig. Diese
Anbindung ist nicht Bestandteil der Offline-Datei und wurde zunächst zurückgestellt.

### Einzeldatei-JavaScript-Runner

Zusaetzlich zur Monaco-basierten Weboberflaeche gibt es einen leichten Runner,
der Parser, Validator, JavaScript-Generator, Pretty Printer, Oberflaeche, CSS und
JavaScript in genau eine HTML-Datei einbettet:

```powershell
npm run build:standalone
```

Der normale Gesamtbuild `npm run build` erzeugt diese Datei ebenfalls neu. Der
separate Befehl ist fuer einen gezielten Standalone-Neubau ohne Vite-Bundle gedacht.

Die fertige Datei liegt bei Version 0.11.0 danach hier:

```text
packages/standalone-web/dist/pseudo2-Editor_V-0.11.0.html
```

Der Dateiname `pseudo2-Editor_V-<Version>.html` wird automatisch aus der zentralen
Pseudo2-Version gebildet. Im Ausgabeverzeichnis bleibt nach jedem Build nur die
aktuelle Datei.

Sie kann direkt per Doppelklick im Browser geoeffnet oder als einzelne Datei auf
einen statischen Webserver kopiert werden. Sie laedt keine externen Assets und
benoetigt weder Vite noch einen laufenden Node-Prozess. Die Programmausfuehrung
erfolgt in einem Web Worker mit Zeitlimit, damit eine Pseudo2-Endlosschleife die
Oberflaeche nicht dauerhaft blockiert. Parser-, Linker- und Validatorfehler werden
nach einer kurzen Tipp-Pause automatisch als Wellenlinie und Zeilenmarkierung
angezeigt; Position und Meldung stehen direkt in der Diagnoseleiste des Editors.

Die Einzeldatei, die einfache Root-Seite und die vollstaendige Web-Workbench
zeigen globale und lokale Variablen samt Deklarationsort. Nach `Ausfuehren` bzw.
`Run JavaScript` erscheinen die zuletzt beobachteten Werte und Aenderungszeilen.
Ein Klick auf den Deklarationsort springt zur Quellzeile. Bei mehrfachen
Funktionsaufrufen bleibt fuer lokale Variablen der Wert des letzten Aufrufs
sichtbar; die Anzeige ist kein interaktiver Stack-Debugger.

Im Einzeldatei-Runner startet `Trace` einen eigenen beobachteten Lauf. Der
gleichnamige Ergebnis-Tab zeigt danach mit Pfeilschaltflaechen und Schieberegler die
ausgefuehrten Pseudo2-Zeilen, die bis dahin erzeugte Ausgabe und die damals
beobachteten Variablenwerte; die aktuelle Zeile wird im Editor markiert. Die
Aufzeichnung ist auf 1000 Quellschritte begrenzt, das Programm laeuft danach
normal weiter. Dies ist eine nachtraegliche Schrittansicht, kein interaktiver
Haltepunkt- oder Stack-Debugger. `Ausfuehren` bleibt ohne Schrittaufzeichnung.

Fuer einen interaktiven Lauf kann man im linken Rand des Einzeldatei-Editors
Haltepunkte auf Pseudo2-Zeilen setzen. `Debuggen` oeffnet den Debug-Tab. Mit
`Starten` haelt der Worker vor der ersten ausfuehrbaren Zeile. `Hinein` haelt
vor der naechsten Pseudo2-Anweisung, auch in aufgerufenen Funktionen. `Darueber` fuehrt einen
Funktionsaufruf aus und haelt danach im aktuellen Aufrufrahmen; `Heraus` laeuft
bis zum Aufrufer. Haltepunkte unterbrechen auch `Darueber` und `Heraus`.
`Weiter` laeuft bis zum naechsten Haltepunkt, `Beenden` stoppt den Lauf im
Debug-Tab. Beim Anhalten ist der innerste Aufruf vorausgewaehlt. Ein Klick im
Aufrufstapel zeigt die lokalen Werte des gewaehlten Aufrufs, auch bei Rekursion.
Die globalen Werte und die bisherige Ausgabe bleiben unveraendert.
Arrays und Structs lassen sich waehrend der Pause aufklappen. Array-Indizes
beginnen bei `1`; Structs zeigen ihre Pseudo2-Feldnamen. Geoeffnete Zweige
bleiben beim Steppen offen. Zyklen erscheinen als `[Zyklus]`, grosse Werte
werden als begrenzte Vorschau angezeigt. Das gilt auch fuer die Root-Seite
und die Workbench.
Unter `Beobachten` lassen sich in diesen drei Editoren lesende Ausdruecke wie
`i + 1`, `A[i + 1]` oder `liste.next.key` hinzufuegen. Die Werte werden bei
jeder Pause und bei Auswahl eines anderen Aufrufs neu gelesen; lokale beobachtete Namen
haben Vorrang vor globalen. Array-Zugriffe bleiben einsbasiert und sind nicht
auf die Vorschau beschraenkt. Rechenoperatoren, Textverkettung, Vergleiche und
Logik verwenden die Semantik der JavaScript-Ausfuehrung. Funktionsaufrufe,
Konstruktionen und Aenderungen wie `i++` sind nicht erlaubt. Die Liste bleibt
bis zum Neuladen der Seite erhalten, auch wenn ein Debug-Lauf beendet wird.
Mit Umschalt-Klick am Zeilenrand oder `Bedingung...` im Debug-Bereich kann man
einen bedingten Haltepunkt setzen. Beim Fortsetzen haelt er nur, wenn der
Ausdruck, z. B. `i == 10` oder `i mod 2 == 0 && A[i + 1] != 0`, vor der Anweisung
`true` ergibt. Bedingungen verwenden denselben lesenden Auswerter wie Watches;
sie muessen einen booleschen Wert ergeben. Eine ungueltige
Auswertung haelt mit einer Meldung an. Eine leere Bedingung setzt einen
normalen Haltepunkt. Der erste Halt beim Start und Einzelschritte bleiben
auch mit bedingten Haltepunkten unveraendert.
Die Liste `Haltepunkte` im Debug-Fenster springt zur jeweiligen Quellzeile,
bearbeitet Bedingungen und aktiviert, deaktiviert oder entfernt einzelne
Marker. Deaktivierte Marker bleiben am Zeilenrand sichtbar, halten den Worker
aber nicht an. Solange Haltepunkte vorhanden sind, speichert der Browser den
aktuellen Quelltext mit der Liste als lokalen Entwurf. Die Daten werden beim
Neuladen im selben Editor wiederhergestellt und nicht an einen Server gesendet.
Beim Entfernen des letzten Haltepunkts wird dieser Entwurf geloescht. Ist der
Browserspeicher gesperrt, funktioniert die Liste nur fuer die aktuelle Seite.
`Pause` fordert bei laufendem Programm einen Halt an der naechsten
ausfuehrbaren Pseudo2-Anweisung an. `Neustart` beendet den aktuellen Worker
und haelt in einem frischen Lauf wieder vor der ersten Anweisung. Ausgabe,
Werte und Aufrufstapel beginnen von vorn; Haltepunkte mit ihren Bedingungen
und die Watch-Liste bleiben erhalten.
Bei einem Laufzeitfehler haelt der Browser-Debugger an der Pseudo2-Fehlerzeile.
Der Aufrufstapel, die Werte aller aktiven Aufrufe, die Watches und die bisherige
Ausgabe bleiben bis `Beenden` oder `Neustart` sichtbar. Der fehlgeschlagene Lauf
kann nicht fortgesetzt werden. Normales `Ausfuehren` endet weiterhin direkt mit
der Fehlermeldung.
Die Ausfuehrungszeit ist nur waehrend laufender Abschnitte auf fuenf Sekunden
begrenzt, nicht waehrend einer Pause.

Der Einzeldatei-Runner enthaelt bewusst nur browserfaehige Funktionen. C-Ausfuehrung
und VeriFast bleiben in der vollstaendigen Workbench, weil dafuer native Prozesse
auf dem Server gestartet werden muessen.

### VS-Code-Editor

Die Erweiterung unter `packages/extension` zeigt fuer aktive `.pseudo2`-Dateien
ab VS Code 1.107 im Explorer die Ansicht `Pseudo2-Variablen`. Deklarationen werden beim Tippen
aktualisiert. Der Befehl `Pseudo2: Ausfuehren und Variablen anzeigen` (auch ueber
das Startsymbol der Ansicht erreichbar) validiert und startet das aktuelle
Programm mit einem Zeitlimit von fuenf Sekunden. Danach erscheinen die Werte
unter `Global` und `Lokal`; die Programmausgabe steht im Ausgabekanal
`Pseudo2-Ausgabe`. Ein Klick auf eine Variable springt zu ihrer Deklaration.
Aus Sicherheitsgruenden ist die Ausfuehrung nur in einem als vertrauenswuerdig
markierten VS-Code-Workspace moeglich.

Der Befehl `Pseudo2: Debuggen` startet die aktive gespeicherte `.pseudo2`-Datei
im nativen VS-Code-Debugger. Haltepunkte setzt man im linken Editorrand; `F5`
setzt fort, `F10` springt ueber Aufrufe, `F11` hinein und `Shift+F11` heraus.
Die Debug-Ansicht zeigt den Pseudo2-Aufrufstapel sowie globale und lokale
Variablen. `print` erscheint in der Debug Console. Das Programm laeuft in
einem separaten Node-Worker mit einem Laufzeitlimit von standardmaessig fuenf
Sekunden pro Ausfuehrungsphase; Pausen zaehlen nicht dazu. Alternativ kann
`launch.json` eine Konfiguration mit `type: "pseudo2"`, `request: "launch"`,
`program: "${file}"` und optional `timeoutMs` enthalten. Die Quelle wird
vor dem Start validiert; der Debugger verwendet den aktuellen Editorinhalt.
Hover und Watches koennen beobachtete Variablennamen anzeigen; beliebige
Pseudo2-Ausdruecke werden in der Debug Console noch nicht ausgewertet.
Zum lokalen Testen `npm run build --workspace packages/extension` ausfuehren,
in VS Code die vorhandene Startkonfiguration `Run Extension` starten und im
neuen Extension-Entwicklungsfenster eine `.pseudo2`-Datei oeffnen. Dort den
Befehl `Pseudo2: Debuggen` waehlen oder eine Pseudo2-Startkonfiguration mit
`F5` starten.

### Zeilen auskommentieren

Im JavaScript-Runner, in der Workbench, im Einzeldatei-Runner und in der
VS-Code-Erweiterung schaltet `Strg+/` die Zeilenkommentare um (`Cmd+/` auf macOS).
Auf einer deutschen Tastatur entspricht das `Strg+Umschalt+7` bzw.
`Cmd+Umschalt+7`. Der Befehl gilt fuer die markierten Zeilen oder, ohne
Auswahl, fuer die aktuelle Zeile. Ein zweiter Druck entfernt die zusaetzliche
Kommentar-Ebene. Aktive `//@`- und `@`-Annotationen lassen sich so ebenfalls
voruebergehend deaktivieren und wiederherstellen. In VS Code ist der Befehl
auch als `Pseudo2: Zeilenkommentar umschalten` in der Befehlspalette verfuegbar.

### Moodle VPL mit JavaScript

Fuer automatische Pseudo2-Aufgaben in Moodle VPL gibt es ein separates
serverseitiges Einzeldatei-Bundle:

```powershell
npm run build:vpl
```

Die auszuliefernden Dateien stehen danach in `packages/vpl/dist`. Der zentrale
Runner `pseudo2-vpl.mjs` enthaelt Parser, Linker, Validator, JavaScript-Generator
und Runtime. Im VPL-Jail werden deshalb weder das Repository noch TypeScript,
`npm`, GCC oder VeriFast benoetigt. Erforderlich ist ausschliesslich Node.js
22.0.0 oder neuer.

`vpl_run.sh` erzeugt einen interaktiven Programmlauf. `vpl_evaluate.sh` liest
`assignment.json`, fuehrt oeffentliche und versteckte Tests mit separatem
Zeitlimit aus und schreibt gewichtete `Comment :=>>`-/`Grade :=>>`-Ergebnisse.
Parser-, Referenz- und Validatorfehler enthalten den Namen von `main.pseudo2`
sowie Zeile und Spalte, damit Moodle zur betroffenen Stelle verlinken kann.

Die vollstaendige Einrichtung, das JSON-Format und beide Installationsvarianten
(Datei pro Aktivitaet oder zentral unter `/opt`) sind in
`packages/vpl/README.md` beschrieben. Fuer mehrere Aufgaben sollte eine
verborgene VPL-Basisaktivitaet angelegt und ueber `Based on` wiederverwendet
werden.

### VeriFast-Pfad fuer die Weboberflaeche

Die Weboberflaeche kann VeriFast nur starten, wenn sie ueber den lokalen
Vite/Node-Server laeuft. Der Browser selbst startet keine lokalen `.exe`-Dateien;
stattdessen ruft die Oberflaeche den lokalen Endpoint `/api/verifast` auf. Die
C-Ausfuehrung verwendet entsprechend `/api/run-c`; dort wird die
Implementierungsvariante kompiliert und als lokaler Prozess mit Timeout
gestartet.

Der Server nutzt den repo-lokalen Standardpfad:

```powershell
.\verifast-26.01\bin\verifast.exe
```

### Bedienung der Weboberflaeche

1. `Start` startet den Monaco-Editor und den Langium-Language-Client.
2. `Save Pseudo2` speichert oder laedt den aktuellen Pseudo2-Code herunter.
3. Das Register `JavaScript` enthaelt Programmausgabe, generiertes JavaScript,
   Summary und Source Echo. `Run JavaScript` wechselt automatisch dorthin.
4. Das Register `C` enthaelt C-Programmausgabe und die Auswahl
   `VeriFast C (runtime)` / `Direct C (native, VeriFast)`. Beide Modi zeigen
   Verifikation und Pseudo2-Verifikationsbaum. Nur der Runtime-Modus besitzt den
   zusaetzlichen Bereich mit der getrennten ausfuehrbaren Runtime-Implementierung.
5. `Run C` generiert Implementierungs-C, kompiliert es mit dem lokal erkannten
   Compiler und zeigt nur die relevante Programmausgabe bzw. Compilerdiagnose.
6. `Generate & Verify C` erzeugt die gewaehlte C-Variante und startet VeriFast.
   Im Direct-Modus werden dabei keine Runtime-Kerne vorab geprueft.
7. `Save C` speichert den Code des gerade gewaehlten Generators.
8. `Verify C` sendet den zuletzt erzeugten C-Code erneut an
   `/api/verifast`.
9. Unter `VeriFast Execution Tree` wird ein kompakter Pseudo2-Verifikationsbaum
   dargestellt. Der lokale Node-Endpunkt filtert den VeriFast-JSON-Pfad ueber
   die Generator-Source-Map: Runtime-Helfer, Wrapperfunktionen, generierte
   Namensindizes und der technische C-`main`-Vertrag erscheinen nicht.
10. Der reduzierte Baum rekonstruiert Verzweigungen aus dem sichtbaren
    Pseudo2-Kontrollfluss. `if`, `while`, `for` und `do` erzeugen alternative
    Pfade wie im VeriFast-Ausfuehrungsbaum, waehrend technische Einzelschritte
    zusammengefasst werden. Dadurch bleiben auch Schleifen mit sehr grossen
    rohen VeriFast-Waeldern im Browser klein. Schwarze Knoten sind
    Pseudo2-Schritte, gruene Blaetter abgeschlossene Alternativpfade und rote
    Blaetter Fehler. Jeder Knoten mit Quellposition springt beim Anklicken direkt
    zur zugehoerigen Pseudo2-Editorzeile.
11. `Summary` erzeugt eine kurze Strukturuebersicht; `Show Source` zeigt den
   aktuellen Pseudo2-Quelltext. Beide wechseln in das JavaScript-Register.
12. Das Register `Graphen` rendert AST, Dependency-Graph und CFGs.
13. Beim ersten Oeffnen von `Graphen` oder mit `Refresh` werden alle
    Graphviz-Artefakte aus dem aktuellen, validierten Editor-AST erzeugt.
14. Das Auswahlmenue enthaelt den Abstract Syntax Tree, den Dependency-Graph
    und fuer jede Pseudo2-Funktion einen eigenen Control Flow Graph.
15. Der vertikale Splitter zwischen Editor und Ergebnisbereich kann horizontal
    gezogen werden. Mit `Pfeil links/rechts` wird die Breite per Tastatur
    veraendert; ein Doppelklick setzt sie auf den Standardwert zurueck.

Im Monaco-Editor setzt ein Klick auf eine Zeilennummer oder den linken Rand
einen Haltepunkt; ein zweiter Klick entfernt ihn. `Debug JavaScript` oeffnet
den Debugger in der JavaScript-Ansicht. `Starten` startet einen separaten
Worker-Lauf und haelt vor der ersten ausfuehrbaren Zeile.
`Weiter` laeuft bis zum naechsten Haltepunkt, `Hinein` bis zur naechsten
Pseudo2-Anweisung auch innerhalb eines Funktionsaufrufs, `Darueber` bis zur
naechsten Anweisung im aktuellen Aufrufrahmen und `Heraus` bis zum Aufrufer.
`Beenden` stoppt den Lauf. Die angehaltene Zeile wird im Editor markiert;
`Variablen` zeigt globale Werte und die lokalen Werte des im Aufrufstapel
ausgewaehlten Aufrufs. Eine Quelltextaenderung, `Run JavaScript` oder
`Dispose` beendet einen laufenden Debug-Lauf. Haltepunkte wandern beim
Einfuegen oder Loeschen von Zeilen mit dem Monaco-Text mit.

Die Graphen werden lokal mit `@viz-js/viz` als SVG gerendert. Eine separate
Graphviz-Systeminstallation ist fuer die Webansicht nicht erforderlich. Der
zugehoerige DOT-Quelltext bleibt unter `DOT Source` einsehbar. Grosse Graphen
werden in ihrer natuerlichen Graphviz-Groesse innerhalb der Graphflaeche
gescrollt. Der AST-Generator besitzt keine alte Begrenzung auf zehn
Instruktionen mehr.

Wenn VeriFast einen Fehler meldet und das Source-Mapping vorhanden ist, zeigt
das VeriFast-Fenster die Pseudo2-Zeile statt nur der generierten C-Zeile. Die
Weboberflaeche springt zusaetzlich zur ersten gemappten Pseudo2-Diagnose im
Monaco-Editor.

VeriFast und `Run C` funktionieren nur im lokalen Dev-Server-Kontext. Wenn die
UI statisch ohne Node/Vite-Backend ausgeliefert wird, muessen Verifikation und
C-Ausfuehrung ueber die CLI erfolgen.

Der lokale C-Endpunkt fuehrt nativen Code auf dem Entwicklungsrechner aus.
Deshalb akzeptiert er keine Anfragen von fremden Browser-Origins und verarbeitet
hoechstens einen C-Lauf gleichzeitig. Der Vite-Server sollte nicht mit
`--host` in ein nicht vertrauenswuerdiges Netzwerk freigegeben werden.

## Generatoren als TypeScript-API

Die wichtigsten Generatorfunktionen werden aus `pseudo2-language` exportiert:

```ts
import {
  generateProgram,
  generateCProgram,
  generateDirectCProgram,
  generateDirectCProgramWithSourceMap,
  generatePrettyPseudo2,
  generateGraphvizArtifacts
} from 'pseudo2-language';
```

- `generateProgram(program)` erzeugt JavaScript.
- `generateCProgram(program)` erzeugt C-Code mit VeriFast-Kommentaren.
- `generateDirectCProgram(program)` erzeugt natives, runtimefreies C mit nativen VeriFast-Vertraegen.
- `generateDirectCProgramWithSourceMap(program)` liefert dazu die C-zu-Pseudo2-Zeilenabbildung.
- `generatePrettyPseudo2(program)` erzeugt Pseudo2-Code mit geschweiften Klammern.
- `generateGraphvizArtifacts(program)` erzeugt AST-, Dependency- und CFG-DOT-Artefakte.

Die CLI und die Weboberflaeche verwenden dieselben Kernfunktionen. Dadurch
sollten C-/JS-/Graphviz-Ausgaben zwischen CLI und Web konsistent bleiben.

## Beispielprogramme

Nuetzliche Beispiele:

- `examples/test1.pseudo2`: allgemeines Beispiel fuer Generierung.
- `examples/verifast_annotations.pseudo2`: kleines Beispiel fuer Pseudo2-VeriFast-Annotationen.
- `examples/verifast/valid_*.pseudo2`: positive VeriFast-Beispiele, die mit dem repo-lokalen VeriFast erfolgreich verifiziert werden.
- `examples/verifast/invalid_*.pseudo2`: negative VeriFast-Beispiele, die absichtlich scheitern und Pseudo2-Zeilen in den Diagnosen liefern.
- `examples/direct-c-*.pseudo2`: native Direct-C-Beispiele fuer Skalare, Overflow, Schleifen, Arrays, Structs und Strings.
- `examples/serverExamples`: groessere Beispielprogramme fuer Sprache, Arrays, Structs, Funktionen, Listen, Queues, Stacks, Suche und Sortierung.

Die aktuelle VeriFast-Beispielgruppe deckt u. a. ab:

- einfache `@assert true`-/`@assert false`-Faelle.
- boolesche Spezifikationsausdruecke.
- Loop-Invarianten mit `@invariant` fuer `while`, `for` und `do`.
- Loop-Varianten mit `@decreases`.
- Funktions-Terminierung mit `@terminates`.
- `result` in `@ensures`.
- Ghost-/Proof-Statements wie `@assume`, `@open`, `@close` und `@leak`.
- direkte Vertraege ohne Modellhelfer: Vergleiche wie `result == 5`,
  `result == true`, `result == "text"`, `result == null`, `x != null` oder
  `x >= 5` werden automatisch auf das passende VeriFast-Wertmodell abgebildet.
  Das gilt auch fuer `result == a*b`, `a*b <= INT_MAX`, `A[i]`, `s.value`
  und `length(A)`.

Für einfache skalare Verträge ist damit normale Pseudo2-Syntax ausreichend:

```pseudo2
@requires x == 5
@ensures result == 5
func identityFive(x)
  @assert x == 5
  return x
```
- rationale Zahlenbeziehungen wie `result == 5 / 2`.
- praezise Arithmetik fuer `+`, `-`, `*`, `/`, `mod` und `^`, auch mit symbolischen Funktionsparametern.
- praezise Vergleiche und Gleichheit fuer Zahlen, Booleans, Strings, Null-/Undefined-Werte sowie Identitaetsgleichheit im Runtime-Modell.
- Runtime-konforme Wahrheitsauswertung fuer `&&`, `||` und `!`, auch `!!x`.
- konkrete String-Inhalte mit `result == "text"`, einschliesslich positiver und absichtlich falscher Inhaltsvertraege.
- Stringverkettung mit `+`, einschliesslich eines exakten Inhaltsbeweises fuer das Ergebnis.
- direkte 1-basierte Arrayzugriffe in Annotationen mit `A[i]` sowie verschachtelte Zugriffe mit `matrix[i][j]`, jeweils mit positiven und absichtlich falschen Beispielen.
- Array-Literal-Elemente, z. B. `result[2]` nach `return [1, 2]`.
- konstante Array-Initialisierung mit Literal-Werten, z. B. `result[1]` nach `var A[2] = 7`.
- Struct-Defaultfelder, z. B. `result.value == null` nach `return new S`.
- Array- und Struct-Parameter in Funktionsvertraegen, z. B. `A[i]` und `s.value`.
- automatische Ownership-Aufgabe beim Ersetzen besessener Array-/Struct-Childs.
- konkrete Heap-Freigabe sowie konkrete skalare String-, Gleitkomma-, I/O- und Freigabe-Runtime.
- bounds-gesicherte Arrayparameter mit `1 <= i && i <= length(A)`.
- rohe VeriFast-Strings wie `@assert "true"` und `@assert "false"`.
- Top-Level-Assertions.
- Array-Parameter inklusive automatisch uebergebener Laenge.
- Struct-Methoden mit explizitem `mythis` im generierten C.
- Schleifen mit automatisch generierten Invarianten.

Alle Beispielprogramme werden durch den File-Validation-Test geparst und
validiert:

```powershell
npm run --workspace packages/language test -- test/integration/FileValidation.test.ts
```

Die echten VeriFast-Beispiele werden im CLI-Test ausgefuehrt, wenn
`.\verifast-26.01\bin\verifast.exe` vorhanden ist:

```powershell
npm run --workspace packages/cli test -- test/verifast/VeriFastSourceMap.test.ts
```

### Vollstaendiger Direct-C-Beispielkorpus

Der eigene Corpus-Test prueft alle aus Xtext portierten Dateibeispiele sowie
alle neueren Direct-C- und VeriFast-Beispiele mit den realen Werkzeugen:

```powershell
npm run test:direct-c-corpus
```

Der Test fuehrt derzeit folgende Kontrollen durch:

- Alle 202 `.pseudo2`-Beispiele werden als Direct-C-Implementierung erzeugt und
  mit dem lokal gefundenen C-Compiler kompiliert.
- 28 terminierende und nicht interaktive Xtext-Beispiele werden nativ
  ausgefuehrt; ihre Ausgabe muss exakt der Ausgabe des JavaScript-Generators
  entsprechen.
- Der regulaere Altbestand umfasst alle 87 Dateien aus dem urspruenglichen
  Xtext-Beispielprojekt sowie vier aktuelle Basisbeispiele. Seine 76 ganzzahlig
  modellierbaren Programme werden dem repo-lokalen VeriFast uebergeben. Davon
  sind 12 bereits beweisbar; die uebrigen 64 muessen einen konkreten
  Beweisfehler liefern. Das dokumentiert insbesondere die in alten Beispielen
  noch fehlenden Ownership-Vertraege und Schleifeninvarianten.
- Die 15 weiteren regulaeren Beispiele mit Division, Potenz oder
  nicht-ganzzahligen Zahlen werden exakt als bekannte Grenze des noch fehlenden
  Rationalmodells erkannt.
- 44 positive VeriFast-Beispiele werden strikt bewiesen, zwei dokumentierte
  Beispiele mit deaktivierter Ueberlaufpruefung bewiesen und zwei
  Rationalmodell-Beispiele gezielt abgewiesen.
- Alle 49 absichtlich falschen VeriFast-Beispiele muessen bei Generierung oder
  Verifikation scheitern.
- Alle 14 dedizierten `direct-c-*`-Beispiele werden strikt mit VeriFast bewiesen.

Damit wird jede Beispiel-Datei durch Direct C und einen echten C-Compiler
geprueft. Ein erfolgreicher C-Lauf ist dabei nicht mit einem formalen Beweis zu
verwechseln: Unannotierte Altbeispiele bleiben bewusst als erwartete
VeriFast-Fehler klassifiziert, bis ihre fehlenden Vertraege ergaenzt werden.
Inline-Fragmente aus den portierten Parser- und Validator-Tests werden weiterhin
von ihren jeweiligen Sprachtests geprueft; absichtlich unvollstaendige oder
ungueltige Fragmente sind keine ausfuehrbaren C-Programme.

## Typische Arbeitsablaeufe

### Nach einer Grammatik-Aenderung

```powershell
npm run langium:generate
npm run compile
npm test
```

### Nach einer Generator-Aenderung

```powershell
npm run compile
npm test
node .\packages\cli\bin\cli.js generate .\examples\test1.pseudo2 -d .\out
node .\packages\cli\bin\cli.js generate-c .\examples\test1.pseudo2 -d .\out
```

### Nach einer Web-Aenderung

```powershell
npm run build --workspace packages/web
npm run dev
```

Dann im Browser `http://localhost:21002/pseudo2-workbench` oeffnen
und die Buttons `Run JavaScript`, `Run C`, `Generate & Verify C` und `Verify C`
pruefen. Zusaetzlich im Register `Graphen` AST, Dependency-Graph und mindestens
einen CFG auswaehlen.

### Nach einer C-/VeriFast-Aenderung

```powershell
npm run build
node .\packages\cli\bin\cli.js generate-c .\examples\verifast_annotations.pseudo2 -d .\out
node .\packages\cli\bin\cli.js verifast .\out\verifast_annotations.c
node .\packages\cli\bin\cli.js run-c .\examples\serverExamples\arithmetic\fibonacci.pseudo2
node .\packages\cli\bin\cli.js verifast .\runtime\c\pseudo2_heap_runtime.c
node .\packages\cli\bin\cli.js verifast .\runtime\c\pseudo2_scalar_runtime.c
```

Erwartung fuer das Annotation-Beispiel:

```text
ok: true
0 errors found
```
