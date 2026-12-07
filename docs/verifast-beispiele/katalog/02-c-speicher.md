# C-Sprache und Speicher

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Zeiger, Structs, Arrays, globale Variablen, Casts, Kontrollfluss und Präprozessor.

**72 Dateien: 45 Programmquellen, 27 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## C-Sprachkonstrukte

Bereich: `examples/ (einzelne Dateien)`

Zeiger, Speicherlayout und Kontrollfluss.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/address_of_local.c](../../../verifast-26.01/examples/address_of_local.c) | Funktionen/Methoden: inc, inc_uintptr_t, address_of_param, address_of_local, address_of_local_uintptr_t, test_goto, test_goto2, …. Stichworte: Verträge, Invarianten, Prädikate. | Negativ-/Testmarkierung im Text; assume im Text |
| [examples/array_of_struct.c](../../../verifast-26.01/examples/array_of_struct.c) | Typen: student, point. Funktionen/Methoden: read_students, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/carrays.c](../../../verifast-26.01/examples/carrays.c) | Funktionen/Methoden: array_test1, array_test2, to_verify, array_test_fail, array_test_fail2. Stichworte: Verträge, Prädikate. | Negativ-/Testmarkierung im Text |
| [examples/char.c](../../../verifast-26.01/examples/char.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/close_struct_zero.c](../../../verifast-26.01/examples/close_struct_zero.c) | Funktionen/Methoden: main. Stichworte: Verträge, Allokation. | assume im Text |
| [examples/default_clause_test.c](../../../verifast-26.01/examples/default_clause_test.c) | Typen: foo. Funktionen/Methoden: isA, bothA, eitherA, allA, anyA, test. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/enums.c](../../../verifast-26.01/examples/enums.c) | Typen: day, large_numbers. Funktionen/Methoden: next_day, main. Stichworte: Verträge. | — |
| [examples/global_points_to_syntax.c](../../../verifast-26.01/examples/global_points_to_syntax.c) | Funktionen/Methoden: modify_primitive_globals_old_syntax, modify_primitive_globals_new_syntax, main. Stichworte: Verträge. | — |
| [examples/globals.c](../../../verifast-26.01/examples/globals.c) | Typen: counter. Funktionen/Methoden: m, main. Stichworte: Verträge, Allokation. | — |
| [examples/goto.c](../../../verifast-26.01/examples/goto.c) | Typen: node. Funktionen/Methoden: foo1, abs, dispose_nodes, nested_blocks, break_test. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Allokation. | — |
| [examples/noreturn.c](../../../verifast-26.01/examples/noreturn.c) | Stichworte: Verträge. | — |
| [examples/ref_points_to_syntax.c](../../../verifast-26.01/examples/ref_points_to_syntax.c) | Funktionen/Methoden: modify_int_refs_old_syntax, modify_int_refs_new_syntax, modify_uint_refs_old_syntax, modify_uint_refs_new_syntax, modify_char_refs_old_syntax, modify_char_refs_new_syntax, modify_calculated_address_new_syntax, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/static_array.c](../../../verifast-26.01/examples/static_array.c) | Typen: mystruct, point. Funktionen/Methoden: check, check_local_inits, foo, mod_ar2, main. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/struct_assignment.c](../../../verifast-26.01/examples/struct_assignment.c) | Typen: foo, bar. Funktionen/Methoden: test, test2, test3, test4, test5, test6. Stichworte: Verträge, Prädikate. | — |
| [examples/struct_fields.c](../../../verifast-26.01/examples/struct_fields.c) | Typen: foo. Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/swap.c](../../../verifast-26.01/examples/swap.c) | Typen: point. Funktionen/Methoden: swap, point_mirror, main. Stichworte: Verträge, Allokation. | — |
| [examples/switch.c](../../../verifast-26.01/examples/switch.c) | Typen: numbers. Funktionen/Methoden: m, n. Stichworte: Verträge. | — |
| [examples/switch_expr_test.c](../../../verifast-26.01/examples/switch_expr_test.c) | Typen: list, mybool. Funktionen/Methoden: test. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/switch_expr_test_bad.c](../../../verifast-26.01/examples/switch_expr_test_bad.c) | Typen: list. Funktionen/Methoden: test. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/typedef_cast.c](../../../verifast-26.01/examples/typedef_cast.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | — |
| [examples/typedefs.c](../../../verifast-26.01/examples/typedefs.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/umemcpy.c](../../../verifast-26.01/examples/umemcpy.c) | Funktionen/Methoden: umemcpy. Stichworte: Verträge. | — |
| [examples/unions.c](../../../verifast-26.01/examples/unions.c) | Typen: expr, literal_expr_info, binop_expr_info, expr_tag. Funktionen/Methoden: eval, dispose, main. Stichworte: Verträge, Prädikate, Allokation. | Dateioptionen: fwrapv |
| [examples/unions2.c](../../../verifast-26.01/examples/unions2.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/unions2_no_subobj_prov.c](../../../verifast-26.01/examples/unions2_no_subobj_prov.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/void_ignore.c](../../../verifast-26.01/examples/void_ignore.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | — |

## C-Präprozessor

Bereich: `examples/preprocessor`

Makros, Includes und die kontextunabhängige Verarbeitung von Headern.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/preprocessor/bad_circular_include.c](../../../verifast-26.01/examples/preprocessor/bad_circular_include.c) | Funktionen/Methoden: foo0. Stichworte: Verträge. | — |
| [examples/preprocessor/bad_gh_include.c](../../../verifast-26.01/examples/preprocessor/bad_gh_include.c) | Funktionen/Methoden: bar. Stichworte: Verträge. | — |
| [examples/preprocessor/bad_include.c](../../../verifast-26.01/examples/preprocessor/bad_include.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/circular_include.c](../../../verifast-26.01/examples/preprocessor/circular_include.c) | Funktionen/Methoden: foo0. Stichworte: Verträge. | — |
| [examples/preprocessor/directorytest/main.c](../../../verifast-26.01/examples/preprocessor/directorytest/main.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/preprocessor/ghost_macro.c](../../../verifast-26.01/examples/preprocessor/ghost_macro.c) | Funktionen/Methoden: main. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/headertest.c](../../../verifast-26.01/examples/preprocessor/headertest.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/preprocessor/macro_arguments.c](../../../verifast-26.01/examples/preprocessor/macro_arguments.c) | Funktionen/Methoden: test, test_ghost. Stichworte: Verträge, Lemmas. | — |
| [examples/preprocessor/macro_arguments_bad.c](../../../verifast-26.01/examples/preprocessor/macro_arguments_bad.c) | C-Quelltext | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/macro_concatenation.c](../../../verifast-26.01/examples/preprocessor/macro_concatenation.c) | Funktionen/Methoden: test_foo, test_foobar, test_foobarbaz, test_first, test_second, test_ten, test_thousand, …. Stichworte: Verträge. | — |
| [examples/preprocessor/mixed_macros.c](../../../verifast-26.01/examples/preprocessor/mixed_macros.c) | Funktionen/Methoden: test0, test1, test2, test3, test4. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/multiple_gh_include.c](../../../verifast-26.01/examples/preprocessor/multiple_gh_include.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | — |
| [examples/preprocessor/multiple_include.c](../../../verifast-26.01/examples/preprocessor/multiple_include.c) | Funktionen/Methoden: main. Stichworte: Verträge. | — |
| [examples/preprocessor/nested_bad_include.c](../../../verifast-26.01/examples/preprocessor/nested_bad_include.c) | Funktionen/Methoden: foo. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/nested_multiple_include.c](../../../verifast-26.01/examples/preprocessor/nested_multiple_include.c) | Typen: stack, node. Funktionen/Methoden: create_empty_stack, destroy_stack, push, pop. Stichworte: Verträge, Invarianten, Allokation. | — |
| [examples/preprocessor/preprocessor.c](../../../verifast-26.01/examples/preprocessor/preprocessor.c) | Stichworte: Verträge. | — |
| [examples/preprocessor/repeated_include.c](../../../verifast-26.01/examples/preprocessor/repeated_include.c) | C-Quelltext | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/preprocessor/bad_circular_include.h](../../../verifast-26.01/examples/preprocessor/bad_circular_include.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/bad_circular_include2.h](../../../verifast-26.01/examples/preprocessor/bad_circular_include2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/bad_circular_include3.h](../../../verifast-26.01/examples/preprocessor/bad_circular_include3.h) | C/C++-Header und Schnittstellenverträge. | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/bad_include.gh](../../../verifast-26.01/examples/preprocessor/bad_include.gh) | Ghost-Header / Beweisbibliothek. | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/bad_include.h](../../../verifast-26.01/examples/preprocessor/bad_include.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/circular_include.h](../../../verifast-26.01/examples/preprocessor/circular_include.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/circular_include2.h](../../../verifast-26.01/examples/preprocessor/circular_include2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/circular_include3.h](../../../verifast-26.01/examples/preprocessor/circular_include3.h) | C/C++-Header und Schnittstellenverträge. | Negativ-/Testmarkierung im Text |
| [examples/preprocessor/directorytest/header1.h](../../../verifast-26.01/examples/preprocessor/directorytest/header1.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/directorytest/subdir/header2.h](../../../verifast-26.01/examples/preprocessor/directorytest/subdir/header2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/directorytest/subdir/header3.h](../../../verifast-26.01/examples/preprocessor/directorytest/subdir/header3.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/headertest/baz.h](../../../verifast-26.01/examples/preprocessor/headertest/baz.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/headertest/foo.h](../../../verifast-26.01/examples/preprocessor/headertest/foo.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/headertest/subdir/bar.h](../../../verifast-26.01/examples/preprocessor/headertest/subdir/bar.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/multiple_include.h](../../../verifast-26.01/examples/preprocessor/multiple_include.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/multiple_include2.h](../../../verifast-26.01/examples/preprocessor/multiple_include2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/multiple_include3.h](../../../verifast-26.01/examples/preprocessor/multiple_include3.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/nested_bad_include.h](../../../verifast-26.01/examples/preprocessor/nested_bad_include.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/nested_bad_include2.h](../../../verifast-26.01/examples/preprocessor/nested_bad_include2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/nested_bad_include3.h](../../../verifast-26.01/examples/preprocessor/nested_bad_include3.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/nested_multiple_include.h](../../../verifast-26.01/examples/preprocessor/nested_multiple_include.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/nested_multiple_include1.h](../../../verifast-26.01/examples/preprocessor/nested_multiple_include1.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/nested_multiple_include2.h](../../../verifast-26.01/examples/preprocessor/nested_multiple_include2.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/nested_multiple_include3.h](../../../verifast-26.01/examples/preprocessor/nested_multiple_include3.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/preprocessor.mysh](../../../verifast-26.01/examples/preprocessor/preprocessor.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail, -disable_overflow_check |
| [examples/preprocessor/repeated_include.h](../../../verifast-26.01/examples/preprocessor/repeated_include.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/preprocessor/repeated_include2.h](../../../verifast-26.01/examples/preprocessor/repeated_include2.h) | C/C++-Header und Schnittstellenverträge. | — |

## sizeof

Bereich: `examples/sizeof`

Größenberechnung und Speicherlayout.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/sizeof/packed.c](../../../verifast-26.01/examples/sizeof/packed.c) | Typen: x, y. Funktionen/Methoden: foo. Stichworte: Verträge, Allokation. | — |
| [examples/sizeof/struct.c](../../../verifast-26.01/examples/sizeof/struct.c) | Typen: x. Funktionen/Methoden: foo. Stichworte: Verträge. | Negativ-/Testmarkierung im Text |
