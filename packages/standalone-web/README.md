# Pseudo2 Standalone Web

Dieses Workspace erzeugt einen vollstaendig eingebetteten JavaScript-Runner fuer
Pseudo2. Parser, Validator, Generator, Oberflaeche, CSS und JavaScript befinden sich
nach dem Build in genau einer HTML-Datei.

## Build

Im Repository-Stamm:

```powershell
npm run build:standalone
```

Ergebnis (bei Pseudo2-Version 0.13.0):

```text
packages/standalone-web/dist/pseudo2-Editor_V-0.13.0.html
```

Der Dateiname folgt automatisch `pseudo2-Editor_V-<Version>.html`. Die Version
stammt aus der zentralen Konstante `PSEUDO2_VERSION` in
`packages/language/src/version.ts`. Jeder Build ersetzt den vorherigen Inhalt
von `dist`, sodass dort nur die aktuelle HTML-Datei liegt.

Die Datei kann direkt im Browser geoeffnet oder unveraendert auf einen statischen
Webserver kopiert werden. Sie benoetigt keine weiteren Assets und keine Verbindung
zum Vite-/Node-Server.

## Enthaltene Funktionen

- Lokal eingebetteter CodeMirror-Editor mit Pseudo2-Syntax-Highlighting,
  Code-Faltung und zwei bearbeitbaren, größenveränderbaren Ansichten
- Workspace-Suche mit atomarem Ersetzen, regulären Ausdrücken, Wortgrenzen und
  Groß-/Kleinschreibung; Fundstellen springen direkt in die jeweilige Datei
- AST-basierte Definitionen, Referenzen und Symbolumbenennung, ohne gleiche Namen
  unabhängiger Programme, Kommentare oder Strings zu verändern
- Gespeicherte Schriftgröße, Einrückung, Zeilenumbruch und eigene Menükürzel
  unter **Datei > Einstellungen** (`Strg+,`)
- Zeilenkommentare mit `Strg+/`, zusätzlich `Strg+#` oder `Strg+Umschalt+7`
- Optionaler Ausgabebereich unten im Editor-Vollbild, aktivierbar über **Ansicht >
  Ausgabe im Editor-Vollbild** oder das Ausgabe-Symbol neben dem Vollbildknopf;
  zunächst ausgeschaltet, lokal gespeichert und in der Höhe anpassbar
- Nichtleere Arrays mit `undef` nur für primitive Elemente; neue Struct-Arrayfelder
  starten automatisch mit einem Element
- Heller Codebereich mit den ursprünglichen dunklen Werkzeugbereichen oder
  vollständig dunkles Design; Wechsel
  über das Design-Symbol oder **Ansicht**, mit lokal gespeicherter Auswahl
- VS-Code-Belegung für vorhandene Aktionen, Zweitastenfolgen, Zeilenbefehle,
  lokale Suche/Ersetzung, Dateisuche und Befehlspalette; **Hilfe > Tastenkürzel**
  zeigt auch Alternativen für vom Browser reservierte Tasten
- Suchtreffer direkt im Code, mit hervorgehobener aktueller Fundstelle und
  automatischem Scrollen; `Enter`/`F3` geht weiter, mit `Umschalt` zurück
- Datei-Explorer mit Ordnern, Dateireitern, Mehrdatei-/Ordnerimport und
  portablem Workspace-Export; Beispiel: `examples/multi-file.pseudo2-workspace.json`
- schliessbare und lokal wiederhergestellte Dateireiter (X, Mittelklick,
  Kontextmenue oder `Strg/Cmd+Alt+W`); Schliessen loescht keine Projektdatei
- Dateien per Drag-and-drop auf Ordner oder den Workspace-Hauptknoten verschieben;
  alternativ **Verschieben** im Datei-/Reiter-Kontextmenue, ohne Ueberschreiben
- Dateien ueber das Kontextmenue umbenennen (auch F2) oder nach Bestaetigung
  loeschen (auch Entf im Explorer); ein leerer Workspace kann neu befuellt werden
- Ergebnis und Variablen zuklappen und ueber schmale Leisten oder **Ansicht**
  zurueckholen; Editor-Vollbild per Symbol am Editor, zurueck mit Escape
- gemeinsame Menueleiste mit Datei-/Bearbeitungsaktionen, Zeilensprung sowie
  **Hilfe > Ueber Editor und Pseudo2** und **Hilfe > Tastenkuerzel**
- platzsparende Kopfzeile mit P2-Symbol und Aktionsbuttons neben dem Menue;
  bei Platzmangel stehen die Buttons darunter, die Version unten rechts in der
  Statusleiste; dieselbe Darstellung wie Root und Workbench
- obere Programmaktionen als Symbole mit Tooltips und Screenreader-Namen;
  Ausfuehren und Debuggen gruen, weitere Aktionen weiterhin ueber das Hauptmenue
- jede Datei als eigenstaendiges Programm, erweiterbar durch explizite relative
  Imports (`import "lib/math.pseudo2"`); eingebunden werden Deklarationen samt
  Initialisierung, aber keine Demo-Anweisungen der Bibliothek;
  gleiche Namen in unabhaengigen Dateien sind erlaubt, implizite Imports gibt es nicht
- Ausgabe und Variablenansicht folgen dem aktiven Programm; manuelle Reiterwechsel
  verwerfen alte Werte, Debug-/Trace-Spruenge behalten ihren Programmkontext
- kontextbezogene Autovervollstaendigung fuer Pseudo2-Schluesselwoerter und
  sichtbare Bezeichner (Pfeiltasten, Enter/Tab oder Strg+Leertaste)
- verzoegerte Langium-Live-Validierung mit Wellenlinien, markierten Zeilennummern
  und vollstaendiger Meldung beim Ueberfahren der Markierung oder beim Setzen des
  Cursors auf die Fehlerstelle; Escape schliesst den Tooltip, **Diagnosen** zeigt
  weiterhin die gesamte Liste, ohne feste Meldungsleiste unten im Editor
- JavaScript-Generierung
- JavaScript-Ausfuehrung in einem zeitlich begrenzten Web Worker
- rechte Seitenleiste mit globalen und lokalen Variablen, ihrem Geltungsbereich,
  der Deklarationszeile und dem bei Deklaration/Zuweisung beobachteten Wert;
  bei lokalen Variablen bleibt nach Funktionsende der letzte Wert sichtbar
- Arrays und Structs werden lesbar dargestellt; die Ortsangabe springt zur Deklaration
- Pretty-Print-Ausgabe mit geschweiften Klammern
- Download des aktuellen Pseudo2-Quelltexts
- getrennt gespeicherte Haltepunkte je Datei mit lokalen Zeilennummern;
  ein manueller Dateiwechsel beendet den bisherigen Debug-Lauf

Das Explorer-Menue **Workspace speichern** exportiert das gesamte Projekt als JSON.
Die Aktion **Speichern** in der Hauptleiste speichert nur die aktive Quelldatei.
Lokale Quelldateien werden nicht automatisch ueberschrieben. Weitere Einzelheiten,
Groessenlimits und die Ausfuehrungsreihenfolge stehen im Haupt-README unter
"Mehrdatei-Projekte in den Webeditoren".

Der Explorer orientiert sich an VS Code: Aktivitaetsleiste zum Ein-/Ausblenden,
kompakte Symbolaktionen und Rechtsklick-Menue auf Ordnern oder Dateien. Neue
Dateien werden im angeklickten Ordner angelegt. Trenner zwischen Explorer,
Editor, Ergebnis und Variablen koennen gezogen oder per Pfeiltasten verschoben
werden. Auf kleinen Bildschirmen wechseln die Hauptbereiche zu Hoehentrennern.

C-Ausfuehrung und VeriFast benoetigen native Programme und bleiben deshalb Teil der
servergestuetzten Pseudo2 Workbench.
