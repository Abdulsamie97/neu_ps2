# Kompakte Heapverträge

Ab Version 0.14.0 unterstützt C-Direkt Verträge ohne native Annotationsstrings
und ohne sichtbare Hilfsprädikate wie `ps2_owned_Stack`.
Die Regeln stehen in `pseudo2-verifast.langium`. Der normale Programmcode
behält seine bisherigen Zuweisungen, Vergleiche und Operatoren.

## Schreibweise

```pseudo2
@requires s!=null && s.head=?vohead
@ensures ?vnhead=new_List && s.head=vnhead && vnhead.key=k && vnhead.next=vohead
```

Vorausgesetzt sind passende Structs und sichtbare Namen. Groß- und
Kleinschreibung bleiben wichtig: `S` und `s` sind unterschiedliche Namen.

| Schreibweise | Bedeutung im Vertrag |
| --- | --- |
| `s!=null` | Der Zeiger ist nicht null. |
| `s.head=?vohead` | Besitz am Feld; sein Wert wird als `vohead` gebunden. |
| `s.head=vnhead` | Besitz am Feld; sein Wert ist `vnhead`. |
| `vnhead.key=k` | Besitz am Feld `key` mit dem Wert `k`. |
| `result=vovalue` | Der Rückgabewert ist gleich `vovalue`. |
| `?vnhead=new_List` | Logischer Objektname mit einem Allokationsblock für `List`. |

`=` ist hier keine ausführbare Zuweisung. Bei einem Feld beschreibt es einen
Points-to-Chunk, bei normalen Werten einen Gleichheitsvergleich.
`&&` verbindet die Aussagen; im erzeugten VeriFast-Code werden Speicherrechte
mit `&*&` kombiniert. Die internen Initialisierungsflags werden mitgeführt.
Ein mit `=` beschriebenes Feld muss ein gesetztes Initialisierungsflag besitzen;
die Beispiele setzen die relevanten Felder deshalb ausdrücklich.

Ein logischer Name wird mit `?` genau einmal eingeführt und danach ohne `?`
verwendet. Namen aus der Vorbedingung gelten auch in der Nachbedingung.
Direkt an Speicherstellen gebundene Namen sind zusätzlich in Beweisannotationen
des Funktionsrumpfs verfügbar, nicht im ausführbaren Programmcode.
Reine Objektaliasnamen bleiben zunächst auf Funktionsverträge beschränkt.
Nachbedingungen anderer Funktionen teilen ihre logischen Namen nicht.

`new_List` führt keine Allokation aus. Es beschreibt einen vorhandenen
Allokationsblock des Typs `List`, nicht die vollständige Knotenliste und auch
nicht automatisch, dass der Speicher erst in diesem Aufruf angelegt wurde.
Deshalb kann etwa `vohead=new_List` in einer Vorbedingung stehen. Ein neuer
logischer Objektname braucht eine Bindungsstelle, etwa `s.head=vnhead` oder
`result=vnhead`. Der Generator ordnet die Aussagen für VeriFast passend an.

## Speicherrechte

Die kompakten Verträge sind explizite Verträge. Die bisherige automatische
Parameter-Ownership wird nicht zusätzlich eingefügt. Angegebene Rechte,
die in der Nachbedingung weitergegeben werden, bleiben erhalten.
Angegebene Objektrechte, die nicht weitergegeben werden, behandelt der Generator
beim Funktionsausgang mit `leak`. Das betrifft etwa den entfernten Knoten in `pop`
und das leere Stack-Objekt in `dispose`. Die Rechte an globalen Variablen selbst
werden erhalten; ihre alten und neuen Zeigerwerte werden getrennt gebunden.

Das gibt keinen echten Speicher frei. Zusätzliche lokale Allokationen werden
nicht pauschal versteckt: Ihre Rechte müssen ebenfalls behandelt werden.
Die VeriFast-Leak-Prüfung bleibt aktiv. Diese Variante beweist ausdrücklich
keine Speicherleckfreiheit des ausgeführten C-Programms.

## Beispiele und Prüfung

- [Stack mit Stack-Objekt](../examples/verifast/valid_stack_compact.pseudo2)
- [Stack mit globalem Kopfzeiger](../examples/verifast/valid_stack_compact_global.pseudo2)

Beide Beispiele geben `30`, `20`, `10` aus. Die Tests prüfen Parser, Validator,
Pretty-Print, JavaScript, natives C sowie die C-Verifikation mit VeriFast.
Gegenproben ändern Feldwerte und Rückgaben, entfernen benötigte Rechte und
verwenden unbekannte Structs, Felder oder logische Namen.

In der Workbench den Generator **Direct C (native, VeriFast)** auswählen.
Runtime-C verwendet ein anderes Speichermodell und lehnt diese Vertragsform
mit einer gezielten Meldung ab. Der Offline-Editor kann die Beispiele validieren
und als JavaScript ausführen; VeriFast läuft weiterhin über CLI oder Workbench.
Globale C-Variablen verwenden VeriFasts Modulinitialisierung. Für diese Programme
normalisieren CLI und Workbench den C-Dateistamm, etwa `ps2_module_stack_direct.c`
statt `stack.direct.c`. Der Präfix verhindert Namenskonflikte mit C-Funktionen
wie `main`; Satzzeichen sind in diesen Modulnamen ebenfalls nicht erlaubt.
Bei direkter Verwendung der Generator-API `directCFileName(program, dateiname)`
aufrufen und diesen Namen auch als `moduleName` übergeben und beim Speichern verwenden.

## Grenzen und Kompatibilität

Die erste kompakte Form unterstützt konjunktive Funktionsverträge für Zahlen,
boolesche Werte und Struct-Zeiger. Array- und String-Inhaltsverträge, ODER,
Negation und bedingte Ausdrücke
werden damit noch nicht kombiniert. Neue Bindungen gehören nur in `requires`
und `ensures`. Für Feldbeziehungen lassen sich Zwischenwerte explizit binden.
Unbekannte oder nicht bindbare Namen werden nicht stillschweigend angenommen.
Die bisherige Ableitung der Parametertypen aus Aufrufstellen bleibt erhalten;
die neue Schreibweise führt keine expliziten Parametertypen ein.
String-Inhaltsverträge verwenden weiterhin das bisherige Modell und `==`;
die neue Form ersetzt Inhaltsgleichheit nicht durch C-Zeigervergleiche.

Bestehende Annotationen mit `==`, `&*&` oder nativen Strings bleiben gültig.
Innerhalb einer Funktion werden kompakte Verträge nicht mit nativen
Annotationsstrings gemischt. Normale Variablennamen mit `new_` bleiben im
Programmcode möglich; in Annotationen ist der Präfix für Allokationsbeschreibungen
reserviert. Passende `new_<Structname>`-Vorschläge erscheinen nur bei aktivierter
VeriFast-Vervollständigung.
