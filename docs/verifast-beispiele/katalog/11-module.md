# Module, Linking und Schnittstellen

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Mehrdatei-Verifikation, dynamisches Laden, Manifeste und teilweise annotierte Komponenten.

**143 Dateien: 65 Programmquellen, 78 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Weitere Projektdateien

Bereich: `examples/ (einzelne Dateien)`

Build- und Navigationsdateien im examples-Hauptverzeichnis.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/dyncode.c](../../../verifast-26.01/examples/dyncode.c) | Zur Laufzeit erzeugten x86-Code aufrufen; spezielle Annahmen und Plattformabhängigkeit beachten. Funktionen/Methoden: main, helper. Stichworte: Verträge, Prädikate, Lemmas, Allokation. | assume im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/Makefile](../../../verifast-26.01/examples/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/examples.sln](../../../verifast-26.01/examples/examples.sln) | Visual-Studio-Projektdatei. | — |
| [examples/index.html](../../../verifast-26.01/examples/index.html) | Lokaler ursprünglicher Beispielindex. | — |

## BeepDriver

Bereich: `examples/BeepDriver`

Lad- und entladbare Module mit expliziter Initialisierung, Finalisierung und exportierten Verträgen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/BeepDriver/BeepDriver.c](../../../verifast-26.01/examples/BeepDriver/BeepDriver.c) | Funktionen/Methoden: my_beep_func, module_dispose_func. Stichworte: Verträge, Prädikate. | — |
| [examples/BeepDriver/BeepKernel.c](../../../verifast-26.01/examples/BeepDriver/BeepKernel.c) | Typen: beep_info, module. Funktionen/Methoden: pcspeaker_play, register_beep_func, unregister_beep_func, do_beep, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/BeepDriver/Modules.c](../../../verifast-26.01/examples/BeepDriver/Modules.c) | Typen: module, library. Funktionen/Methoden: load_module, unload_module. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/BeepDriver/libraries.c](../../../verifast-26.01/examples/BeepDriver/libraries.c) | Typen: loaded_lib, library. Funktionen/Methoden: load_library, library_lookup_symbol, library_free. Stichworte: Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/BeepDriver/BeepDriver.def](../../../verifast-26.01/examples/BeepDriver/BeepDriver.def) | Symbol-Exportdefinition. | — |
| [examples/BeepDriver/BeepDriver.dlsymspec](../../../verifast-26.01/examples/BeepDriver/BeepDriver.dlsymspec) | Vertrag dynamisch geladener Symbole. | — |
| [examples/BeepDriver/BeepKernel.def](../../../verifast-26.01/examples/BeepDriver/BeepKernel.def) | Symbol-Exportdefinition. | — |
| [examples/BeepDriver/BeepKernel.h](../../../verifast-26.01/examples/BeepDriver/BeepKernel.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/BeepDriver/BeepKernel.mysh](../../../verifast-26.01/examples/BeepDriver/BeepKernel.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/BeepDriver/Makefile](../../../verifast-26.01/examples/BeepDriver/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/BeepDriver/Modules.h](../../../verifast-26.01/examples/BeepDriver/Modules.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/BeepDriver/libraries.h](../../../verifast-26.01/examples/BeepDriver/libraries.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/BeepDriver/libraries.vfmanifest](../../../verifast-26.01/examples/BeepDriver/libraries.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |

## MockKernel

Bereich: `examples/MockKernel`

Server mit dynamisch ladbaren Modulen; AdderModule und Schnittstellen für Bibliotheken, Sockets und Threads.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/MockKernel/AdderModule.c](../../../verifast-26.01/examples/MockKernel/AdderModule.c) | Typen: lock, file_ops, device. Funktionen/Methoden: adder_open, adder_read, adder_write, adder_close, module_dispose. Stichworte: Verträge, Prädikate. | — |
| [examples/MockKernel/MockKernel.c](../../../verifast-26.01/examples/MockKernel/MockKernel.c) | Typen: module, device, file_ops, lock, reader, …. Funktionen/Methoden: register_device, unregister_device, use_device, handle_connection, main. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/MockKernel/libraries.c](../../../verifast-26.01/examples/MockKernel/libraries.c) | Typen: loaded_lib, library. Funktionen/Methoden: load_library, library_lookup_symbol, library_free. Stichworte: Allokation. | — |
| [examples/MockKernel/lists.c](../../../verifast-26.01/examples/MockKernel/lists.c) | Funktionen/Methoden: lseg_append, lseg_append_final, lseg_add, linked_list_remove. Stichworte: Verträge, Invarianten, Lemmas. | — |
| [examples/MockKernel/sockets.c](../../../verifast-26.01/examples/MockKernel/sockets.c) | Typen: sockaddr_in, server_socket, reader, string_buffer, writer, …. Funktionen/Methoden: print_socket_error_message, socket_create_and_listen, socket_accept, socket_create, create_server_socket, reader_read_line, reader_read_line_as_string, …. Stichworte: Allokation. | — |
| [examples/MockKernel/stringBuffers.c](../../../verifast-26.01/examples/MockKernel/stringBuffers.c) | Typen: string_buffer. Funktionen/Methoden: string_buffer_to_string, create_string_buffer, string_buffer_get_chars, string_buffer_get_length, string_buffer_clear, string_buffer_append_chars, string_buffer_append_string_buffer, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/MockKernel/threading.c](../../../verifast-26.01/examples/MockKernel/threading.c) | Typen: run_closure, lock. Funktionen/Methoden: thread_start, create_lock, lock_acquire, lock_release, lock_dispose. Stichworte: Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/MockKernel/AdderModule.def](../../../verifast-26.01/examples/MockKernel/AdderModule.def) | Symbol-Exportdefinition. | — |
| [examples/MockKernel/Makefile](../../../verifast-26.01/examples/MockKernel/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/MockKernel/MockKernel.def](../../../verifast-26.01/examples/MockKernel/MockKernel.def) | Symbol-Exportdefinition. | — |
| [examples/MockKernel/MockKernel.h](../../../verifast-26.01/examples/MockKernel/MockKernel.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/MockKernel/MockKernel.mysh](../../../verifast-26.01/examples/MockKernel/MockKernel.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -assume_no_subobject_provenance, -fno-strict-aliasing |
| [examples/MockKernel/MockKernelModule.dlsymspec](../../../verifast-26.01/examples/MockKernel/MockKernelModule.dlsymspec) | Vertrag dynamisch geladener Symbole. | — |
| [examples/MockKernel/contrib.gh](../../../verifast-26.01/examples/MockKernel/contrib.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/MockKernel/contrib.vfmanifest](../../../verifast-26.01/examples/MockKernel/contrib.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/MockKernel/ghost_sets.gh](../../../verifast-26.01/examples/MockKernel/ghost_sets.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/MockKernel/ghost_sets.vfmanifest](../../../verifast-26.01/examples/MockKernel/ghost_sets.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/MockKernel/libraries.h](../../../verifast-26.01/examples/MockKernel/libraries.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/MockKernel/libraries.vfmanifest](../../../verifast-26.01/examples/MockKernel/libraries.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/MockKernel/lists.h](../../../verifast-26.01/examples/MockKernel/lists.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/MockKernel/lists.vfmanifest](../../../verifast-26.01/examples/MockKernel/lists.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/MockKernel/sockets.h](../../../verifast-26.01/examples/MockKernel/sockets.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/MockKernel/sockets.vfmanifest](../../../verifast-26.01/examples/MockKernel/sockets.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/MockKernel/stringBuffers.h](../../../verifast-26.01/examples/MockKernel/stringBuffers.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/MockKernel/threading.h](../../../verifast-26.01/examples/MockKernel/threading.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/MockKernel/threading.vfmanifest](../../../verifast-26.01/examples/MockKernel/threading.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |

## Eigene VeriFast-Bibliotheksumgebung

Bereich: `examples/custom_bindir`

Alternatives bin-Verzeichnis mit eigener Prelude- und Standardbibliotheks-Spezifikation.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/custom_bindir/main.c](../../../verifast-26.01/examples/custom_bindir/main.c) | Funktionen/Methoden: main. Stichworte: Verträge, Allokation. | — |
| [examples/custom_bindir/test.c](../../../verifast-26.01/examples/custom_bindir/test.c) | Funktionen/Methoden: test. Stichworte: Verträge, Allokation. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/custom_bindir/bin/stdlib/crt.dll.vfmanifest](../../../verifast-26.01/examples/custom_bindir/bin/stdlib/crt.dll.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/custom_bindir/bin/stdlib/malloc.h](../../../verifast-26.01/examples/custom_bindir/bin/stdlib/malloc.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/custom_bindir/bin/stdlib/prelude.h](../../../verifast-26.01/examples/custom_bindir/bin/stdlib/prelude.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/custom_bindir/custom_bindir.mysh](../../../verifast-26.01/examples/custom_bindir/custom_bindir.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/custom_bindir/test.h](../../../verifast-26.01/examples/custom_bindir/test.h) | C/C++-Header und Schnittstellenverträge. | — |

## Statisches und dynamisches Linking

Bereich: `examples/linking`

Mehrdatei-Projekte, DLLs, Imports, Manifeste und exportierte Funktionsverträge.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/linking/clash_with_vfbin/lemma_redef.c](../../../verifast-26.01/examples/linking/clash_with_vfbin/lemma_redef.c) | Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/linking/dll_uses_dll/dll1_source1.c](../../../verifast-26.01/examples/linking/dll_uses_dll/dll1_source1.c) | Typen: struct_dll1. Funktionen/Methoden: get_struct_dll1, free_struct_dll1. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/linking/dll_uses_dll/dll1_source2.c](../../../verifast-26.01/examples/linking/dll_uses_dll/dll1_source2.c) | Typen: struct_dll2. Funktionen/Methoden: get_struct_dll2_stub, free_struct_dll2_stub. Stichworte: Verträge. | — |
| [examples/linking/dll_uses_dll/dll2_source.c](../../../verifast-26.01/examples/linking/dll_uses_dll/dll2_source.c) | Typen: struct_dll2. Funktionen/Methoden: get_struct_dll2, free_struct_dll2. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/linking/dll_uses_dll/main.c](../../../verifast-26.01/examples/linking/dll_uses_dll/main.c) | Typen: struct_global, struct_dll1, struct_dll2. Funktionen/Methoden: main. Stichworte: Verträge, Allokation. | — |
| [examples/linking/double_declares/pred_redeclaration_invalid.c](../../../verifast-26.01/examples/linking/double_declares/pred_redeclaration_invalid.c) | Stichworte: Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/linking/double_declares/pred_redeclaration_valid.c](../../../verifast-26.01/examples/linking/double_declares/pred_redeclaration_valid.c) | Stichworte: Prädikate. | — |
| [examples/linking/double_declares/struct_redeclaration_invalid.c](../../../verifast-26.01/examples/linking/double_declares/struct_redeclaration_invalid.c) | Typen: structure. | Negativ-/Testmarkierung im Text |
| [examples/linking/double_dll_defines/dll_source1.c](../../../verifast-26.01/examples/linking/double_dll_defines/dll_source1.c) | Typen: struct_dll. Funktionen/Methoden: func, get_struct_dll, free_struct_dll. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/linking/double_dll_defines/dll_source2.c](../../../verifast-26.01/examples/linking/double_dll_defines/dll_source2.c) | Typen: struct_dll. Funktionen/Methoden: func, get_struct_dll, free_struct_dll. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/linking/double_dll_defines/main.c](../../../verifast-26.01/examples/linking/double_dll_defines/main.c) | Typen: struct_dll. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/linking/double_dll_defines/main2.c](../../../verifast-26.01/examples/linking/double_dll_defines/main2.c) | Typen: struct_dll. Funktionen/Methoden: func, main. Stichworte: Verträge. | — |
| [examples/linking/double_dll_defines/main3.c](../../../verifast-26.01/examples/linking/double_dll_defines/main3.c) | Typen: struct_dll. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/linking/double_dll_defines/main4.c](../../../verifast-26.01/examples/linking/double_dll_defines/main4.c) | Typen: struct_dll. Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | — |
| [examples/linking/include_paths/lib.c](../../../verifast-26.01/examples/linking/include_paths/lib.c) | Funktionen/Methoden: func. Stichworte: Verträge. | — |
| [examples/linking/include_paths/main.c](../../../verifast-26.01/examples/linking/include_paths/main.c) | Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/linking/simple_pred/give_pred_body.c](../../../verifast-26.01/examples/linking/simple_pred/give_pred_body.c) | Stichworte: Prädikate. | — |
| [examples/linking/simple_pred/give_pred_body2.c](../../../verifast-26.01/examples/linking/simple_pred/give_pred_body2.c) | Stichworte: Prädikate. | — |
| [examples/linking/simple_pred/give_pred_body_main.c](../../../verifast-26.01/examples/linking/simple_pred/give_pred_body_main.c) | Funktionen/Methoden: test, main. Stichworte: Verträge, Prädikate. | — |
| [examples/linking/simple_pred/give_pred_double_body.c](../../../verifast-26.01/examples/linking/simple_pred/give_pred_double_body.c) | Stichworte: Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/linking/simple_pred/prelude_redef.c](../../../verifast-26.01/examples/linking/simple_pred/prelude_redef.c) | Funktionen/Methoden: main. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/linking/simple_pred/private_pred.c](../../../verifast-26.01/examples/linking/simple_pred/private_pred.c) | Stichworte: Prädikate. | — |
| [examples/linking/simple_pred/use_pred_abstract.c](../../../verifast-26.01/examples/linking/simple_pred/use_pred_abstract.c) | Funktionen/Methoden: test. Stichworte: Verträge. | — |
| [examples/linking/simple_pred/use_pred_body.c](../../../verifast-26.01/examples/linking/simple_pred/use_pred_body.c) | Funktionen/Methoden: func. Stichworte: Verträge. | — |
| [examples/linking/simple_pred/use_pred_body_main.c](../../../verifast-26.01/examples/linking/simple_pred/use_pred_body_main.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/linking/simple_struct/give_struct_body.c](../../../verifast-26.01/examples/linking/simple_struct/give_struct_body.c) | Typen: test. | — |
| [examples/linking/simple_struct/give_struct_body_main.c](../../../verifast-26.01/examples/linking/simple_struct/give_struct_body_main.c) | Typen: test. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/linking/simple_struct/give_struct_double_body.c](../../../verifast-26.01/examples/linking/simple_struct/give_struct_double_body.c) | Typen: test. | Negativ-/Testmarkierung im Text |
| [examples/linking/simple_struct/use_struct_body.c](../../../verifast-26.01/examples/linking/simple_struct/use_struct_body.c) | Funktionen/Methoden: func. Stichworte: Verträge. | — |
| [examples/linking/simple_struct/use_struct_body_main.c](../../../verifast-26.01/examples/linking/simple_struct/use_struct_body_main.c) | Typen: test. Funktionen/Methoden: main. Stichworte: Verträge, Allokation. | — |
| [examples/linking/user_defined_vroots/mylib/lib/mylib.c](../../../verifast-26.01/examples/linking/user_defined_vroots/mylib/lib/mylib.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/linking/user_defined_vroots/myprogram/myprogram.c](../../../verifast-26.01/examples/linking/user_defined_vroots/myprogram/myprogram.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/linking/user_defined_vroots/yourlib/lib/yourlib.c](../../../verifast-26.01/examples/linking/user_defined_vroots/yourlib/lib/yourlib.c) | Stichworte: Verträge, Lemmas. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/linking/clash_with_vfbin/raw_ghost_lists.gh](../../../verifast-26.01/examples/linking/clash_with_vfbin/raw_ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/linking/dll_uses_dll/Makefile](../../../verifast-26.01/examples/linking/dll_uses_dll/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/linking/dll_uses_dll/dll1.h](../../../verifast-26.01/examples/linking/dll_uses_dll/dll1.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/dll_uses_dll/dll2.h](../../../verifast-26.01/examples/linking/dll_uses_dll/dll2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/dll_uses_dll/dll2.vfmanifest](../../../verifast-26.01/examples/linking/dll_uses_dll/dll2.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/linking/double_declares/header1.h](../../../verifast-26.01/examples/linking/double_declares/header1.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/double_declares/header2.h](../../../verifast-26.01/examples/linking/double_declares/header2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/double_dll_defines/Makefile](../../../verifast-26.01/examples/linking/double_dll_defines/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/linking/double_dll_defines/dll.h](../../../verifast-26.01/examples/linking/double_dll_defines/dll.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/include_paths/GNUmakefile](../../../verifast-26.01/examples/linking/include_paths/GNUmakefile) | Projektbegleitdatei. | — |
| [examples/linking/include_paths/include_paths.mysh](../../../verifast-26.01/examples/linking/include_paths/include_paths.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/linking/include_paths/sub1/header.h](../../../verifast-26.01/examples/linking/include_paths/sub1/header.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/include_paths/sub1/sub2/header.h](../../../verifast-26.01/examples/linking/include_paths/sub1/sub2/header.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/linking.mysh](../../../verifast-26.01/examples/linking/linking.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail |
| [examples/linking/simple_pred/abstract_pred.h](../../../verifast-26.01/examples/linking/simple_pred/abstract_pred.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/simple_pred/abstract_pred2.h](../../../verifast-26.01/examples/linking/simple_pred/abstract_pred2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/simple_pred/nonabstract_pred.h](../../../verifast-26.01/examples/linking/simple_pred/nonabstract_pred.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/simple_struct/struct_body.h](../../../verifast-26.01/examples/linking/simple_struct/struct_body.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/simple_struct/struct_nobody.h](../../../verifast-26.01/examples/linking/simple_struct/struct_nobody.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/linking/user_defined_vroots/mylib/include/mylib.gh](../../../verifast-26.01/examples/linking/user_defined_vroots/mylib/include/mylib.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/linking/user_defined_vroots/yourlib/include/yourlib.gh](../../../verifast-26.01/examples/linking/user_defined_vroots/yourlib/include/yourlib.gh) | Ghost-Header / Beweisbibliothek. | — |

## Modulimporte

Bereich: `examples/module_imports`

Modulare Verträge und Abhängigkeiten über Dateigrenzen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/module_imports/circular_deps/a.c](../../../verifast-26.01/examples/module_imports/circular_deps/a.c) | Funktionen/Methoden: a_init, main. Stichworte: Verträge. | — |
| [examples/module_imports/circular_deps/b.c](../../../verifast-26.01/examples/module_imports/circular_deps/b.c) | Funktionen/Methoden: b_init. Stichworte: Verträge. | — |
| [examples/module_imports/client.c](../../../verifast-26.01/examples/module_imports/client.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/module_imports/fail_client.c](../../../verifast-26.01/examples/module_imports/fail_client.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/module_imports/mymodule.c](../../../verifast-26.01/examples/module_imports/mymodule.c) | Funktionen/Methoden: mymodule_init, mymodule_destroy, mymodule_set, mymodule_get, mymodule_get_count. Stichworte: Verträge, Prädikate. | — |
| [examples/module_imports/mysubmodule.c](../../../verifast-26.01/examples/module_imports/mysubmodule.c) | Funktionen/Methoden: mysubmodule_init, mysubmodule_increment, mysubmodule_get, mysubmodule_destroy. Stichworte: Verträge, Prädikate. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/module_imports/circular_deps/a.h](../../../verifast-26.01/examples/module_imports/circular_deps/a.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/module_imports/circular_deps/b.h](../../../verifast-26.01/examples/module_imports/circular_deps/b.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/module_imports/module_imports.mysh](../../../verifast-26.01/examples/module_imports/module_imports.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/module_imports/mymodule.h](../../../verifast-26.01/examples/module_imports/mymodule.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/module_imports/mysubmodule.h](../../../verifast-26.01/examples/module_imports/mysubmodule.h) | C/C++-Header und Schnittstellenverträge. | — |

## Teilweise annotierter Code

Bereich: `examples/reduced_annotations`

C- und Java-Module mit reduzierten Annotationen. Geprüfter und nicht spezifizierter Code darf nicht gleichgesetzt werden.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/reduced_annotations/c_language/main.c](../../../verifast-26.01/examples/reduced_annotations/c_language/main.c) | Funktionen/Methoden: not_annotated_main1, main, not_annotated_main2, not_annotated_inc_main, annotated_inc_main, not_annotated_main3. Stichworte: Verträge, Prädikate. | — |
| [examples/reduced_annotations/c_language/partially_annotated1.c](../../../verifast-26.01/examples/reduced_annotations/c_language/partially_annotated1.c) | Funktionen/Methoden: not_annotated_inc_h_1, not_annotated_c_1_1, annotated_inc_1_1, not_annotated_c_1_2, annotated_inc_1_2, not_annotated_c_1_3. Stichworte: Verträge. | — |
| [examples/reduced_annotations/c_language/partially_annotated2.c](../../../verifast-26.01/examples/reduced_annotations/c_language/partially_annotated2.c) | Funktionen/Methoden: not_annotated_inc_h_2, not_annotated_c_2_1, annotated_inc_2_1, not_annotated_c_2_2, annotated_inc_2_2, not_annotated_c_2_3. Stichworte: Verträge. | — |
| [examples/reduced_annotations/java_language/Main.java](../../../verifast-26.01/examples/reduced_annotations/java_language/Main.java) | Typen: NotAnnotatedClassMain_1, Main, NotAnnotatedClassMain_3. Funktionen/Methoden: NotAnnotatedMethodMain_1_1, main, NotAnnotatedMethodMain_1, annotatedIncMain, notAnnotatedIncMain, NotAnnotatedMethodMain_2, NotAnnotatedMethodMain_3_1. Stichworte: Verträge, Prädikate. | — |
| [examples/reduced_annotations/java_language/PartiallyAnnotated1.java](../../../verifast-26.01/examples/reduced_annotations/java_language/PartiallyAnnotated1.java) | Typen: NotAnnotatedClass1_1, PartiallyAnnotated1, NotAnnotatedClass1_3. Funktionen/Methoden: NotAnnotatedClass1_1_1, annotatedIncInterface1_1, NotAnnotatedIncInterface1, annotatedIncInterface1_2, annotatedIncClass1, NotAnnotatedClass1_3_1. Stichworte: Verträge, Prädikate. | — |
| [examples/reduced_annotations/java_language/PartiallyAnnotated2.java](../../../verifast-26.01/examples/reduced_annotations/java_language/PartiallyAnnotated2.java) | Typen: NotAnnotatedClass2_1, PartiallyAnnotated2, NotAnnotatedClass2_3. Funktionen/Methoden: NotAnnotatedClass2_1_1, annotatedIncInterface2_1, NotAnnotatedIncInterface2, annotatedIncInterface2_2, annotatedIncClass2, NotAnnotatedClass2_3_1. Stichworte: Verträge, Prädikate. | — |
| [examples/reduced_annotations/java_language/PartiallyAnnotatedInterface1.java](../../../verifast-26.01/examples/reduced_annotations/java_language/PartiallyAnnotatedInterface1.java) | Typen: NotAnnotatedInterface1_1, PartiallyAnnotatedInterface1, NotAnnotatedInterface1_3. Funktionen/Methoden: NotAnnotatedInterface1_1_1, annotatedIncInterface1_1, NotAnnotatedIncInterface1, annotatedIncInterface1_2, NotAnnotatedInterface1_3_1. Stichworte: Verträge. | — |
| [examples/reduced_annotations/java_language/PartiallyAnnotatedInterface2.java](../../../verifast-26.01/examples/reduced_annotations/java_language/PartiallyAnnotatedInterface2.java) | Typen: NotAnnotatedInterface2_1, PartiallyAnnotatedInterface2, NotAnnotatedInterface2_3. Funktionen/Methoden: NotAnnotatedInterface2_1_1, annotatedIncInterface2_1, NotAnnotatedIncInterface2, annotatedIncInterface2_2, NotAnnotatedInterface2_3_1. Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/reduced_annotations/c_language/Makefile](../../../verifast-26.01/examples/reduced_annotations/c_language/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/reduced_annotations/c_language/partially_annotated1.h](../../../verifast-26.01/examples/reduced_annotations/c_language/partially_annotated1.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/reduced_annotations/c_language/partially_annotated2.h](../../../verifast-26.01/examples/reduced_annotations/c_language/partially_annotated2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/reduced_annotations/c_language/verify.mysh](../../../verifast-26.01/examples/reduced_annotations/c_language/verify.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/reduced_annotations/java_language/Makefile](../../../verifast-26.01/examples/reduced_annotations/java_language/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/reduced_annotations/java_language/PartiallyAnnotated2.javaspec](../../../verifast-26.01/examples/reduced_annotations/java_language/PartiallyAnnotated2.javaspec) | Java-API-Verträge. | — |
| [examples/reduced_annotations/java_language/PartiallyAnnotatedInterface2.javaspec](../../../verifast-26.01/examples/reduced_annotations/java_language/PartiallyAnnotatedInterface2.javaspec) | Java-API-Verträge. | — |
| [examples/reduced_annotations/java_language/main.jarsrc](../../../verifast-26.01/examples/reduced_annotations/java_language/main.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/reduced_annotations/java_language/submodule2.jarspec](../../../verifast-26.01/examples/reduced_annotations/java_language/submodule2.jarspec) | Java-Modulspezifikation. | — |
| [examples/reduced_annotations/java_language/submodule2.jarsrc](../../../verifast-26.01/examples/reduced_annotations/java_language/submodule2.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/reduced_annotations/java_language/verify.mysh](../../../verifast-26.01/examples/reduced_annotations/java_language/verify.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/reduced_annotations/reduced_annotations.mysh](../../../verifast-26.01/examples/reduced_annotations/reduced_annotations.mysh) | Verifikations-/Testszenario für mysh. | — |

## Relaxed-Modulverträge

Bereich: `examples/relaxed`

Module und Clients mit gelockerten Schnittstellen; Start über relaxed.mysh.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/relaxed/arc/arc.c](../../../verifast-26.01/examples/relaxed/arc/arc.c) | Typen: arc. Funktionen/Methoden: create_counting, counting_split_ticket, counting_destroy_ticket, counting_done, create_relaxed_ullong, destroy_relaxed_ullong, relaxed_ullong_tied_resource_separate, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/relaxed/lock.c](../../../verifast-26.01/examples/relaxed/lock.c) | Funktionen/Methoden: release_lock, acquire_lock, new_lock, dup_lock. Stichworte: Verträge, Invarianten, Prädikate, Lemmas. | — |
| [examples/relaxed/lock_client.c](../../../verifast-26.01/examples/relaxed/lock_client.c) | Funktionen/Methoden: sender, receiver, main. Stichworte: Verträge, Invarianten, Prädikate. | — |
| [examples/relaxed/message_passing.c](../../../verifast-26.01/examples/relaxed/message_passing.c) | Funktionen/Methoden: sender, receiver_a, receiver_b, main. Stichworte: Verträge, Invarianten, Prädikate, Fixpunkte. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/relaxed/lock.h](../../../verifast-26.01/examples/relaxed/lock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/relaxed/relaxed.h](../../../verifast-26.01/examples/relaxed/relaxed.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/relaxed/relaxed.mysh](../../../verifast-26.01/examples/relaxed/relaxed.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/relaxed/relaxed.vfmanifest](../../../verifast-26.01/examples/relaxed/relaxed.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
