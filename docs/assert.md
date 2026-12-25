# Assertions

Ab Version 0.15.0 prüft `assert` einen booleschen Ausdruck. Äußere Klammern
sind nicht erforderlich:

```pseudo2
func seven()
    return 7

assert seven()==7
assert (seven()==7)
```

Der Ausdruck wird genau einmal ausgewertet. Ist das Ergebnis nicht `true`,
wirft JavaScript eine Exception namens `AssertionError` mit der Pseudo2-Zeile.
Die Ausführung wird an dieser Stelle beendet. Ein `undef`-Wert besteht die
Prüfung ebenfalls nicht. Zahlen und Strings sind keine booleschen Bedingungen.

## C und VeriFast

Beide C-Generatoren werten den Ausdruck in normalem C aus und prüfen den
ermittelten Wert mit `//@ assert ...;`. Dadurch sind auch Funktionsaufrufe und
ihre Seiteneffekte erlaubt. Für den Beweis eines Aufrufergebnisses braucht
VeriFast einen passenden Funktionsvertrag:

```pseudo2
@ensures result==7
func seven()
    return 7

assert seven()==7
```

Eine falsche oder nicht beweisbare Assertion lässt die Verifikation scheitern.
Im kompilierten C ist die VeriFast-Assertion ein Kommentar, kein Laufzeitabbruch.
Die Auswertung des Ausdrucks und ihre Seiteneffekte bleiben jedoch erhalten.

## Unterschied zu @assert

`@assert` beziehungsweise `//@ assert` bleiben reine Beweisannotationen.
Sie führen in JavaScript keine Prüfung aus. Ein normales `assert` verwendet
die Pseudo2-Ausdrucksgrammatik, nicht die erweiterte VeriFast-Syntax.
