# Zahlengrenzen und Overflow

Seit Pseudo2 0.16.0 gibt es zwei feste Konstanten vom Typ `num`:

| Konstante | Wert |
| --- | --- |
| `MAX_Number` | größte endliche Zahl, ungefähr `1,7976931348623157 × 10^308` |
| `Min_Number` | kleinste endliche Zahl, ungefähr `-1,7976931348623157 × 10^308` |

`Min_Number` ist der negative Gegenwert von `MAX_Number`, nicht die kleinste
positive Zahl. Die Namen können nicht neu definiert oder überschrieben werden.

```pseudo2
var maximum = MAX_Number
print maximum > 0               // true
print Min_Number == -maximum    // true
print maximum * 2               // undef
print maximum + maximum         // undef
print maximum + 1 == maximum    // true: Rundung, kein Overflow
```

## Ausführung und Genauigkeit

Das bisherige Zahlenmodell bleibt erhalten: `num` verwendet binäre
64-Bit-Gleitkommazahlen. Nicht endliche Ergebnisse werden `undef`, auch bei
Division durch null, Potenzen und zusammengesetzten Zuweisungen. Ein zu großes
Zahlenliteral wird ebenfalls `undef`. Sehr kleine Ergebnisse können zu null
gerundet werden; das ist kein Overflow.

Die Konstanten beschreiben den Wertebereich, nicht die Genauigkeit. Nicht jede
Ganzzahl in diesem Bereich ist exakt darstellbar. Oberhalb von `2^53 - 1` können
verschiedene Ganzzahlen denselben Wert ergeben. Auch `MAX_Number + 1` bleibt
wegen der Rundung unverändert. Es gibt keine automatische Ganzzahlarithmetik
mit beliebig vielen Stellen.

Die Konstanten funktionieren in JavaScript, im Webbundle, in VPL sowie in
Debugger-Watches und Haltepunktbedingungen. Arrays und Struct-Felder können sie
wie andere `num`-Werte speichern. Die Konstanten sind auch in Annotationen
syntaktisch erlaubt; daraus folgt noch keine Unterstützung durch jeden Beweismodus.

## C und VeriFast

Ausführbares **Runtime-C** verwendet `double`, `DBL_MAX` und die vorhandene
Normalisierung zu `undef`. Große endliche Literale werden nicht mehr über
einen C-`int` abgeschnitten. Das setzt den üblichen 64-Bit-Gleitkommabereich
der verwendeten C-Plattform voraus.
Arrayindizes werden vor der Umwandlung nach C-`int` auf ihren gültigen Bereich
geprüft. Ein großer `num`-Wert ist deshalb noch kein zulässiger Arrayindex.

**C-Direkt** hat noch kein vollständiges optionales Gleitkommawertmodell.
Die Konstanten werden dort deshalb mit einer verständlichen Fehlermeldung
abgelehnt. Das gilt auch für die bisherigen **Runtime-C-Verträge**: Deren
abstrakte Zahlenarithmetik beweist keine endlichen Gleitkommagrenzen, Rundung
oder Overflow nach `undef`. Diese Eigenschaften benötigen ein eigenes
Verifikationsmodell. Es wird kein erfolgreicher Beweis dafür vorgetäuscht.

`INT_MIN` und `INT_MAX` bleiben die Grenzen des bisherigen nativen
VeriFast-Ganzzahlmodells. Dessen Overflow-Prüfung bleibt eingeschaltet.
Ein nicht passendes ausführbares Zahlenliteral wird bei der Erzeugung
abgelehnt, statt unbemerkt auf einen anderen Wert abgebildet zu werden.
