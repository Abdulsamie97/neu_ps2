# Pseudo2-Portierungen nach Themen

Generiert aus `manifest.json`. Die Beweisangaben beziehen sich auf das gesamte erzeugte C-Direkt-Programm, nicht nur auf einzelne Funktionen.

## 01-grundlagen

### Zähler und gemeinsame Referenzen

[01-grundlagen/counter.pseudo2](01-grundlagen/counter.pseudo2)

Zähler anlegen, erhöhen und Werte vertauschen. Eine zweite Referenz zeigt Änderungen am selben Objekt.

**Beweis offen.** Die Funktionen haben native Verträge. Der gesamte C-Direkt-Nachweis scheitert noch an der Freigabe zurückgegebener Objekte in main.

Beweiser: Redux.

C-Quellen:
- [examples/counter.c](../verifast-26.01/examples/counter.c)
- [examples/counter_with_pred.c](../verifast-26.01/examples/counter_with_pred.c)
- [examples/counter_with_pred_auto.c](../verifast-26.01/examples/counter_with_pred_auto.c)

Erwartete Ausgabe:

```text
5
1
```

### Konto mit Überziehungslimit

[01-grundlagen/konto-mit-limit.pseudo2](01-grundlagen/konto-mit-limit.pseudo2)

Einzahlen und begrenzt abheben. Ein zu großer Abhebungswunsch wird auf den verfügbaren Betrag gekürzt.

**Beweis offen.** Der Besitzbeweis mit dem C-Prädikat account fehlt. Für die ganzzahlige Verifikation fehlen außerdem Grenzen für Rechenoperationen.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/limit.c](../verifast-26.01/tutorial_solutions/limit.c)
- [tutorial_solutions/pred.c](../verifast-26.01/tutorial_solutions/pred.c)

Erwartete Ausgabe:

```text
50
150
250
-100
```

### Kontostand setzen und erhöhen

[01-grundlagen/konto.pseudo2](01-grundlagen/konto.pseudo2)

Ein Konto wird angelegt, sein Stand gesetzt und um einen Betrag erhöht. Pseudo2 besitzt keine ausdrückliche free-Anweisung.

**Beweis offen.** Die Bereichsvoraussetzung für die Einzahlung ist enthalten. Im erzeugten main bleibt der C-Direkt-Freigabenachweis offen.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/account.c](../verifast-26.01/tutorial_solutions/account.c)
- [tutorial_solutions/deposit.c](../verifast-26.01/tutorial_solutions/deposit.c)

Erwartete Ausgabe:

```text
25
```

### Koordinaten vertauschen

[01-grundlagen/punkt-spiegeln.pseudo2](01-grundlagen/punkt-spiegeln.pseudo2)

Die beiden Koordinaten eines Punktes werden über eine Zwischenvariable vertauscht.

**Speicher-/Bereichsnachweis verifiziert.** VeriFast bestätigt die erzeugten Speicherzugriffe und Rechenschritte. Ein allgemeiner alter/neuer Koordinatenvertrag wird nicht behauptet.

Beweiser: Redux.

C-Quellen:
- [examples/swap.c](../verifast-26.01/examples/swap.c)

Erwartete Ausgabe:

```text
7
3
```

### Unabhängige Struct-Felder

[01-grundlagen/struct-felder.pseudo2](01-grundlagen/struct-felder.pseudo2)

Ein vereinfachtes Struct zeigt Feldzugriffe und prüft gesetzte Werte. C-spezifische Ganzzahlbreiten und Adressoperatoren sind nicht übernommen.

**Vertrag verifiziert.** Die Assertions über Zahl, Wahrheitswert und Text werden einschließlich der erzeugten Speicherzugriffe verifiziert. Dies ersetzt nicht den vollständigen C-Typtest.

Beweiser: Redux.

C-Quellen:
- [examples/struct_fields.c](../verifast-26.01/examples/struct_fields.c)
- [examples/close_struct_zero.c](../verifast-26.01/examples/close_struct_zero.c)

Erwartete Ausgabe:

```text
4
true
Eintrag
```

### Werte eines Structs kopieren

[01-grundlagen/struct-kopie.pseudo2](01-grundlagen/struct-kopie.pseudo2)

Feldweises Kopieren ersetzt die C-Wertzuweisung. Eine normale Pseudo2-Zuweisung würde nur die Referenz kopieren.

**Beweis offen.** Der Unterschied zwischen Kopie und Referenz wird ausgeführt. Der native Freigabenachweis für das zurückgegebene Objekt bleibt offen.

Beweiser: Redux.

C-Quellen:
- [examples/struct_assignment.c](../verifast-26.01/examples/struct_assignment.c)

Erwartete Ausgabe:

```text
3
99
```

### Veränderliche Zelle

[01-grundlagen/zelle.pseudo2](01-grundlagen/zelle.pseudo2)

Lesen, Setzen, Erhöhen und Vertauschen von Zellenwerten.

**Beweis offen.** Der Algorithmus läuft; der allgemeine native Vertrag benötigt noch Überlaufgrenzen und den Freigabenachweis.

Beweiser: Redux.

C-Quellen:
- [examples/cell.c](../verifast-26.01/examples/cell.c)

Erwartete Ausgabe:

```text
12
5
```

## 02-vertraege

### Addition mit Überlaufgrenzen

[02-vertraege/addition.pseudo2](02-vertraege/addition.pseudo2)

Die Vorbedingung schließt Über- und Unterlauf aus; die Nachbedingung beschreibt die Summe.

**Vertrag verifiziert.** Vorbedingung, Nachbedingung und Assertion werden mit eingeschalteter Overflow-Prüfung verifiziert.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/overflow.c](../verifast-26.01/tutorial_solutions/overflow.c)

Erwartete Ausgabe:

```text
42
```

### Absoluter Betrag

[02-vertraege/betrag.pseudo2](02-vertraege/betrag.pseudo2)

Der Betragsteil des C-Beispiels wird ohne goto als Fallunterscheidung geschrieben. INT_MIN ist als Eingabe ausgeschlossen.

**Vertrag verifiziert.** Verifiziert sind der nichtnegative Rückgabewert und sein genauer Zusammenhang mit der Eingabe. Andere goto-Beispiele derselben Datei sind nicht portiert.

Beweiser: Redux.

C-Quellen:
- [examples/goto.c](../verifast-26.01/examples/goto.c)

Erwartete Ausgabe:

```text
7
0
12
```

### Fallunterscheidung ohne switch

[02-vertraege/fallunterscheidung.pseudo2](02-vertraege/fallunterscheidung.pseudo2)

Die Funktion m wird durch if/else ausgedrückt. Die zusätzliche Fall-through-Funktion n gehört nicht zu dieser Portierung.

**Vertrag verifiziert.** Die Nachbedingung legt den Rückgabewert für alle Eingaben fest und wird vollständig verifiziert.

Beweiser: Redux.

C-Quellen:
- [examples/switch.c](../verifast-26.01/examples/switch.c)

Erwartete Ausgabe:

```text
3
2
2
3
```

### Nicht erhaltene Schleifeninvariante

[02-vertraege/falsche-invariante.pseudo2](02-vertraege/falsche-invariante.pseudo2)

Die Schleife erreicht Werte, die ihre angegebene Invariante verletzen.

**Erwarteter Verifikationsfehler.** VeriFast muss die Invariante zurückweisen; ein erfolgreicher Programmlauf ist kein Beweis.

Beweiser: Redux.

C-Quellen:
- [fail1.c](../verifast-26.01/fail1.c)

Erwartete Ausgabe:

```text
5
```

### Falsche Nachbedingung

[02-vertraege/falsche-nachbedingung.pseudo2](02-vertraege/falsche-nachbedingung.pseudo2)

Der Rückgabewert widerspricht absichtlich der Nachbedingung.

**Erwarteter Verifikationsfehler.** Die erwartete Zurückweisung prüft, dass eine falsche Nachbedingung nicht akzeptiert wird.

Beweiser: Redux.

C-Quellen:
- [fail.c](../verifast-26.01/fail.c)

Erwartete Ausgabe:

```text
1
```

### Gerade und ungerade Zahlen

[02-vertraege/gerade-ungerade.pseudo2](02-vertraege/gerade-ungerade.pseudo2)

Die Paritätsberechnung wird mit zwei gegenseitig rekursiven Funktionen ausgedrückt. Die C-Fassung zieht stattdessen jeweils zwei ab.

**Vertrag verifiziert.** Die genauen Paritätsnachbedingungen werden mit Z3 verifiziert. Der Restoperator ersetzt das C-Modell mit eigenen Fixpunkten; dessen Beweistext ist nicht unverändert übernommen.

Beweiser: Z3v4.5.

C-Quellen:
- [examples/mutually_recursive_fns_simple.c](../verifast-26.01/examples/mutually_recursive_fns_simple.c)

Erwartete Ausgabe:

```text
true
false
true
```

### Grenzen des C-Zahlentyps

[02-vertraege/grenzen.pseudo2](02-vertraege/grenzen.pseudo2)

Die Assertions beschreiben den Wertebereich nativer int-Parameter, nicht den gesamten JavaScript-Zahlenbereich.

**Vertrag verifiziert.** Die beiden Assertions gelten für alle nativen int-Eingaben. Das Prüfskript legt das 64-Bit-Zielsystem ausdrücklich fest.

Beweiser: Redux.

C-Quellen:
- [examples/limits.c](../verifast-26.01/examples/limits.c)

Erwartete Ausgabe:

```text
-1
2147483647
```

### Maximum zweier Zahlen

[02-vertraege/maximum.pseudo2](02-vertraege/maximum.pseudo2)

Die Maximumsfunktion des C-Beweismodells wird zu einer ausführbaren Funktion. Der vollständige Summe-Maximum-Beweis ist damit nicht ersetzt.

**Vertrag verifiziert.** Verifiziert sind die beiden oberen Schranken und dass das Ergebnis eine der Eingaben ist.

Beweiser: Redux.

C-Quellen:
- [examples/vstte2010/problem1.c](../verifast-26.01/examples/vstte2010/problem1.c)

Erwartete Ausgabe:

```text
7
7
5
```

### Zählschleife mit Invariante

[02-vertraege/schleifenzaehler.pseudo2](02-vertraege/schleifenzaehler.pseudo2)

Eine Zählschleife erhält eine Bereichsinvariante und die fallende Größe n-i. Andere Lemmas und verschachtelte Aufrufe der Originale fehlen.

**Vertrag verifiziert.** Verifiziert werden Invariante und Rückgabewert result == n. Daraus wird kein allgemeiner Terminierungsbeweis der C-Beispiele abgeleitet.

Beweiser: Redux.

C-Quellen:
- [examples/decreases.c](../verifast-26.01/examples/decreases.c)
- [examples/termination/simple_termination1.c](../verifast-26.01/examples/termination/simple_termination1.c)

Erwartete Ausgabe:

```text
0
5
```

### Nicht zurückkehrende Funktionen

[02-vertraege/abbruch.pseudo2](02-vertraege/abbruch.pseudo2)

throw ersetzt die externe nicht zurückkehrende C-Funktion. Die drei Proxyvarianten werden zu normalen Pseudo2-Funktionen; C-Speicherklassen und inline sind nicht nachgebildet.

**Vertrag verifiziert.** Die Nachbedingung false wird für jede Abbruchfunktion verifiziert. Der normale Beispielstart ruft sie nicht auf; eigene Tests prüfen den tatsächlichen Abbruch.

Beweiser: Redux.

C-Quellen:
- [examples/noreturn.c](../verifast-26.01/examples/noreturn.c)

Erwartete Ausgabe:

```text
bereit
```

### Ackermann-Rekursion

[02-vertraege/ackermann.pseudo2](02-vertraege/ackermann.pseudo2)

Die mathematischen Rekursionsfälle werden direkt ausgeführt. Der öffentliche Einstieg erlaubt nur m von 0 bis 3 und n von 0 bis 6. Die internen Schritte sind keine unabhängige sichere Schnittstelle für große Eingaben.

**Beweis offen.** Die Nachbedingung über das Wachstum ist angegeben. Die C-Beweise mit natürlichen Zahlen, Aufruferlaubnissen und lexikographischer Terminierung fehlen; außerdem ist die obere Ergebnisgrenze für rekursive Aufrufe noch nicht bewiesen.

Beweiser: Redux.

C-Quellen:
- [examples/termination/ackermann.c](../verifast-26.01/examples/termination/ackermann.c)

Erwartete Ausgabe:

```text
5
5
9
61
```

### Fall-through eines C-switch

[02-vertraege/fall-through.pseudo2](02-vertraege/fall-through.pseudo2)

Die Funktion n wird durch aufeinanderfolgende if-Anweisungen ersetzt. Bei Eingabe 1 wird auch der zweite Fall ausgeführt.

**Vertrag verifiziert.** Der genaue Rückgabewert sowie die Gleichheit der beiden lokalen Zustandswerte werden für alle Eingaben verifiziert.

Beweiser: Redux.

C-Quellen:
- [examples/switch.c](../verifast-26.01/examples/switch.c)

Erwartete Ausgabe:

```text
0
2
2
0
```

### Inkrement und Betrag zusammensetzen

[02-vertraege/inkrement-betrag.pseudo2](02-vertraege/inkrement-betrag.pseudo2)

Beide Rechenfunktionen und das ursprüngliche Beispielergebnis 9 sind übernommen. Zusätzliche Vorbedingungen schließen native Ganzzahlüberläufe aus.

**Vertrag verifiziert.** Beide exakten Nachbedingungen und die Assertion über das zusammengesetzte Ergebnis werden verifiziert.

Beweiser: Redux.

C-Quellen:
- [examples/tutorial/solutions/basics_solution.c](../verifast-26.01/examples/tutorial/solutions/basics_solution.c)
- [examples/tutorial/basics.c](../verifast-26.01/examples/tutorial/basics.c)

Erwartete Ausgabe:

```text
9
```

### Logische Fallunterscheidungen

[02-vertraege/logische-faelle.pseudo2](02-vertraege/logische-faelle.pseudo2)

Die fünf C-Fixpunkte isA, bothA, eitherA, allA und anyA werden ausführbare Funktionen. Zahlen vertreten die vier Konstruktoren A bis D; es wird kein neuer Enum-Typ eingeführt.

**Vertrag verifiziert.** Alle fünf Funktionen haben genaue boolesche Nachbedingungen, die VeriFast akzeptiert. Dies ist ein ausführbares Modell des Ghost-Codes, keine Erweiterung der Pseudo2-Beweissprache.

Beweiser: Redux.

C-Quellen:
- [examples/default_clause_test.c](../verifast-26.01/examples/default_clause_test.c)

Erwartete Ausgabe:

```text
true
false
false
true
true
false
true
false
```

### Wochentage im Kreis

[02-vertraege/wochentage.pseudo2](02-vertraege/wochentage.pseudo2)

next_day verwendet Zahlen von 0 bis 6 statt eines C-Enum-Typs. Die zusätzlichen C-Tests für Enum-Konstanten und ungültige Enum-Zuweisungen sind nicht portiert.

**Vertrag verifiziert.** Ergebnisbereich und genauer nächster Wochentag werden mit Z3 verifiziert; die Schleifeninvariante hält den erlaubten Eingabebereich ein.

Beweiser: Z3v4.5.

C-Quellen:
- [examples/enums.c](../verifast-26.01/examples/enums.c)

Erwartete Ausgabe:

```text
1
6
0
0
```

## 03-arrays

### Ein Array mit Nullen füllen

[03-arrays/array-fuellen.pseudo2](03-arrays/array-fuellen.pseudo2)

Die Funktion set_to_zero wird mit Indizes ab 1 ausgeführt.

**Speicher-/Bereichsnachweis verifiziert.** Bereichsinvariante und Arrayzugriffe sind verifiziert. Die quantifizierte C-Aussage über alle Nullwerte ist nicht als vollständiger Inhaltsbeweis übernommen.

Beweiser: Redux.

C-Quellen:
- [examples/forall.c](../verifast-26.01/examples/forall.c)

Erwartete Ausgabe:

```text
0
0
0
```

### Summe und Maximum eines Arrays

[03-arrays/array-summe-maximum.pseudo2](03-arrays/array-summe-maximum.pseudo2)

Ein Struct liefert Summe und Maximum nichtnegativer Werte gemeinsam zurück.

**Beweis offen.** Der vollständige C-Beweis braucht Summen-/Maximumsfunktionen über Listen und passende arithmetische Invarianten.

Beweiser: Redux.

C-Quellen:
- [examples/vstte2010/problem1.c](../verifast-26.01/examples/vstte2010/problem1.c)

Erwartete Ausgabe:

```text
17
8
true
```

### Array mit Student-Objekten

[03-arrays/array-von-structs.pseudo2](03-arrays/array-von-structs.pseudo2)

Typisierte Nullwerte und einzelne Struct-Objekte ersetzen den zusammenhängenden C-Struct-Speicher. Feste Daten ersetzen die Eingabe.

**Beweis offen.** Für den Durchlauf fehlt dem nativen Modell ein Besitznachweis für die Objekte innerhalb des Arrays.

Beweiser: Redux.

C-Quellen:
- [examples/array_of_struct.c](../verifast-26.01/examples/array_of_struct.c)
- [tutorial_solutions/students.c](../verifast-26.01/tutorial_solutions/students.c)

Erwartete Ausgabe:

```text
Ada
20
Linus
22
```

### Wachsende Arrayliste

[03-arrays/dynamische-liste.pseudo2](03-arrays/dynamische-liste.pseudo2)

Kapazität vergrößern, Werte kopieren und Einträge verschieben. Indizes beginnen bei 1; gespeichert werden Zahlen.

**Beweis offen.** Der allgemeine Nachweis benötigt Kapazitätsgrenzen und ein Listenmodell für die Arrayinhalte.

Beweiser: Redux.

C-Quellen:
- [examples/arraylist.c](../verifast-26.01/examples/arraylist.c)

Erwartete Ausgabe:

```text
20
30
50
60
70
5
```

### Längstes gemeinsames Präfix zweier Teilfolgen

[03-arrays/gemeinsames-praefix.pseudo2](03-arrays/gemeinsames-praefix.pseudo2)

Zwei Startpositionen im selben Array werden bis zur ersten Abweichung verglichen.

**Beweis offen.** Bereichsverträge und Invariante sind enthalten. Das aktuelle C-Direkt-Modell erhält den unveränderten Arrayinhalt über die Schleife noch nicht im benötigten Vertrag.

Beweiser: Redux.

C-Quellen:
- [examples/fm2012/problem1.c](../verifast-26.01/examples/fm2012/problem1.c)
- [examples/fm2012/problem1-alternative.c](../verifast-26.01/examples/fm2012/problem1-alternative.c)
- [examples/fm2012/problem1-alternative2.c](../verifast-26.01/examples/fm2012/problem1-alternative2.c)
- [examples/fm2012/problem1-split.c](../verifast-26.01/examples/fm2012/problem1-split.c)

Erwartete Ausgabe:

```text
2
4
0
```

### Inverse Permutation

[03-arrays/permutation-invertieren.pseudo2](03-arrays/permutation-invertieren.pseudo2)

Die Werte 1 bis n werden auf ihre Positionen abgebildet. Bereich und doppelte Werte werden vor dem Schreiben geprüft.

**Beweis offen.** Die C-Beweise mit quantifizierten Eigenschaften von Permutationen sind nicht übernommen.

Beweiser: Redux.

C-Quellen:
- [examples/inverse.c](../verifast-26.01/examples/inverse.c)
- [examples/vstte2010/problem2.c](../verifast-26.01/examples/vstte2010/problem2.c)

Erwartete Ausgabe:

```text
2
4
1
3
```

## 04-sortieren-suchen

### Insertion Sort auf einer Liste

[04-sortieren-suchen/insertion-sort-liste.pseudo2](04-sortieren-suchen/insertion-sort-liste.pseudo2)

Vorhandene Knoten werden in eine sortierte Liste eingefügt. Der C-Vergleichsfunktionszeiger wird durch Zahlenvergleich ersetzt.

**Beweis offen.** Sortiertheit und Knotenbesitz benötigen rekursive Prädikate, die Pseudo2 noch nicht deklarieren kann.

Beweiser: Redux.

C-Quellen:
- [examples/insertion_sort.c](../verifast-26.01/examples/insertion_sort.c)

Erwartete Ausgabe:

```text
1
1
2
3
```

### Merge Sort und binäre Suche

[04-sortieren-suchen/mergesort-binaersuche.pseudo2](04-sortieren-suchen/mergesort-binaersuche.pseudo2)

Merge Sort verwendet ein Hilfsarray; die Suche liefert die erste passende Position oder n+1 hinter dem Array.

**Vertragsmodus nicht unterstützt.** Der ausführbare C-Direkt-Modus unterstützt die Division. Der native Vertragsmodus lehnt das benötigte Rational-/Gleitkommamodell derzeit ab.

Beweiser: Redux.

C-Quellen:
- [examples/mergesort_and_binarysearch.c](../verifast-26.01/examples/mergesort_and_binarysearch.c)

Erwartete Ausgabe:

```text
1
2
3
4
4
4
6
```

### Min-Heap

[04-sortieren-suchen/prioritaetswarteschlange.pseudo2](04-sortieren-suchen/prioritaetswarteschlange.pseudo2)

Einfügen und Entnehmen ordnen ein Array als Min-Heap. Die Ausgabe erfolgt nach aufsteigender Priorität.

**Vertragsmodus nicht unterstützt.** Die Elternindex-Division ist ausführbar, aber im nativen Vertragsmodus derzeit nicht darstellbar. Die C-Heapprädikate sind nicht portiert.

Beweiser: Redux.

C-Quellen:
- [examples/priorityqueue-forall_nth.c](../verifast-26.01/examples/priorityqueue-forall_nth.c)
- [examples/vacid-0/Problem3.c](../verifast-26.01/examples/vacid-0/Problem3.c)

Erwartete Ausgabe:

```text
1
1
3
5
```

### Quicksort

[04-sortieren-suchen/quicksort.pseudo2](04-sortieren-suchen/quicksort.pseudo2)

Das letzte Element dient als Pivot; die beiden Teilbereiche werden rekursiv sortiert.

**Beweis offen.** Für den vollständigen Beweis fehlen Bereichsinvarianten, Sortiertheit und der Nachweis, dass keine Werte verloren gehen.

Beweiser: Redux.

C-Quellen:
- [examples/quicksort.c](../verifast-26.01/examples/quicksort.c)

Erwartete Ausgabe:

```text
-2
0
1
3
5
5
```

## 05-listen-stapel

### Listenwerte abbilden und über Positionen lesen

[05-listen-stapel/indexzugriff-abbilden.pseudo2](05-listen-stapel/indexzugriff-abbilden.pseudo2)

Die Abbildung wird auf plusOne spezialisiert. Der rekursive Zugriff beginnt bei 1 statt 0; ungültige Positionen brechen ab. Die allgemeine C-Funktionszeigerschnittstelle entfällt.

**Beweis offen.** plusOne hat einen genauen Vertrag. Für den gesamten Listenlauf fehlen rekursive Besitzprädikate, Wertgrenzen aller Knoten und die C-Prädikatfamilien der Abbildung.

Beweiser: Redux.

C-Quellen:
- [examples/functions/functions.c](../verifast-26.01/examples/functions/functions.c)

Erwartete Ausgabe:

```text
11
6
```

### Listen paarweise addieren

[05-listen-stapel/listen-paarweise-addieren.pseudo2](05-listen-stapel/listen-paarweise-addieren.pseudo2)

Der Ghost-Fixpunkt sum wird zu einer ausführbaren Funktion auf verketteten Knoten. Die Ergebnislänge entspricht der kürzeren Eingabeliste; neue Knoten lassen die Eingaben unverändert.

**Beweis offen.** Die Gleichheiten über induktive Listen des C-Beweises können noch nicht als Pseudo2-Verträge formuliert werden. Auch der neue Laufzeit-Speichernachweis bleibt offen.

Beweiser: Redux.

C-Quellen:
- [examples/switch_expr_test.c](../verifast-26.01/examples/switch_expr_test.c)

Erwartete Ausgabe:

```text
11
22
33
true
```

### Zwei unabhängige Listeniteratoren

[05-listen-stapel/listeniteratoren.pseudo2](05-listen-stapel/listeniteratoren.pseudo2)

Listenaufbau und Iteratorfortschritt verwenden wie im C-Original einen Endknoten ohne Nutzwert. Jeder Iterator hat seine eigene Position. Während der Iteration darf die Liste nicht verändert werden; weitere Listenoperationen der C-Dateien sind nicht Bestandteil dieser Fassung.

**Beweis offen.** Die C-Beweise teilen Lesebesitz mit Fractional Permissions und Listenabschnitten auf. Diese Prädikate und Lemmas sind nicht übernommen.

Beweiser: Redux.

C-Quellen:
- [examples/iter.c](../verifast-26.01/examples/iter.c)
- [examples/iter_with_auto.c](../verifast-26.01/examples/iter_with_auto.c)

Erwartete Ausgabe:

```text
10
20
10
30
false
true
```

### Objektreferenzen auf einem Stapel

[05-listen-stapel/objektstapel.pseudo2](05-listen-stapel/objektstapel.pseudo2)

Der allgemeine void-Zeiger des C-Stapels wird auf Point-Referenzen spezialisiert. Die Zeigerumkehr bleibt erhalten. Pop und Ausgaben ergänzen die Beobachtung der Reihenfolge; der absichtliche abort am Ende des C-Beispiels entfällt.

**Beweis offen.** Die generischen C-Listenmodelle und der getrennte Besitz von Stapelknoten und Punktobjekten können noch nicht vollständig ausgedrückt werden.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/generics.c](../verifast-26.01/tutorial_solutions/generics.c)

Erwartete Ausgabe:

```text
true
10
0
true
0
10
```

### Vektoraddition auf einem Stapel

[05-listen-stapel/vektorrechner.pseudo2](05-listen-stapel/vektorrechner.pseudo2)

Vektoren werden abgelegt, addiert und entnommen. Ein Kreisradius begrenzt die Länge, wie im Prädikatkonstruktor-Beispiel. Feste Aufrufe ersetzen die interaktive Eingabe; der Radius ist zusätzlich auf 0 bis 1000 beschränkt.

**Beweis offen.** Das Laufzeit-Längenlimit ist geprüft. Die C-Prädikatkonstruktoren, foreach-Besitzmodelle und ein vollständiger arithmetischer Nachweis über alle Vektoren fehlen.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/foreach.c](../verifast-26.01/tutorial_solutions/foreach.c)
- [tutorial_solutions/predctors.c](../verifast-26.01/tutorial_solutions/predctors.c)

Erwartete Ausgabe:

```text
2
6
true
```

### Doppelt verkettete Liste

[05-listen-stapel/doppelt-verkettet.pseudo2](05-listen-stapel/doppelt-verkettet.pseudo2)

Anhängen und Entfernen passen Vorgänger, Nachfolger und Listenenden an. Entfernen setzt die Mitgliedschaft des Knotens voraus.

**Beweis offen.** Der gegenseitige Besitz von Knotenverbindungen ist im aktuellen Pseudo2-Vertragsmodell nicht vollständig beschrieben.

Beweiser: Redux.

C-Quellen:
- [examples/doubly_linked_list.c](../verifast-26.01/examples/doubly_linked_list.c)

Erwartete Ausgabe:

```text
30
10
true
```

### Listen filtern und abbilden

[05-listen-stapel/filtern-abbilden.pseudo2](05-listen-stapel/filtern-abbilden.pseudo2)

Ein bestimmter Wert wird entfernt, danach wird zu jedem Wert derselbe Betrag addiert. Allgemeine C-Funktionszeiger sind auf diese Operationen spezialisiert.

**Beweis offen.** Die C-Prädikatfamilien, Funktionszeigerverträge und rekursiven Knotenprädikate fehlen.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/filter.c](../verifast-26.01/tutorial_solutions/filter.c)
- [tutorial_solutions/byref.c](../verifast-26.01/tutorial_solutions/byref.c)
- [tutorial_solutions/family.c](../verifast-26.01/tutorial_solutions/family.c)
- [tutorial_solutions/family0.c](../verifast-26.01/tutorial_solutions/family0.c)
- [tutorial_solutions/map.c](../verifast-26.01/tutorial_solutions/map.c)

Erwartete Ausgabe:

```text
15
35
true
```

### Menge ohne doppelte Zahlen

[05-listen-stapel/menge.pseudo2](05-listen-stapel/menge.pseudo2)

Suchen und Einfügen einer Zahlenmenge. Allgemeine Zeigergleichheit und Vergleichsfunktionen sind nicht übernommen.

**Beweis offen.** Der C-Nachweis mit Listen- und Mengenmodellen ist noch nicht in Pseudo2 ausdrückbar.

Beweiser: Redux.

C-Quellen:
- [examples/set.c](../verifast-26.01/examples/set.c)
- [examples/contains.c](../verifast-26.01/examples/contains.c)

Erwartete Ausgabe:

```text
true
false
20
10
```

### Verkettete Schlüssel-Wert-Bindungen

[05-listen-stapel/schluesselwerte.pseudo2](05-listen-stapel/schluesselwerte.pseudo2)

Neue Bindungen verdecken ältere Einträge mit demselben Zahlenschlüssel. Die C-Mitgliedschaftssuche ist auf Zahlen spezialisiert; lookup ergänzt das Lesen eines zugeordneten Werts.

**Beweis offen.** Rekursive Eintragsprädikate und der allgemeine C-Funktionszeigerbeweis sind nicht übernommen.

Beweiser: Redux.

C-Quellen:
- [examples/equalsmap.c](../verifast-26.01/examples/equalsmap.c)

Erwartete Ausgabe:

```text
30
20
true
false
```

### Verketteter Stapel

[05-listen-stapel/stapel.pseudo2](05-listen-stapel/stapel.pseudo2)

Push, Pop, Leeren, rekursive Summe, Länge und mehrfaches Pop teilen dieselbe Knotenstruktur. Speicherfreigabe wird nicht als free-Anweisung nachgebildet.

**Beweis offen.** Die unterschiedlichen C-Beweisvarianten mit eigenen Knoten-, Listen- und Summenprädikaten können noch nicht vollständig übertragen werden.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/stack.c](../verifast-26.01/tutorial_solutions/stack.c)
- [tutorial_solutions/dispose.c](../verifast-26.01/tutorial_solutions/dispose.c)
- [tutorial_solutions/sum.c](../verifast-26.01/tutorial_solutions/sum.c)
- [tutorial_solutions/sum_full.c](../verifast-26.01/tutorial_solutions/sum_full.c)
- [tutorial_solutions/popn.c](../verifast-26.01/tutorial_solutions/popn.c)
- [tutorial_solutions/stack_tuerk.c](../verifast-26.01/tutorial_solutions/stack_tuerk.c)
- [tutorial_solutions/fixpoints.c](../verifast-26.01/tutorial_solutions/fixpoints.c)
- [tutorial_solutions/values.c](../verifast-26.01/tutorial_solutions/values.c)

Erwartete Ausgabe:

```text
60
3
30
true
true
```

### Listen umkehren und verbinden

[05-listen-stapel/umkehren-anhaengen.pseudo2](05-listen-stapel/umkehren-anhaengen.pseudo2)

Die vorhandenen Knoten werden neu verbunden, ohne Wertkopien anzulegen. Die Eingabelisten müssen zyklenfrei und voneinander getrennt sein.

**Beweis offen.** Der C-Beweis benötigt Listenabschnitte und Lemmas über deren Zusammensetzen.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/reverse.c](../verifast-26.01/tutorial_solutions/reverse.c)
- [tutorial_solutions/push_all.c](../verifast-26.01/tutorial_solutions/push_all.c)

Erwartete Ausgabe:

```text
10
20
30
40
true
```

## 06-warteschlangen

### Wiederverwendbarer Ringpuffer

[06-warteschlangen/ringpuffer.pseudo2](06-warteschlangen/ringpuffer.pseudo2)

Einreihen und Entnehmen verwenden nach Umläufen dieselben Arrayplätze erneut. Die Indizes beginnen bei 1.

**Beweis offen.** Der C-Beweis über geteilte Arrayabschnitte und die logische Reihenfolge des Pufferinhalts ist nicht übernommen.

Beweiser: Redux.

C-Quellen:
- [examples/vstte2012/problem3/problem3.c](../verifast-26.01/examples/vstte2012/problem3/problem3.c)
- [examples/vstte2012/problem3/problem3_alt.c](../verifast-26.01/examples/vstte2012/problem3/problem3_alt.c)

Erwartete Ausgabe:

```text
10
20
30
40
50
1
2
3
4
5
6
7
0
```

## 07-baeume

### Baum aus den Tiefen seiner Blätter

[07-baeume/baum-aus-blatttiefen.pseudo2](07-baeume/baum-aus-blatttiefen.pseudo2)

Ein Tiefenarray und ein Cursor ersetzen die veränderliche C-Liste. Ein Ergebnisobjekt ersetzt bool plus Ausgabezeiger. Ungültige Tiefen und nicht verbrauchte Eingaben werden zurückgewiesen; L und N zeigen Blätter und innere Knoten.

**Beweis offen.** Die C-Fixpunkte und die Soundness-/Vollständigkeitslemmas über Blattfolgen fehlen. Der native rekursive Besitz- und Arraynachweis ist ebenfalls offen.

Beweiser: Redux.

C-Quellen:
- [examples/vstte2012/problem4/treerec.c](../verifast-26.01/examples/vstte2012/problem4/treerec.c)

Erwartete Ausgabe:

```text
true
NLNNLLL
false
true
L
```

### Baumfaltungen und Fakultäten

[07-baeume/baumfaltungen.pseudo2](07-baeume/baumfaltungen.pseudo2)

Die sequenziellen Baumdurchläufe summieren oder multiplizieren Werte beziehungsweise summieren Fakultäten. Leere Teilbäume tragen bei sumFactorials wie im C-Original 1 bei. Feste Werte und kleine Tiefen ersetzen rand und den großen Beispielbaum; Threads und Funktionszeiger sind nicht nachgebildet. Fakultäten sind auf 0 bis 12 begrenzt.

**Beweis offen.** Die C-Baumprädikate, geteilten Leserechte, Callback-Verträge und Thread-Join-Beweise fehlen. Die Grenze einzelner Fakultäten ist kein allgemeiner Überlaufnachweis für jede Baumsumme oder jedes Produkt.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/threads0.c](../verifast-26.01/tutorial_solutions/threads0.c)
- [tutorial_solutions/threads.c](../verifast-26.01/tutorial_solutions/threads.c)
- [tutorial_solutions/fractions0.c](../verifast-26.01/tutorial_solutions/fractions0.c)
- [tutorial_solutions/fractions.c](../verifast-26.01/tutorial_solutions/fractions.c)
- [tutorial_solutions/precise.c](../verifast-26.01/tutorial_solutions/precise.c)

Erwartete Ausgabe:

```text
22
9
27
1
1
479001600
```

### Minimum aus einem Suchbaum entfernen

[07-baeume/suchbaum-minimum.pseudo2](07-baeume/suchbaum-minimum.pseudo2)

Iterative und rekursive Varianten entfernen den linkesten Knoten. Ein Ergebnisobjekt enthält Wert und neue Wurzel statt der beiden C-Ausgabezeiger. Die Eingabe muss ein geordneter, zyklenfreier Baum sein.

**Beweis offen.** Die C-Baummodelle, Sortiertheitslemmas und Beweise zum Wiederherstellen des Pfads sind noch nicht in Pseudo2 darstellbar. Der entfernte Knoten wird nicht durch ein eigenes free freigegeben.

Beweiser: Redux.

C-Quellen:
- [examples/fm2012/problem3.c](../verifast-26.01/examples/fm2012/problem3.c)
- [examples/fm2012/problem3-alternative.c](../verifast-26.01/examples/fm2012/problem3-alternative.c)

Erwartete Ausgabe:

```text
1
2
3
5
5
7
```

### Ausdrucksbaum auswerten

[07-baeume/ausdrucksbaum.pseudo2](07-baeume/ausdrucksbaum.pseudo2)

Ein gemeinsamer Struct-Typ ersetzt die C-Umwandlungen verschiedener Knotentypen. Unterstützt sind Zahl, Negation und Addition.

**Beweis offen.** Der rekursive Zusammenhang zwischen Knotenbesitz und mathematischem Ausdruckswert fehlt im nativen Modell.

Beweiser: Redux.

C-Quellen:
- [examples/expr.c](../verifast-26.01/examples/expr.c)

Erwartete Ausgabe:

```text
-7
```

### Schorr-Waite-Markierung

[07-baeume/schorr-waite.pseudo2](07-baeume/schorr-waite.pseudo2)

Die Zeigerumkehr des Originals markiert einen zunächst unmarkierten Baum und stellt seine Kanten wieder her. Ein leerer Baum ist erlaubt.

**Beweis offen.** Die rekursiven C-Prädikate für Baum und umgedrehten Pfad können in Pseudo2 noch nicht definiert werden.

Beweiser: Redux.

C-Quellen:
- [examples/schorr_waite.c](../verifast-26.01/examples/schorr_waite.c)

Erwartete Ausgabe:

```text
true
true
true
true
```

### Geordneter binärer Suchbaum

[07-baeume/suchbaum.pseudo2](07-baeume/suchbaum.pseudo2)

Einfügen, Suchen und Löschen einschließlich des Falls mit zwei Kindern. Doppelte Werte werden nicht erneut eingefügt.

**Beweis offen.** Baumprädikat, Sortiertheitsmodell und die C-Lemmas für Einfügen und Löschen sind noch nicht übertragbar.

Beweiser: Redux.

C-Quellen:
- [examples/sorted_bintree.c](../verifast-26.01/examples/sorted_bintree.c)

Erwartete Ausgabe:

```text
true
false
2
3
5
6
7
```

## 08-zeichen-arrays

### Runde Klammern rekursiv prüfen

[08-zeichen-arrays/klammern-pruefen.pseudo2](08-zeichen-arrays/klammern-pruefen.pseudo2)

Ein Zahlenarray und ein Cursor ersetzen stdin und den globalen Lesepuffer. 40 und 41 bedeuten öffnende und schließende Klammer. Der öffentliche Einstieg prüft zusätzlich, dass die gesamte Eingabe verbraucht wurde.

**Beweis offen.** Die C-I/O-Tokens und das rekursive brackets_io-Prädikat sind nicht übernommen. Ein nativer Bereichsnachweis für alle Cursorbewegungen bleibt ebenfalls offen.

Beweiser: Redux.

C-Quellen:
- [examples/io/matching_brackets/matching_brackets_checker.c](../verifast-26.01/examples/io/matching_brackets/matching_brackets_checker.c)

Erwartete Ausgabe:

```text
true
false
false
false
true
```

### Kopieren, Vergleichen und Nullterminierung

[08-zeichen-arrays/kopieren-vergleichen.pseudo2](08-zeichen-arrays/kopieren-vergleichen.pseudo2)

Zahlenarrays ersetzen Bytezeiger. Kopieren erwartet getrennte Arrays; 0 beendet die Zeichenfolge. Vergleichen liefert -1, 0 oder 1.

**Beweis offen.** Bereichsverträge und Invarianten sind enthalten. Die unveränderten Quellinhalte werden im aktuellen Schleifenmodell noch nicht passend erhalten; die C-Inhaltsbeweise fehlen.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/memcpy.c](../verifast-26.01/tutorial_solutions/memcpy.c)
- [tutorial_solutions/memcmp.c](../verifast-26.01/tutorial_solutions/memcmp.c)
- [tutorial_solutions/strlen.c](../verifast-26.01/tutorial_solutions/strlen.c)

Erwartete Ausgabe:

```text
3
0
-1
1
```

### Text links auffüllen

[08-zeichen-arrays/links-auffuellen.pseudo2](08-zeichen-arrays/links-auffuellen.pseudo2)

Ein Array einzelner Zeichen mit ausdrücklicher Länge ersetzt den nullterminierten C-Puffer. Rückwärtskopieren erhält überlappende Inhalte.

**Beweis offen.** Der native Nachweis scheitert derzeit bereits am Speichervertrag des erzeugten String-Arrays. Die C-Zeichenlisten-Lemmas fehlen ebenfalls.

Beweiser: Redux.

C-Quellen:
- [examples/leftpad.c](../verifast-26.01/examples/leftpad.c)

Erwartete Ausgabe:

```text
...Hi
5
```

### Wörter mit Leerzeichen zählen

[08-zeichen-arrays/woerter-zaehlen.pseudo2](08-zeichen-arrays/woerter-zaehlen.pseudo2)

Die rekursive Funktion wc arbeitet auf einem Zahlenarray. Nur das Leerzeichen trennt Wörter; der Dateieingabeteil des C-Programms fehlt.

**Beweis offen.** Der C-Fixpunkt für die Wortzahl und ein allgemeiner Bereichsvertrag für die Rekursion sind noch nicht übernommen.

Beweiser: Redux.

C-Quellen:
- [examples/wc.c](../verifast-26.01/examples/wc.c)

Erwartete Ausgabe:

```text
2
0
```

### Zeichenfolgen zweimal ausgeben

[08-zeichen-arrays/zeichen-ausgeben.pseudo2](08-zeichen-arrays/zeichen-ausgeben.pseudo2)

Ein festes Zeichenarray ersetzt getchar. Die Ausgabe erfolgt zweimal, wie im Originalprogramm.

**Beweis offen.** Das native String-Array-Modell und die rekursiven C-Zeichenprädikate liefern noch keinen vollständigen Nachweis.

Beweiser: Redux.

C-Quellen:
- [tutorial_solutions/characters.c](../verifast-26.01/tutorial_solutions/characters.c)
- [tutorial_solutions/characters_loop.c](../verifast-26.01/tutorial_solutions/characters_loop.c)
- [tutorial_solutions/tuerk.c](../verifast-26.01/tutorial_solutions/tuerk.c)

Erwartete Ausgabe:

```text
Hallo
Hallo
```

## 09-graphen

### Breitensuche mit Abständen

[09-graphen/breitensuche.pseudo2](09-graphen/breitensuche.pseudo2)

Adjazenzmatrix und Arraywarteschlange ersetzen verkettete Knotenmengen. Die Suche liefert eine Entfernung oder -1 bei Nichterreichbarkeit.

**Beweis offen.** Das Graphmodell, Erreichbarkeitsprädikate und die C-Lemmas fehlen. Auch das verschachtelte native Arraymodell ist noch nicht vollständig verifiziert.

Beweiser: Redux.

C-Quellen:
- [examples/vstte2012/problem5/problem5.c](../verifast-26.01/examples/vstte2012/problem5/problem5.c)

Erwartete Ausgabe:

```text
2
-1
0
```
