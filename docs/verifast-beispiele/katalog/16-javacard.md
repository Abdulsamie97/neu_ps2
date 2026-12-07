# Java Card

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Applets, Transaktionen, persistenter Zustand und über Applet-Grenzen geteilte Dienste.

**48 Dateien: 35 Programmquellen, 13 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Java-Card-Fallstudien

Bereich: `examples/java/Java Card`

Addressbook, Echo, EID-Karte, EPurse, JTicket und gemeinsam genutzte Applet-Dienste.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/Java Card/Addressbook.java](../../../verifast-26.01/examples/java/Java%20Card/Addressbook.java) | Typen: Addressbook. Funktionen/Methoden: install, process, add, delete, search, addGroup, addContactToGroup, …. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/java/Java Card/Echo.java](../../../verifast-26.01/examples/java/Java%20Card/Echo.java) | Typen: Echo. Funktionen/Methoden: install, process, echo. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/JavaCard.java](../../../verifast-26.01/examples/java/Java%20Card/JavaCard.java) | Typen: MyApplet. Funktionen/Methoden: install, select, process. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/java/Java Card/MyApplet-with-auto.java](../../../verifast-26.01/examples/java/Java%20Card/MyApplet-with-auto.java) | Typen: MyApplet. Funktionen/Methoden: optional_data_records_split, optional_data_records_merge, install, process, processSelectCmd, checkIncomingData, processPutData, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | assume im Text |
| [examples/java/Java Card/NewEPurse/EPurseServicesCredit.java](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/EPurseServicesCredit.java) | Typen: EPurseServicesCredit. Funktionen/Methoden: charge, transaction. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/NewEPurse/EPurseServicesDebit.java](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/EPurseServicesDebit.java) | Typen: EPurseServicesDebit. Funktionen/Methoden: debit. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/NewEPurse/IEPurseServicesCredit.java](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/IEPurseServicesCredit.java) | Typen: IEPurseServicesCredit. Funktionen/Methoden: charge, transaction. Stichworte: Verträge. | — |
| [examples/java/Java Card/NewEPurse/IEPurseServicesDebit.java](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/IEPurseServicesDebit.java) | Typen: IEPurseServicesDebit. Funktionen/Methoden: debit. Stichworte: Verträge. | — |
| [examples/java/Java Card/NewEPurse/NewEPurseApplet.java](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/NewEPurseApplet.java) | Typen: NewEPurseApplet. Funktionen/Methoden: non_null, non_null_nth, install, process, getBalance, credit, debit, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte. | assume im Text |
| [examples/java/Java Card/NewEidCard/DedicatedFile.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/DedicatedFile.java) | Typen: DedicatedFile. Funktionen/Methoden: getParent, addSibling, getSibling, getFileID, setActive, isActive, castFileToDedicated, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/java/Java Card/NewEidCard/EidCard-with-auto.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/EidCard-with-auto.java) | Typen: triple, quad, File, DedicatedFile, EidCard. Funktionen/Methoden: getFileID, setActive, isActive, getParent, addSibling, getSibling, castFileToDedicated, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/java/Java Card/NewEidCard/ElementaryFile.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/ElementaryFile.java) | Funktionen/Methoden: getData, getCurrentSize, getMaxSize, eraseData, updateData, getFileID, setActive, …. Stichworte: Verträge, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text |
| [examples/java/Java Card/NewEidCard/File.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/File.java) | Typen: triple, quad, File. Funktionen/Methoden: getFileID, setActive, isActive. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/NewEidCard/INewEidPoints.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/INewEidPoints.java) | Typen: INewEidPoints. Funktionen/Methoden: sharePoints. Stichworte: Verträge. | — |
| [examples/java/Java Card/NewEidCard/MasterFile.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/MasterFile.java) | Funktionen/Methoden: getParent, getSibling, getFileID, setActive, isActive, addSibling, castMasterToFile, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/Java Card/NewEidCard/NewEidCard.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/NewEidCard.java) | Typen: NewEidCard. Funktionen/Methoden: install, initializeFileSystem, eraseBinary, updateBinary, fileAccessAllowed, getCardData, readBinary, …. Stichworte: Verträge, Invarianten, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/java/Java Card/NewEidCard/NewEidPoints.java](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/NewEidPoints.java) | Typen: NewEidPoints. Funktionen/Methoden: sharePoints. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/Java Card/NewJTicket/NewJTicketApplet.java](../../../verifast-26.01/examples/java/Java%20Card/NewJTicket/NewJTicketApplet.java) | Typen: NewJTicketApplet. Funktionen/Methoden: install, process, getCounter, useTicket, buyTickets, setEPurseAID. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/NewMyApplet/INewMyAppletPoints.java](../../../verifast-26.01/examples/java/Java%20Card/NewMyApplet/INewMyAppletPoints.java) | Typen: INewMyAppletPoints. Funktionen/Methoden: sharePoints. Stichworte: Verträge. | — |
| [examples/java/Java Card/NewMyApplet/NewMyApplet.java](../../../verifast-26.01/examples/java/Java%20Card/NewMyApplet/NewMyApplet.java) | Typen: NewMyApplet. Funktionen/Methoden: optional_data_records_split, optional_data_records_merge, install, process, processSelectCmd, checkIncomingData, processPutData, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | Negativ-/Testmarkierung im Text; assume im Text |
| [examples/java/Java Card/NewMyApplet/NewMyAppletPoints.java](../../../verifast-26.01/examples/java/Java%20Card/NewMyApplet/NewMyAppletPoints.java) | Typen: NewMyAppletPoints. Funktionen/Methoden: sharePoints. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/java/Java Card/Store.java](../../../verifast-26.01/examples/java/Java%20Card/Store.java) | Typen: Store. Funktionen/Methoden: install, process, set, get. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/shareable-applets/EPhone.java](../../../verifast-26.01/examples/java/Java%20Card/shareable-applets/EPhone.java) | Typen: EPhone. Funktionen/Methoden: install, process, credit, getBalance, makeBankcardDebit. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/shareable-applets/EWallet.java](../../../verifast-26.01/examples/java/Java%20Card/shareable-applets/EWallet.java) | Typen: EWallet. Funktionen/Methoden: install, select, deselect, process, credit, debit, getBalance, …. Stichworte: Verträge, Prädikate. | — |
| [examples/java/Java Card/shareable-applets/EWalletInterface.java](../../../verifast-26.01/examples/java/Java%20Card/shareable-applets/EWalletInterface.java) | Typen: EWalletInterface. Funktionen/Methoden: verify, debit. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/Java Card/NewEPurse/IEPurseServices.jarspec](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/IEPurseServices.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/Java Card/NewEPurse/IEPurseServices.jarsrc](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/IEPurseServices.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Java Card/NewEPurse/IEPurseServicesCredit.javaspec](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/IEPurseServicesCredit.javaspec) | Java-API-Verträge. | — |
| [examples/java/Java Card/NewEPurse/IEPurseServicesDebit.javaspec](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/IEPurseServicesDebit.javaspec) | Java-API-Verträge. | — |
| [examples/java/Java Card/NewEPurse/NewEPurseApplet.jarsrc](../../../verifast-26.01/examples/java/Java%20Card/NewEPurse/NewEPurseApplet.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Java Card/NewEidCard/EidCard.jarsrc](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/EidCard.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Java Card/NewEidCard/EidCardServices.jarspec](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/EidCardServices.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/Java Card/NewEidCard/EidCardServices.jarsrc](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/EidCardServices.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Java Card/NewEidCard/INewEidPoints.javaspec](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/INewEidPoints.javaspec) | Java-API-Verträge. | — |
| [examples/java/Java Card/NewEidCard/README.md](../../../verifast-26.01/examples/java/Java%20Card/NewEidCard/README.md) | Mitgelieferte Dokumentation | — |
| [examples/java/Java Card/NewJTicket/NewJTicketApplet.jarsrc](../../../verifast-26.01/examples/java/Java%20Card/NewJTicket/NewJTicketApplet.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Java Card/NewMyApplet/NewMyApplet.jarsrc](../../../verifast-26.01/examples/java/Java%20Card/NewMyApplet/NewMyApplet.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/Java Card/shareable-applets/wallet.jarsrc](../../../verifast-26.01/examples/java/Java%20Card/shareable-applets/wallet.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |

## Java-Card-Tutorial

Bereich: `javacard_tutorial`

Zehn kleine Beispiele zu Zahlen, Arrays, Exceptions, Geldbörse, Rotation und Transaktionen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [javacard_tutorial/abs.java](../../../verifast-26.01/javacard_tutorial/abs.java) | Absolutwert mit Fallunterscheidung; der Randfall short -32768 ist nicht ausgeschlossen. Typen: Program. Funktionen/Methoden: abs. Stichworte: Verträge. | — |
| [javacard_tutorial/abs_except.java](../../../verifast-26.01/javacard_tutorial/abs_except.java) | Absolutwert und außergewöhnlicher Kontrollfluss. Typen: Program. Funktionen/Methoden: abs. Stichworte: Verträge. | — |
| [javacard_tutorial/abs_static.java](../../../verifast-26.01/javacard_tutorial/abs_static.java) | Absolutwert mit Vorbedingung x != -32768. Typen: Program. Funktionen/Methoden: abs. Stichworte: Verträge. | — |
| [javacard_tutorial/abs_trunc.java](../../../verifast-26.01/javacard_tutorial/abs_trunc.java) | Explizit abschneidender Cast; die aktive Nachbedingung ist nur true, nicht die Absolutwert-Eigenschaft. Typen: Program. Funktionen/Methoden: abs. Stichworte: Verträge. | — |
| [javacard_tutorial/arraylist.java](../../../verifast-26.01/javacard_tutorial/arraylist.java) | Arraybasierte Liste und ihre Operationen. Typen: ArrayList, Program. Funktionen/Methoden: getCount, get, add, test. Stichworte: Verträge, Prädikate. | — |
| [javacard_tutorial/min.java](../../../verifast-26.01/javacard_tutorial/min.java) | Beabsichtigtes Minimum dreier Zahlen, aber fehlerhafter Algorithmus: x=3, y=2, z=1 liefert 2 statt 1. Typen: Program. Funktionen/Methoden: min. Stichworte: Verträge. | — |
| [javacard_tutorial/minsep.java](../../../verifast-26.01/javacard_tutorial/minsep.java) | Gleicher fehlerhafter Minimum-Algorithmus; die Nachbedingung verwendet &*& statt &&. Typen: Program. Funktionen/Methoden: min. Stichworte: Verträge. | — |
| [javacard_tutorial/purse.java](../../../verifast-26.01/javacard_tutorial/purse.java) | Elektronische Geldbörse und Saldo-Verträge. Typen: Purse, Program. Funktionen/Methoden: deposit. Stichworte: Verträge. | — |
| [javacard_tutorial/rotate.java](../../../verifast-26.01/javacard_tutorial/rotate.java) | Beabsichtigte Arrayrotation; der Vertrag sichert nur den Speicherbereich. Vorwärtskopieren erhält die ursprünglichen Inhalte nicht allgemein. Typen: Program. Funktionen/Methoden: rotate. Stichworte: Verträge, Invarianten. | — |
| [javacard_tutorial/transaction.java](../../../verifast-26.01/javacard_tutorial/transaction.java) | Zustandsänderungen innerhalb einer Java-Card-Transaktion. Typen: MyApplet. Funktionen/Methoden: install, process. Stichworte: Verträge, Prädikate. | — |
