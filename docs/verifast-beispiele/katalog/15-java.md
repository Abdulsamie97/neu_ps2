# Java und objektorientierte Verifikation

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Instanzprädikate, Vererbung, dynamisches Binden, Generics, Exceptions, Collections und Java-Frontend-Tests.

**229 Dateien: 146 Programmquellen, 83 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Java-Beispiele

Bereich: `examples/java`

Objektorientierte Grundlagen, Arrays, Collections, Nebenläufigkeit, Paketverträge und Frontend-Fälle.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/AbstractClasses.java](../../../verifast-26.01/examples/java/AbstractClasses.java) | Typen: A, B, B2, Program. Funktionen/Methoden: m, test. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Account.java](../../../verifast-26.01/examples/java/Account.java) | Kontomodell mit Instanzprädikaten. Typen: Account, Program. Funktionen/Methoden: getBalance, deposit, transferTo, main. Stichworte: Verträge, Prädikate. | — |
| [examples/java/AmortizedQueue.java](../../../verifast-26.01/examples/java/AmortizedQueue.java) | Queue mit amortisierter Darstellung über Listen. Typen: LinkedList, AmortizedQueue, Program. Funktionen/Methoden: copy, New, Cons, Concat, reverse, front, tail, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/ArrayList.java](../../../verifast-26.01/examples/java/ArrayList.java) | Typen: ArrayListIterator, ArrayList. Funktionen/Methoden: descendingFrom, length_remove_nths, nth_remove_nths, remove_nth_remove_nths, hasNext, next, remove, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/java/ArraysAuto.java](../../../verifast-26.01/examples/java/ArraysAuto.java) | Typen: InitTest. Funktionen/Methoden: test2, test3. Stichworte: Verträge. | — |
| [examples/java/ArraysManual.java](../../../verifast-26.01/examples/java/ArraysManual.java) | Typen: LimitsTest, AutoSliceUpcastTest, AutoSliceUpcastTest1, InitTest, Incrementor, …. Funktionen/Methoden: test, foo, bar, increment, processBirthday, testDeep, deleteRecord, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/java/Automation.java](../../../verifast-26.01/examples/java/Automation.java) | Typen: Automation, Cell, CellImpl, BackupCell, BackupCellWrapper, …. Funktionen/Methoden: test1, test2. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Bag.java](../../../verifast-26.01/examples/java/Bag.java) | Typen: Bag. Funktionen/Methoden: min0, min, min0_append, extractMin. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/java/CoincidenceCount.java](../../../verifast-26.01/examples/java/CoincidenceCount.java) | Typen: CoincidenceCount. Funktionen/Methoden: increasing_from, increasing, increasing_lt_contains, filter_contains_lt, coincidenceCount. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/java/CompoundAssignments.java](../../../verifast-26.01/examples/java/CompoundAssignments.java) | Typen: CompoundAssignments. Funktionen/Methoden: test1, test2, consumef, test3. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/Comprehensions.java](../../../verifast-26.01/examples/java/Comprehensions.java) | Typen: Comprehensions. Funktionen/Methoden: sum, le, forall_le, forall_le_mono, is_sorted, insert_sorted_preserves_is_sorted, is_perm, …. Stichworte: Verträge, Invarianten, Lemmas, Fixpunkte. | — |
| [examples/java/ConstOverflow.java](../../../verifast-26.01/examples/java/ConstOverflow.java) | Typen: ConstOverflow. Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [examples/java/ConstantExpressions.java](../../../verifast-26.01/examples/java/ConstantExpressions.java) | Typen: C. Funktionen/Methoden: m. Stichworte: Verträge. | — |
| [examples/java/Constants.java](../../../verifast-26.01/examples/java/Constants.java) | Typen: Bar, Foo, Baz, BazUser1, BazUser2. Funktionen/Methoden: m, main, user, instanceMethod, staticMethod. Stichworte: Verträge. | — |
| [examples/java/Contrib.java](../../../verifast-26.01/examples/java/Contrib.java) | Typen: Counter, Session1, Session2, Program. Funktionen/Methoden: run, runCore, main. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Counter.java](../../../verifast-26.01/examples/java/Counter.java) | Typen: Counter. Funktionen/Methoden: increment, add, swap, main. Stichworte: Verträge. | — |
| [examples/java/DefaultCtor.java](../../../verifast-26.01/examples/java/DefaultCtor.java) | Typen: Foo, Bar, Program. Funktionen/Methoden: doAssert, main. Stichworte: Verträge. | — |
| [examples/java/Division.java](../../../verifast-26.01/examples/java/Division.java) | Typen: Division. Funktionen/Methoden: div, division_test, division_test2, bigwiseand_test, division_test_fail. Stichworte: Verträge, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [examples/java/DivisionOverflow.java](../../../verifast-26.01/examples/java/DivisionOverflow.java) | Typen: DivisionOverflow. Funktionen/Methoden: division_test_fail_overflow. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/DoWhile.java](../../../verifast-26.01/examples/java/DoWhile.java) | Typen: Program. Funktionen/Methoden: readLinesIntoList. Stichworte: Verträge, Invarianten. | — |
| [examples/java/Downcast.java](../../../verifast-26.01/examples/java/Downcast.java) | Typen: C, D, E, Program. Funktionen/Methoden: castCToD, castDToC, getY, test. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/DowncastInfo.java](../../../verifast-26.01/examples/java/DowncastInfo.java) | Typen: C, D, E, Program. Funktionen/Methoden: castCToD, castDToC, getY, test. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/Exceptions.java](../../../verifast-26.01/examples/java/Exceptions.java) | Typen: MyException, YourException, Program, Super, Sub. Funktionen/Methoden: test, throwsMyException, test2, test3, test4, m. Stichworte: Verträge. | — |
| [examples/java/FailboxedQueueExample.java](../../../verifast-26.01/examples/java/FailboxedQueueExample.java) | Typen: FailboxedBlock, Failbox, LinkedBlockingQueue, FailboxedRunnable, FailboxedThread, …. Funktionen/Methoden: run, enter, put, take, createDebit, destroyDebit, start, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | assume im Text |
| [examples/java/FieldInitializers.java](../../../verifast-26.01/examples/java/FieldInitializers.java) | Typen: C, A, B. Funktionen/Methoden: id, getA. Stichworte: Verträge. | — |
| [examples/java/FloatingPoint.java](../../../verifast-26.01/examples/java/FloatingPoint.java) | Typen: Program. Funktionen/Methoden: getRandomBool. Stichworte: Verträge. | — |
| [examples/java/GenericClass.java](../../../verifast-26.01/examples/java/GenericClass.java) | Typen: GenericClass, Foo, Parent, Child, ChildClass, …. Funktionen/Methoden: add, get, get1, get2, main. Stichworte: Verträge. | — |
| [examples/java/HelloWorld.java](../../../verifast-26.01/examples/java/HelloWorld.java) | Typen: HelloWorld. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/InstanceOf.java](../../../verifast-26.01/examples/java/InstanceOf.java) | Typen: I, A, B, Program. Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [examples/java/InterfaceLemmas.java](../../../verifast-26.01/examples/java/InterfaceLemmas.java) | Typen: Counter, MyCounter, Program. Funktionen/Methoden: inv, get, set, test, main. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/java/Iterator.java](../../../verifast-26.01/examples/java/Iterator.java) | Iterator und dynamisches Binden. Typen: Iterator, SingletonIterator, IteratorUtil, Program. Funktionen/Methoden: hasNext, next, objects_last, getLast, main. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte. | — |
| [examples/java/MonitorExample.java](../../../verifast-26.01/examples/java/MonitorExample.java) | Typen: Cell, IncrementorCriticalSection, IncrementorThread, ReaderCriticalSection, ReaderThread, …. Funktionen/Methoden: run, pickIncrement, main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/java/NestedExprTest.java](../../../verifast-26.01/examples/java/NestedExprTest.java) | Typen: Test. Funktionen/Methoden: foo, bar, test. Stichworte: Verträge. | — |
| [examples/java/Recell.java](../../../verifast-26.01/examples/java/Recell.java) | Typen: Cell, Recell. Funktionen/Methoden: increment. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/java/Spouse.java](../../../verifast-26.01/examples/java/Spouse.java) | Typen: Person, Program. Funktionen/Methoden: spouse_symm_helper, getSpouse, setSpouse, clearSpouse, marry, divorce, main. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/Spouse2.java](../../../verifast-26.01/examples/java/Spouse2.java) | Typen: Person, Program. Funktionen/Methoden: getSpouse0, setSpouse0, clearSpouse0, setSpouse, clearSpouse, ticketLemma0, initLemma, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/SpouseFinal.java](../../../verifast-26.01/examples/java/SpouseFinal.java) | Typen: Person, Program. Funktionen/Methoden: spouse_symm, getSpouse, marry, divorce, foo, main. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/Stack.java](../../../verifast-26.01/examples/java/Stack.java) | Typen: Node, Stack, Program. Funktionen/Methoden: push, pop, main. Stichworte: Verträge, Prädikate. | — |
| [examples/java/StaticFields.java](../../../verifast-26.01/examples/java/StaticFields.java) | Typen: Program. Funktionen/Methoden: foo, main, assertEq. Stichworte: Verträge, Prädikate. | — |
| [examples/java/StringLiterals.java](../../../verifast-26.01/examples/java/StringLiterals.java) | Typen: StringLiterals. Funktionen/Methoden: main, method, methodFoo, methodBar. Stichworte: Verträge, Prädikate. | — |
| [examples/java/SuperCalls.java](../../../verifast-26.01/examples/java/SuperCalls.java) | Typen: A, B. Funktionen/Methoden: m. Stichworte: Verträge, Prädikate. | — |
| [examples/java/SuperConstructorCall.java](../../../verifast-26.01/examples/java/SuperConstructorCall.java) | Typen: A, B. Stichworte: Verträge. | — |
| [examples/java/ThreadRun.java](../../../verifast-26.01/examples/java/ThreadRun.java) | Typen: Thread, MyThread, Program. Funktionen/Methoden: start, run, join, getResult, main. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Tree.java](../../../verifast-26.01/examples/java/Tree.java) | Typen: bintree, Tree. Funktionen/Methoden: t_contains, max, min, inorder, min_le_max, contains_max, contains_min, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [examples/java/hello.scala](../../../verifast-26.01/examples/java/hello.scala) | Sehr kleines Scala-Beispiel; laut lokalem Index kein Nachweis allgemeiner Scala-Unterstützung. Stichworte: Verträge. | — |
| [examples/java/leftpad.java](../../../verifast-26.01/examples/java/leftpad.java) | Typen: LeftPad. Funktionen/Methoden: leftPad. Stichworte: Verträge. | — |
| [examples/java/map.java](../../../verifast-26.01/examples/java/map.java) | Typen: MapFunc, List, Nil, Cons, PlusOne, …. Funktionen/Methoden: apply, list_split_fractions, isEmpty, head, tail, map, equals, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text; assume im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/Contrib.jarsrc](../../../verifast-26.01/examples/java/Contrib.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Makefile](../../../verifast-26.01/examples/java/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/java/MonitorExample.jarsrc](../../../verifast-26.01/examples/java/MonitorExample.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/verifast.jarspec](../../../verifast-26.01/examples/java/verifast.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/verifast.javaspec](../../../verifast-26.01/examples/java/verifast.javaspec) | Java-API-Verträge. | — |

## Java: Modulare Iteratorbibliothek

Bereich: `examples/java/Iterator`

Iterator-Modul und Client mit getrennten jarsrc-/jarspec-Schnittstellen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/Iterator/Iterator.java](../../../verifast-26.01/examples/java/Iterator/Iterator.java) | Typen: Iterator. Funktionen/Methoden: hasNext, next. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Iterator/IteratorUtil.java](../../../verifast-26.01/examples/java/Iterator/IteratorUtil.java) | Typen: IteratorUtil. Funktionen/Methoden: getLast. Stichworte: Verträge, Invarianten. | — |
| [examples/java/Iterator/Program.java](../../../verifast-26.01/examples/java/Iterator/Program.java) | Typen: Program. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/Iterator/SingletonIterator.java](../../../verifast-26.01/examples/java/Iterator/SingletonIterator.java) | Typen: SingletonIterator. Funktionen/Methoden: hasNext, next. Stichworte: Verträge, Prädikate. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/Iterator/Iterator.javaspec](../../../verifast-26.01/examples/java/Iterator/Iterator.javaspec) | Java-API-Verträge. | — |
| [examples/java/Iterator/IteratorUtil.javaspec](../../../verifast-26.01/examples/java/Iterator/IteratorUtil.javaspec) | Java-API-Verträge. | — |
| [examples/java/Iterator/SingletonIterator.javaspec](../../../verifast-26.01/examples/java/Iterator/SingletonIterator.javaspec) | Java-API-Verträge. | — |
| [examples/java/Iterator/it.jarspec](../../../verifast-26.01/examples/java/Iterator/it.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/Iterator/it.jarsrc](../../../verifast-26.01/examples/java/Iterator/it.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Iterator/prog.jarsrc](../../../verifast-26.01/examples/java/Iterator/prog.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java: Kanäle

Bereich: `examples/java/channels`

Producer/Consumer mit gemeinsamem Kanal und modularer Invariante über dessen Queue.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/channels/Channel.java](../../../verifast-26.01/examples/java/channels/Channel.java) | Typen: Channel. Funktionen/Methoden: send, my_ghost_op, receive. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/java/channels/client.java](../../../verifast-26.01/examples/java/channels/client.java) | Typen: SenderThread, ReceiverThread, Program. Funktionen/Methoden: non_null, sum, sum_all_eq, sum_take_cons_drop, my_sep, my_unsep, run, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/channels/channels.jarspec](../../../verifast-26.01/examples/java/channels/channels.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/channels/channels.jarsrc](../../../verifast-26.01/examples/java/channels/channels.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/channels/channels.javaspec](../../../verifast-26.01/examples/java/channels/channels.javaspec) | Java-API-Verträge. | — |
| [examples/java/channels/client.jarsrc](../../../verifast-26.01/examples/java/channels/client.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java: Kanäle ohne zusätzliche Abstraktion

Bereich: `examples/java/channels_raw`

Alternative Kanalverträge und Producer/Consumer-Clients.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/channels_raw/Channel.java](../../../verifast-26.01/examples/java/channels_raw/Channel.java) | Typen: Channel. Funktionen/Methoden: send, my_ghost_op, receive. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/java/channels_raw/client.java](../../../verifast-26.01/examples/java/channels_raw/client.java) | Typen: SenderThread, ReceiverThread, Program. Funktionen/Methoden: non_null, sum, sum_all_eq, sum_take_cons_drop, my_sep, my_unsep, run, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/channels_raw/channels.jarspec](../../../verifast-26.01/examples/java/channels_raw/channels.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/channels_raw/channels.jarsrc](../../../verifast-26.01/examples/java/channels_raw/channels.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/channels_raw/channels.javaspec](../../../verifast-26.01/examples/java/channels_raw/channels.javaspec) | Java-API-Verträge. | — |
| [examples/java/channels_raw/client.jarsrc](../../../verifast-26.01/examples/java/channels_raw/client.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java: Chatserver

Bereich: `examples/java/chat`

Room, Member und Session; gemeinsam genutzte Daten, Sockets und Threads.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/chat/Member.java](../../../verifast-26.01/examples/java/chat/Member.java) | Typen: Member. Funktionen/Methoden: member_distinct, foreach_member_not_contains. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/chat/Program.java](../../../verifast-26.01/examples/java/chat/Program.java) | Typen: Program. Funktionen/Methoden: main. Stichworte: Verträge, Invarianten. | — |
| [examples/java/chat/Room.java](../../../verifast-26.01/examples/java/chat/Room.java) | Typen: Room. Funktionen/Methoden: has_member, broadcast_message. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/java/chat/Session.java](../../../verifast-26.01/examples/java/chat/Session.java) | Typen: ListUtil, Session. Funktionen/Methoden: run_with_nick, run, runCore. Stichworte: Verträge, Invarianten, Prädikate. | assume im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/chat/chat.bat](../../../verifast-26.01/examples/java/chat/chat.bat) | Windows-Start-/Buildskript. | — |
| [examples/java/chat/chat.jarsrc](../../../verifast-26.01/examples/java/chat/chat.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java: Chatserver mit direkteren Verträgen

Bereich: `examples/java/chat_raw`

Alternative Verifikationsfassung des Chatservers.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/chat_raw/Member.java](../../../verifast-26.01/examples/java/chat_raw/Member.java) | Typen: Member. Funktionen/Methoden: member_distinct, foreach_member_not_contains. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/chat_raw/Program.java](../../../verifast-26.01/examples/java/chat_raw/Program.java) | Typen: Program. Funktionen/Methoden: main. Stichworte: Verträge, Invarianten. | — |
| [examples/java/chat_raw/Room.java](../../../verifast-26.01/examples/java/chat_raw/Room.java) | Typen: Room. Funktionen/Methoden: has_member, broadcast_message. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/java/chat_raw/Session.java](../../../verifast-26.01/examples/java/chat_raw/Session.java) | Typen: ListUtil, Session. Funktionen/Methoden: remove, run_with_nick, run, runCore. Stichworte: Verträge, Invarianten, Prädikate. | assume im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/chat_raw/chat.bat](../../../verifast-26.01/examples/java/chat_raw/chat.bat) | Windows-Start-/Buildskript. | — |
| [examples/java/chat_raw/chat.jarsrc](../../../verifast-26.01/examples/java/chat_raw/chat.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java: Chatbot

Bereich: `examples/java/chatbot`

Netzwerkclient des Chatserver-Beispiels.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/chatbot/Bot.java](../../../verifast-26.01/examples/java/chatbot/Bot.java) | Typen: Bot. Funktionen/Methoden: main. Stichworte: Verträge, Invarianten. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/chatbot/bot.bat](../../../verifast-26.01/examples/java/chatbot/bot.bat) | Windows-Start-/Buildskript. | — |

## Java: Frontend und Desugaring

Bereich: `examples/java/frontend`

Syntax, Packages, innere Klassen und Transformationen durch einen zusätzlichen AST-Server; README beachten.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/frontend/AnnotationChar.java](../../../verifast-26.01/examples/java/frontend/AnnotationChar.java) | Typen: AnnotationChar. Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [examples/java/frontend/Empty.java](../../../verifast-26.01/examples/java/frontend/Empty.java) | Java-Quelltext | — |
| [examples/java/frontend/assert/Assert.java](../../../verifast-26.01/examples/java/frontend/assert/Assert.java) | Typen: Assert. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/assert/Assert_desugared.java](../../../verifast-26.01/examples/java/frontend/assert/Assert_desugared.java) | Typen: Assert_desugared. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/assign/Assign.java](../../../verifast-26.01/examples/java/frontend/assign/Assign.java) | Typen: Assign. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/big_example/Java7Program.java](../../../verifast-26.01/examples/java/frontend/big_example/Java7Program.java) | Typen: FoldFunc, EmptyException, Java7Program. Funktionen/Methoden: sum, fold, main. Stichworte: Verträge, Prädikate, Fixpunkte. | — |
| [examples/java/frontend/big_example/Java7Program_desugared.java](../../../verifast-26.01/examples/java/frontend/big_example/Java7Program_desugared.java) | Typen: FoldFunc, EmptyException, Java7Program_desugared. Funktionen/Methoden: sumize, fold, main. Stichworte: Verträge, Prädikate, Fixpunkte. | — |
| [examples/java/frontend/binary_operators/BinaryOps.java](../../../verifast-26.01/examples/java/frontend/binary_operators/BinaryOps.java) | Typen: BinaryOps. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/boxing/Boxing.java](../../../verifast-26.01/examples/java/frontend/boxing/Boxing.java) | Typen: Boxing. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/boxing/Boxing_desugared.java](../../../verifast-26.01/examples/java/frontend/boxing/Boxing_desugared.java) | Typen: Boxing_desugared. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/exceptions/Exceptions.java](../../../verifast-26.01/examples/java/frontend/exceptions/Exceptions.java) | Typen: MyException, Exceptions. Funktionen/Methoden: test, main. Stichworte: Verträge. | — |
| [examples/java/frontend/foreach/Foreach.java](../../../verifast-26.01/examples/java/frontend/foreach/Foreach.java) | Typen: Foreach. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/foreach/Foreach_desugared.java](../../../verifast-26.01/examples/java/frontend/foreach/Foreach_desugared.java) | Typen: Foreach_desugared. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/inner_class/AnonymousClass.java](../../../verifast-26.01/examples/java/frontend/inner_class/AnonymousClass.java) | Typen: AnonymousInterface, AnonymousClass. Funktionen/Methoden: increment, decrement, main. Stichworte: Verträge. | — |
| [examples/java/frontend/inner_class/AnonymousClass_desugared.java](../../../verifast-26.01/examples/java/frontend/inner_class/AnonymousClass_desugared.java) | Typen: AnonymousInterface, AnonymousClass_desugared. Funktionen/Methoden: increment, decrement, main. Stichworte: Verträge. | — |
| [examples/java/frontend/inner_class/LocalClass.java](../../../verifast-26.01/examples/java/frontend/inner_class/LocalClass.java) | Typen: LocalClass, InnerClass. Funktionen/Methoden: main, getX, setX. Stichworte: Verträge, Prädikate. | — |
| [examples/java/frontend/inner_class/LocalClass_desugared.java](../../../verifast-26.01/examples/java/frontend/inner_class/LocalClass_desugared.java) | Typen: LocalClass_desugared. Funktionen/Methoden: main, getX, setX. Stichworte: Verträge, Prädikate. | — |
| [examples/java/frontend/inner_class/MemberClass.java](../../../verifast-26.01/examples/java/frontend/inner_class/MemberClass.java) | Typen: OuterClass, InnerClass, MemberClass. Funktionen/Methoden: getX, setX, main. Stichworte: Verträge, Prädikate. | — |
| [examples/java/frontend/inner_class/MemberClass_desugared.java](../../../verifast-26.01/examples/java/frontend/inner_class/MemberClass_desugared.java) | Typen: OuterClass, MemberClass_desugared. Funktionen/Methoden: main, getX, setX. Stichworte: Verträge, Prädikate. | — |
| [examples/java/frontend/inner_class/StaticMemberClass.java](../../../verifast-26.01/examples/java/frontend/inner_class/StaticMemberClass.java) | Typen: OuterClass, InnerClass, StaticMemberClass. Funktionen/Methoden: getX, setX, getY, setY, main. Stichworte: Verträge, Prädikate. | — |
| [examples/java/frontend/inner_class/StaticMemberClass_desugared.java](../../../verifast-26.01/examples/java/frontend/inner_class/StaticMemberClass_desugared.java) | Typen: OuterClass, StaticMemberClass_desugared. Funktionen/Methoden: main, getX, setX, getY, setY. Stichworte: Verträge, Prädikate. | — |
| [examples/java/frontend/many_files/Main.java](../../../verifast-26.01/examples/java/frontend/many_files/Main.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage1/Add1.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/Add1.java) | Typen: Add1. Funktionen/Methoden: add. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage1/Multiply1.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/Multiply1.java) | Typen: Multiply1. Funktionen/Methoden: multiply. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage1/subsub1/Number1_1.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/subsub1/Number1_1.java) | Typen: Number1_1. Funktionen/Methoden: getNumber. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/Add2.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/Add2.java) | Typen: Add2. Funktionen/Methoden: add. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/Multiply2.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/Multiply2.java) | Typen: Multiply2. Funktionen/Methoden: multiply. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/subsub1/Number2_1.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub1/Number2_1.java) | Typen: Number2_1. Funktionen/Methoden: getNumber. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/subsub2/Number2_2.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub2/Number2_2.java) | Typen: Number2_2. Funktionen/Methoden: getNumber. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/Add3.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/Add3.java) | Typen: Add3. Funktionen/Methoden: add. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/Multiply3.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/Multiply3.java) | Typen: Multiply3. Funktionen/Methoden: multiply. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/subsub1/Number3_1.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub1/Number3_1.java) | Typen: Number3_1. Funktionen/Methoden: getNumber. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/subsub2/Number3_2.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub2/Number3_2.java) | Typen: Number3_2. Funktionen/Methoden: getNumber. Stichworte: Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/subsub3/Number3_3.java](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub3/Number3_3.java) | Typen: Number3_3. Funktionen/Methoden: getNumber. Stichworte: Verträge. | — |
| [examples/java/frontend/multiple_files/Main.java](../../../verifast-26.01/examples/java/frontend/multiple_files/Main.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/multiple_files/subpackage/Multiply.java](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/Multiply.java) | Typen: Multiply. Funktionen/Methoden: multiply. Stichworte: Verträge. | — |
| [examples/java/frontend/multiple_files/subpackage/NumberFive.java](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/NumberFive.java) | Typen: NumberFive. Funktionen/Methoden: getFive. Stichworte: Verträge. | — |
| [examples/java/frontend/multiple_files/subpackage/NumberSix.java](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/NumberSix.java) | Typen: NumberSix. Funktionen/Methoden: getSix. Stichworte: Verträge. | — |
| [examples/java/frontend/overloaded_methods/Main.java](../../../verifast-26.01/examples/java/frontend/overloaded_methods/Main.java) | Typen: Main. Funktionen/Methoden: main, method1, method2. Stichworte: Verträge. | — |
| [examples/java/frontend/overloaded_methods/Overloaded1.java](../../../verifast-26.01/examples/java/frontend/overloaded_methods/Overloaded1.java) | Typen: Overloaded1. | — |
| [examples/java/frontend/overloaded_methods/Overloaded2.java](../../../verifast-26.01/examples/java/frontend/overloaded_methods/Overloaded2.java) | Typen: Overloaded2. | — |
| [examples/java/frontend/overloaded_methods/Overloaded3.java](../../../verifast-26.01/examples/java/frontend/overloaded_methods/Overloaded3.java) | Typen: Overloaded3. | — |
| [examples/java/frontend/should_fail/ShouldFail1.java](../../../verifast-26.01/examples/java/frontend/should_fail/ShouldFail1.java) | Typen: ShouldFail1, Inner. Funktionen/Methoden: test. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/frontend/should_fail/ShouldFail2.java](../../../verifast-26.01/examples/java/frontend/should_fail/ShouldFail2.java) | Typen: ShouldFail2. Funktionen/Methoden: test. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/frontend/switch/Switch.java](../../../verifast-26.01/examples/java/frontend/switch/Switch.java) | Typen: Switch. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/frontend/varargs/Varargs.java](../../../verifast-26.01/examples/java/frontend/varargs/Varargs.java) | Typen: Varargs. Funktionen/Methoden: addAll, main. Stichworte: Verträge. | — |
| [examples/java/frontend/varargs/Varargs_desugared.java](../../../verifast-26.01/examples/java/frontend/varargs/Varargs_desugared.java) | Typen: Varargs_desugared. Funktionen/Methoden: addAll, main. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/frontend/README](../../../verifast-26.01/examples/java/frontend/README) | Typen: can.. | — |
| [examples/java/frontend/frontend.mysh](../../../verifast-26.01/examples/java/frontend/frontend.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail, -disable_overflow_check |
| [examples/java/frontend/many_files/Main.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/Main.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage1/Add1.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/Add1.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage1/Multiply1.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/Multiply1.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage1/Subpackage1.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/Subpackage1.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage1/Subpackage1.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/Subpackage1.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage1/subsub1/Number1_1.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/subsub1/Number1_1.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage1/subsub1/Subpackage1_1.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/subsub1/Subpackage1_1.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage1/subsub1/Subpackage1_1.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage1/subsub1/Subpackage1_1.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage2/Add2.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/Add2.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/Multiply2.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/Multiply2.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/Subpackage2.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/Subpackage2.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage2/Subpackage2.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/Subpackage2.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage2/subsub1/Number2_1.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub1/Number2_1.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/subsub1/Subpackage2_1.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub1/Subpackage2_1.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage2/subsub1/Subpackage2_1.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub1/Subpackage2_1.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage2/subsub2/Number2_2.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub2/Number2_2.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage2/subsub2/Subpackage2_2.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub2/Subpackage2_2.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage2/subsub2/Subpackage2_2.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage2/subsub2/Subpackage2_2.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage3/Add3.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/Add3.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/Multiply3.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/Multiply3.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/Subpackage3.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/Subpackage3.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage3/Subpackage3.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/Subpackage3.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage3/subsub1/Number3_1.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub1/Number3_1.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/subsub1/Subpackage3_1.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub1/Subpackage3_1.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage3/subsub1/Subpackage3_1.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub1/Subpackage3_1.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage3/subsub2/Number3_2.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub2/Number3_2.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/subsub2/Subpackage3_2.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub2/Subpackage3_2.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage3/subsub2/Subpackage3_2.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub2/Subpackage3_2.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/many_files/subpackage3/subsub3/Number3_3.javaspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub3/Number3_3.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/many_files/subpackage3/subsub3/Subpackage3_3.jarspec](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub3/Subpackage3_3.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/many_files/subpackage3/subsub3/Subpackage3_3.jarsrc](../../../verifast-26.01/examples/java/frontend/many_files/subpackage3/subsub3/Subpackage3_3.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/multiple_files/Main.jarsrc](../../../verifast-26.01/examples/java/frontend/multiple_files/Main.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/multiple_files/subpackage/Multiply.javaspec](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/Multiply.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/multiple_files/subpackage/NumberFive.javaspec](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/NumberFive.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/multiple_files/subpackage/NumberSix.javaspec](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/NumberSix.javaspec) | Java-API-Verträge. | — |
| [examples/java/frontend/multiple_files/subpackage/Subpackage.jarspec](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/Subpackage.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/frontend/multiple_files/subpackage/Subpackage.jarsrc](../../../verifast-26.01/examples/java/frontend/multiple_files/subpackage/Subpackage.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/frontend/overloaded_methods/main.jarsrc](../../../verifast-26.01/examples/java/frontend/overloaded_methods/main.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java: Ghost-Imports

Bereich: `examples/java/ghost_imports`

Importe von Spezifikations- und Ghost-Deklarationen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/ghost_imports/Main_missing_fixpoint_include.java](../../../verifast-26.01/examples/java/ghost_imports/Main_missing_fixpoint_include.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/ghost_imports/Main_missing_lemma_include.java](../../../verifast-26.01/examples/java/ghost_imports/Main_missing_lemma_include.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/ghost_imports/Main_missing_predicate_include.java](../../../verifast-26.01/examples/java/ghost_imports/Main_missing_predicate_include.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/ghost_imports/Main_package_include.java](../../../verifast-26.01/examples/java/ghost_imports/Main_package_include.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/ghost_imports/Main_separate_include.java](../../../verifast-26.01/examples/java/ghost_imports/Main_separate_include.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/ghost_imports/subpackage/Subpackage.java](../../../verifast-26.01/examples/java/ghost_imports/subpackage/Subpackage.java) | Typen: Interface1, Subpackage. Funktionen/Methoden: lemma1. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/ghost_imports/Main_missing_fixpoint_include.jarsrc](../../../verifast-26.01/examples/java/ghost_imports/Main_missing_fixpoint_include.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/ghost_imports/Main_missing_lemma_include.jarsrc](../../../verifast-26.01/examples/java/ghost_imports/Main_missing_lemma_include.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/ghost_imports/Main_missing_predicate_include.jarsrc](../../../verifast-26.01/examples/java/ghost_imports/Main_missing_predicate_include.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/ghost_imports/Main_package_include.jarsrc](../../../verifast-26.01/examples/java/ghost_imports/Main_package_include.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/ghost_imports/Main_separate_include.jarsrc](../../../verifast-26.01/examples/java/ghost_imports/Main_separate_include.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/ghost_imports/ghost_imports.mysh](../../../verifast-26.01/examples/java/ghost_imports/ghost_imports.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail |

## Java: instanceof

Bereich: `examples/java/instanceof`

Laufzeittypen und daraus ableitbare Typinformationen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/instanceof/instanceof_1.java](../../../verifast-26.01/examples/java/instanceof/instanceof_1.java) | Typen: iX, iA, A, B, C, …. Funktionen/Methoden: intRep, StringRep, test, instance_of_final__get_class. Stichworte: Verträge, Lemmas. | — |
| [examples/java/instanceof/instanceof_2.java](../../../verifast-26.01/examples/java/instanceof/instanceof_2.java) | Typen: A, B, C, F. Funktionen/Methoden: instance_of_non_final__get_class. Stichworte: Verträge, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/java/instanceof/instanceof_3.java](../../../verifast-26.01/examples/java/instanceof/instanceof_3.java) | Typen: A, B, C, iA, iB, …. Funktionen/Methoden: test_fail1. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/instanceof/instanceof_4.java](../../../verifast-26.01/examples/java/instanceof/instanceof_4.java) | Typen: A, B, C, iA, iB, …. Funktionen/Methoden: test_fail2. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |

## Java: Modulreihenfolge

Bereich: `examples/java/out_of_order_jarsrc`

Quellmodule und Abhängigkeiten bei veränderter Reihenfolge.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/out_of_order_jarsrc/in_order/Inter.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/in_order/Inter.java) | Typen: Inter. Funktionen/Methoden: increment. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/in_order/Main.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/in_order/Main.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/in_order/Sub.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/in_order/Sub.java) | Typen: Sub. Funktionen/Methoden: increment, dummy. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/in_order/Super.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/in_order/Super.java) | Typen: Super. Funktionen/Methoden: increment. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/inheritance_cycle/Inter.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/inheritance_cycle/Inter.java) | Typen: Inter. Funktionen/Methoden: increment. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/inheritance_cycle/Main.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/inheritance_cycle/Main.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/inheritance_cycle/Sub.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/inheritance_cycle/Sub.java) | Typen: Sub. Funktionen/Methoden: increment, dummy. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/java/out_of_order_jarsrc/inheritance_cycle/Super.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/inheritance_cycle/Super.java) | Typen: Super. Funktionen/Methoden: increment. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/out_of_order/Inter.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/out_of_order/Inter.java) | Typen: Inter. Funktionen/Methoden: increment. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/out_of_order/Main.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/out_of_order/Main.java) | Typen: Main. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/out_of_order/Sub.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/out_of_order/Sub.java) | Typen: Sub. Funktionen/Methoden: increment, dummy. Stichworte: Verträge. | — |
| [examples/java/out_of_order_jarsrc/out_of_order/Super.java](../../../verifast-26.01/examples/java/out_of_order_jarsrc/out_of_order/Super.java) | Typen: Super. Funktionen/Methoden: increment. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/out_of_order_jarsrc/in_order/main.jarsrc](../../../verifast-26.01/examples/java/out_of_order_jarsrc/in_order/main.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/out_of_order_jarsrc/inheritance_cycle/main.jarsrc](../../../verifast-26.01/examples/java/out_of_order_jarsrc/inheritance_cycle/main.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/out_of_order_jarsrc/out_of_order/main.jarsrc](../../../verifast-26.01/examples/java/out_of_order_jarsrc/out_of_order/main.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java: Methoden überschreiben

Bereich: `examples/java/override_methods`

Dynamische Bindung und Kompatibilität der Methodenverträge.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/override_methods/NoOverrideNoUsage.java](../../../verifast-26.01/examples/java/override_methods/NoOverrideNoUsage.java) | Typen: A, B, C. Funktionen/Methoden: m. Stichworte: Verträge, Prädikate. | — |
| [examples/java/override_methods/NoOverrideObjectCreation.java](../../../verifast-26.01/examples/java/override_methods/NoOverrideObjectCreation.java) | Typen: A, B, C. Funktionen/Methoden: m. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/java/override_methods/NoOverrideSpecfileExport.java](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileExport.java) | Typen: A, B, C. Funktionen/Methoden: m. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/java/override_methods/NoOverrideSpecfileNoExport.java](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileNoExport.java) | Typen: A, B, C. Funktionen/Methoden: m. Stichworte: Verträge, Prädikate. | — |
| [examples/java/override_methods/NoOverrideSuperCall.java](../../../verifast-26.01/examples/java/override_methods/NoOverrideSuperCall.java) | Typen: A, B, C. Funktionen/Methoden: m. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/java/override_methods/NoOverrideTargetParam.java](../../../verifast-26.01/examples/java/override_methods/NoOverrideTargetParam.java) | Typen: A, B, Program. Funktionen/Methoden: getI, test. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/java/override_methods/OverrideTargetParam.java](../../../verifast-26.01/examples/java/override_methods/OverrideTargetParam.java) | Typen: A, B, Program. Funktionen/Methoden: getI, test. Stichworte: Verträge, Prädikate. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/override_methods/NoOverrideSpecfileExport.jarspec](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileExport.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/override_methods/NoOverrideSpecfileExport.jarsrc](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileExport.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/override_methods/NoOverrideSpecfileExport.javaspec](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileExport.javaspec) | Java-API-Verträge. | — |
| [examples/java/override_methods/NoOverrideSpecfileNoExport.jarspec](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileNoExport.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/override_methods/NoOverrideSpecfileNoExport.jarsrc](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileNoExport.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/override_methods/NoOverrideSpecfileNoExport.javaspec](../../../verifast-26.01/examples/java/override_methods/NoOverrideSpecfileNoExport.javaspec) | Java-API-Verträge. | — |
| [examples/java/override_methods/override_methods.mysh](../../../verifast-26.01/examples/java/override_methods/override_methods.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail |

## Java: Producer/Consumer

Bereich: `examples/java/prodcons`

Koordinierte Produzenten und Konsumenten.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/prodcons/client.java](../../../verifast-26.01/examples/java/prodcons/client.java) | Typen: ProducerThread, ConsumerThread, Program. Funktionen/Methoden: non_null, sum, sum_all_eq, sum_take_cons_drop, my_sep, my_unsep, run, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/prodcons/client.jarsrc](../../../verifast-26.01/examples/java/prodcons/client.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/prodcons/java.util.concurrent.jarspec](../../../verifast-26.01/examples/java/prodcons/java.util.concurrent.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/prodcons/java.util.concurrent.javaspec](../../../verifast-26.01/examples/java/prodcons/java.util.concurrent.javaspec) | Java-API-Verträge. | — |

## Java: lokale Hilfsspezifikationen

Bereich: `examples/java/verifast`

Zusätzliche Java-Verträge für die umgebenden Beispielprogramme.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/verifast/CriticalSection.java](../../../verifast-26.01/examples/java/verifast/CriticalSection.java) | Typen: CriticalSection. Funktionen/Methoden: run. | — |
| [examples/java/verifast/JoinableRunnable.java](../../../verifast-26.01/examples/java/verifast/JoinableRunnable.java) | Typen: JoinableRunnable. Funktionen/Methoden: run. | — |
| [examples/java/verifast/Monitor.java](../../../verifast-26.01/examples/java/verifast/Monitor.java) | Typen: Monitor. Funktionen/Methoden: sync. | — |
| [examples/java/verifast/MonitorException.java](../../../verifast-26.01/examples/java/verifast/MonitorException.java) | Typen: MonitorException. | — |
| [examples/java/verifast/ThreadingHelper.java](../../../verifast-26.01/examples/java/verifast/ThreadingHelper.java) | Typen: ThreadingHelper. Funktionen/Methoden: createJoinableRunnable, join. | — |
