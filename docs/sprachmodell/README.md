# Null, Undef und Arrayparameter

## Fehlende Werte

`null` bezeichnet eine fehlende Structreferenz. `undef` bezeichnet einen nicht
definierten Wert eines primitiven Typs. Ein Array selbst darf nicht `undef` sein.
Beide Werte sind
verschieden. Der bei einer Variablendeklaration bestimmte Typ bleibt erhalten.

```pseudo2
struct Edge
    num v
    Edge next

var edge = null as Edge
var number = undef as num
var active = undef as bool
var label = undef as string
var values[4] = undef as num

number = 7
edge = new Edge
print edge.v == undef
print edge.next == null
```

Beim Anlegen eines Structs erhalten primitive Felder `undef`.
Structreferenzfelder erhalten `null`. Arrayfelder erhalten ein nichtleeres Array
mit genau einem Element: `num[]`, `bool[]` und `string[]` beginnen mit `[undef]`,
Struct-Arrays mit `[null]`. Mehrdimensionale Felder enthalten auf jeder Ebene
ein Element. Jedes neue Objekt bekommt dabei eigene Arrays.

`var a = undef`, `undef as Edge`, `undef as num[]` und `number = null` werden abgelehnt.
Für ein Array mit fehlenden Structreferenzen ist `var E[6] = null as Edge` richtig.
Für noch nicht gesetzte Zahlen ist `var A[6] = undef as num` möglich.
Eine Funktion, die ausdrücklich einen undefinierten Wert zurückgibt, schreibt
beispielsweise `return undef as num`.

Division und Modulo durch null sowie nicht endliche Rechenergebnisse ergeben
`undef`. Weitere Rechnungen mit `undef` ergeben ebenfalls `undef`.
`value == undef` und `value != undef` prüfen, ob ein Wert definiert ist.
Ordnungsvergleiche und Bedingungen verlangen dagegen definierte Werte:
`if active` mit `active = undef as bool` meldet einen Laufzeitfehler und wird
nicht stillschweigend wie `false` behandelt.

Im Pseudo2-Programm heißt der Wert `undef`. Das ältere `undefined` bleibt als
Spezifikationsausdruck in VeriFast-Annotationen erhalten. Die JavaScript-
Implementierung verwendet intern weiterhin den JavaScript-Wert `undefined`.
Die Editoranzeige und die einfache Ausgabe zeigen dafür `undef`.

## Arrayparameter

```pseudo2
func first(A[1..n])
    return A[1]

var A = [7, 9]
print first(A)
```

`A[1..n]` verlangt `n >= 1`. Seit Version 0.12.0 gilt diese Mindestlänge für
jedes Array. `[]`, `A = undef` und `var empty[0] = 0` sind nicht zulässig.
Das gilt auch für Teilarrays und Rückgaben. Dynamische Größen müssen positive
Ganzzahlen sein und werden vor dem Anlegen geprüft. Einzelne primitive Elemente
dürfen fehlen: `A[1] = undef` ist bei einem Zahlenarray erlaubt.
Bei einem Struct-Array wird stattdessen `A[1] = null` verwendet.

## C-Generatoren

JavaScript und Runtime-C unterstützen die beschriebenen undef-Werte. Runtime-C
verwendet dazu den Werttyp `PS2_UNDEFINED`. Seine VeriFast-Verträge modellieren
unter anderem explizite undef-Werte, primitive Feldvorgaben und Division durch
null. Diese abstrakten Verträge ersetzen keinen vollständigen Beweis der
C-Runtime oder ihres Gleitkommaverhaltens.
Für abgesicherte Division-/Modulo-Verträge einschließlich `/=` wird der bereits
von VeriFast mitgelieferte Z3-Beweiser im erzeugten C-Code ausgewählt.

C-Direkt hat weiterhin eine Einschränkung: Native C-Skalare besitzen keinen
allgemeinen undef-Wert. Primitive Structfelder haben bereits ein separates
Statusflag. Ihre Ausgabe und direkte Vergleiche wie `node.key == undef`
verwenden dieses Flag. Allgemeine `undef`-Variablen und -Rückgaben werden bei
der Generierung ausdrücklich abgelehnt. Nicht endliche Ergebnisse im
ausführbaren Zahlenmodell melden ebenfalls die fehlende Unterstützung,
statt `0`, `NULL` oder eine normale Zahl vorzutäuschen.

Automatische Anfangswerte von Arrayfeldern sind in JavaScript und Runtime-C
ausführbar. Im C-Direkt-Modus müssen Arrayfelder vor ihrer Verwendung mit einem
konkreten, nichtleeren Array gesetzt werden. Andernfalls meldet die Ausführung
das noch fehlende Wertmodell. Der native Generator ersetzt die fehlenden
Elemente nicht stillschweigend durch `0` oder ein leeres Array.
Im abstrakten Runtime-C-Verifikationsmodell ist für Zugriffe auf automatische
Arrayfeld-Anfangswerte noch kein vollständiger Kind-Ownership-Vertrag vorhanden.
Für solche Beweise muss das Feld zunächst mit einem expliziten Array gesetzt werden.

Das Statusflag wird noch nicht allgemein durch lokale Variablen, Parameter
und Rückgaben weitergegeben. Deshalb darf etwa das Kopieren eines noch nicht
gesetzten Felds in eine native C-Variable nicht als vollständige Umsetzung
der undef-Semantik betrachtet werden. Für solche Programme ist JavaScript
oder Runtime-C zu verwenden. Die native VeriFast-Verifikation von Division
und Potenzen bleibt außerdem bis zu einem passenden Gleitkommamodell begrenzt.

## Verknüpfter Stack

Für einen Stack mit einem expliziten Stack-Objekt gibt es seit Version 0.13.0
zusätzlich das [geprüfte leak-Beispiel](../../examples/verifast/valid_stack_leak.pseudo2).
Es verwendet die unten beschriebenen nativen Struct-Verträge und ist nicht mit
dem folgenden Beispiel mit globalem Kopfzeiger zu verwechseln.

[stack.pseudo2](stack.pseudo2) zeigt einen Stack mit globalem Kopfzeiger `L`.
Das Programm läuft in JavaScript, Runtime-C und C-Direkt und gibt `9`, `5`,
`true` aus. Die leere Liste beginnt mit `var L = null as evlElem`.
`var L = new evlElem` gefolgt von `L = null` funktioniert ebenfalls, erzeugt
aber zuerst einen nicht benötigten Knoten.

Die automatische VeriFast-Verifikation des erzeugten C-Direkt-Codes ist damit
noch nicht vollständig. Sie scheitert derzeit in `push` bei `p->next = L` mit:

```text
No matching points-to chunk: pointer(L, _)
```

Der Zeigerwert allein reicht für den Beweis nicht. VeriFast braucht Besitz
an der globalen Variablen `L`, an den Feldern aller erreichbaren Knoten und
an jedem zugehörigen Allokationsblock. Ein Heap-Chunk ist dabei eine
Zugriffsberechtigung, nicht nur die Aussage, welchen Wert ein Feld hat.

[stack_heap.c](stack_heap.c) ist ein gesonderter, handannotierter C-Beweis für
ganzzahlige Schlüssel. Er ist **nicht** die Ausgabe des Generators. Das
Prädikat `nodes(p, values)` fasst die Felder, den Allokationsblock und den
Rest der Liste zusammen. `stack(values)` ergänzt die Berechtigung für `L`.
`open` legt diese Berechtigungen frei; `close` fasst sie wieder zusammen.
Die Verträge von `push`, `pop` und `empty` erhalten beziehungsweise übertragen
den gesamten Stackbesitz. Der Beweis gibt entfernte Knoten mit `free` frei;
das Pseudo2-Beispiel enthält keine entsprechende explizite Freigabeanweisung.

Prüfen mit der mitgelieferten VeriFast-Version:

```powershell
./verifast-26.01/bin/verifast.exe -c ./docs/sprachmodell/stack_heap.c
```

Ergebnis mit VeriFast 26.01: keine Fehler, 36 verifizierte Anweisungen.
Für einen automatisch erzeugten vollständigen Stack-Beweis fehlen insbesondere
das rekursive Besitzprädikat und dessen Weitergabe über globale Zustandsänderungen.

## Native Struct-Verträge

[valid_stack_leak.pseudo2](../../examples/verifast/valid_stack_leak.pseudo2)
überträgt die Stack-Operationen mit `createStack`, `createNode`, `push`, `pop`
und `dispose` nach Pseudo2. Ausgabe: `30`, `20`, `10`. Es gibt kein `free` in
Pseudo2 und auch keinen `free`-Aufruf im erzeugten C-Code dieses Beispiels.

Der C-Direkt-Generator erzeugt für diesen Vertragsmodus pro Struct ein präzises
VeriFast-Prädikat `ps2_owned_<C-Structname>`. Die Argumente nach dem Zeiger geben
die direkten Feldwerte in Deklarationsreihenfolge an. Beispielsweise bedeutet
`ps2_owned_Node(p, value, next)`: Die Felder des Knotens sind initialisiert,
haben diese Werte, und der zugehörige Allokationsblock ist vorhanden. Die
internen Initialisierungsflags sind im Prädikat enthalten.

Native VeriFast-Syntax wird bereits als Annotationsstring unterstützt:

```pseudo2
//@ requires "ps2_owned_Stack(s, ?head) &*& ps2_owned_Node(head, ?value, ?next)"
//@ ensures "ps2_owned_Stack(s, next) &*& result == value"
```

Sobald ein Funktionsvertrag ein `ps2_owned_`-Prädikat verwendet, müssen sowohl
`requires` als auch `ensures` vollständig als native Annotationsstrings
angegeben werden. Für diese Funktion wird kein zusätzlicher automatischer
Heap-Vertrag und kein automatisches Scope-Ende-`leak` ergänzt. Dadurch werden
Rechte weder doppelt verlangt noch vorzeitig aufgegeben. Reine native
`"true"`-Verträge ohne Besitzprädikat behalten das bisherige automatische
Verhalten. Namen mit dem Präfix `ps2_owned_` sind für erzeugte Prädikate reserviert.
Das Hauptprogramm verwendet ebenfalls expliziten Heapbesitz, sobald solche
Verträge oder entsprechende native Top-Level-Annotationen vorkommen. Es fügt
dann weder ein automatisches Scope-Ende-`leak` noch ein zusätzliches `free` ein.
Auch dort müssen verbleibende Rechte durch Verträge oder explizite Annotationen
behandelt werden. Sonst bleibt die Leak-Prüfung wirksam.

Das Beispiel behandelt die beiden früheren Freigabestellen ausdrücklich:

- `push` übergibt den neuen Knoten vollständig an den Aufrufer. Hier darf kein
  `leak` stehen, weil später noch auf diesen Knoten zugegriffen wird.
- `pop` entfernt den obersten Knoten, erhält den restlichen Stack und verwendet
  `//@ leak "ps2_owned_Node(h, value, next)"` anstelle von `free(h)`.
- `dispose` verlangt in dieser Variante einen leeren Stack und verwendet
  `//@ leak "ps2_owned_Stack(s, 0)"` anstelle von `free(s)`.

`open` und `close` legen die Feldrechte frei beziehungsweise bündeln sie wieder.
`leak` erlaubt VeriFast, den Nachweis der späteren Freigabe aufzugeben; es führt
keine Laufzeitaktion aus. Nach `dispose` stehen keine vollen Rechte mehr für
weitere verifizierte Änderungen am Stack bereit. In der JavaScript-Ausführung
werden die Annotationen nicht als Laufzeitprüfungen ausgeführt.

Grenzen: Das Prädikat umfasst nur die direkten Felder und den eigenen
Allokationsblock, nicht automatisch die Objekte hinter `next` oder die Inhalte
eines Arrayfelds. Die Knoten bleiben im Beispiel einzeln im Besitz des Aufrufers.
Deshalb sind mehrere `push`- und `pop`-Aufrufe beweisbar, ohne ein beliebiges
rekursives Listenprädikat zu erzeugen. Das ist kein allgemeiner Beweis für
beliebige Listenalgorithmen oder globale, zyklische Datenstrukturen. Native
Strings werden erst von VeriFast geprüft, nicht vollständig vom Pseudo2-Validator.
Typen werden weiterhin aus ausführbarem Pseudo2 und Aufrufstellen abgeleitet;
native Annotationsstrings liefern keine Pseudo2-Typinformationen.
Die Annotationen dieses Beispiels sind für C-Direkt, nicht für das Runtime-C-Modell.

Ergebnis: verifizierte Stack-Operationen **ohne Nachweis der Speicherleckfreiheit**.
Der Speicher der mit `leak` behandelten Objekte wird im C-Programm nicht
zurückgegeben. Für längere Läufe kann er sich daher ansammeln.

Die automatisierten Tests prüfen beide C-Direkt-Varianten mit VeriFast, die
JavaScript- und C-Ausführung sowie Gegenproben: fehlende `leak`-Anweisungen,
falsche Ergebnisse, Benutzung nach `dispose`, nicht initialisierte Felder und
das Verwerfen eines nichtleeren Stacks müssen weiterhin scheitern.
