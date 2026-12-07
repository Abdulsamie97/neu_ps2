# Schleifen und Terminierung

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Schleifenverträge, decreases, wohlfundierte Rekursion und modulare Terminierungsbeweise.

**113 Dateien: 58 Programmquellen, 55 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Schleifenverträge und Rekursion

Bereich: `examples/ (einzelne Dateien)`

Schleifenbeweise, decreases und wohlfundierte Definitionen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/decreases.c](../../../verifast-26.01/examples/decreases.c) | Funktionen/Methoden: m, le_mult_compat. Stichworte: Verträge, Invarianten, Terminierung, Lemmas. | — |
| [examples/ifs.c](../../../verifast-26.01/examples/ifs.c) | Zusätzliche invariant-Anweisungen begrenzen die Pfadexplosion unabhängiger if-Anweisungen. Funktionen/Methoden: random, main. Stichworte: Verträge, Invarianten. | — |
| [examples/mutually_recursive_fns_simple.c](../../../verifast-26.01/examples/mutually_recursive_fns_simple.c) | Funktionen/Methoden: is_odd, is_even, is_odd_def, is_even_def, is_even_nat. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/tuerk.c](../../../verifast-26.01/examples/tuerk.c) | Typen: node. Funktionen/Methoden: nodes_inv, list_length_rec, list_length_iter, list_length_iter_return. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/tuerk_explicit.c](../../../verifast-26.01/examples/tuerk_explicit.c) | Typen: node. Funktionen/Methoden: nodes_inv, list_length, list_length_alt. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/wf_fact_manual.c](../../../verifast-26.01/examples/wf_fact_manual.c) | Funktionen/Methoden: fact, fact_approx_0, fact_approx_1, fact_approx_2, fact_approx_n, fact_approx_nplus1, fact_step, …. Stichworte: Verträge, Terminierung, Lemmas, Fixpunkte. | — |
| [examples/wf_func1.c](../../../verifast-26.01/examples/wf_func1.c) | Funktionen/Methoden: sum, sum_of_range. Stichworte: Verträge, Terminierung, Fixpunkte. | — |
| [examples/wf_func1_manual.c](../../../verifast-26.01/examples/wf_func1_manual.c) | Typen: range__args. Funktionen/Methoden: range__measure, range_def. Stichworte: Verträge, Terminierung, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [examples/wf_func2.c](../../../verifast-26.01/examples/wf_func2.c) | Funktionen/Methoden: fill. Stichworte: Verträge. | — |
| [examples/wf_func2_manual.c](../../../verifast-26.01/examples/wf_func2_manual.c) | Typen: n_times__args. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [examples/wf_func_proof.c](../../../verifast-26.01/examples/wf_func_proof.c) | Funktionen/Methoden: iter. Stichworte: Verträge, Lemmas, Fixpunkte. | — |

## Terminierung in Java

Bereich: `examples/java/termination`

Terminierung objektorientierter Programme mit dynamisch gebundenen Methoden; siehe die lokale README.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/termination/AbstractObjectConstruction.java](../../../verifast-26.01/examples/java/termination/AbstractObjectConstruction.java) | Typen: Func, Util, ZeroFunc, PlusOneFunc, Main. Funktionen/Methoden: getClass_le_level, apply, deriv, create, main. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/java/termination/Ackermann.java](../../../verifast-26.01/examples/java/termination/Ackermann.java) | Typen: MathImpl, Math. Funktionen/Methoden: ackermannIter, ackermann. Stichworte: Verträge, Terminierung. | — |
| [examples/java/termination/Beep.java](../../../verifast-26.01/examples/java/termination/Beep.java) | Typen: OS, Beeper, Main. Funktionen/Methoden: beep, beepForever, main. Stichworte: Verträge, Terminierung, Prädikate. | — |
| [examples/java/termination/Dining.java](../../../verifast-26.01/examples/java/termination/Dining.java) | Typen: Counter, Philosopher, Dining. Funktionen/Methoden: run, main. Stichworte: Verträge, Terminierung, Prädikate. | — |
| [examples/java/termination/IsEvenFunc.java](../../../verifast-26.01/examples/java/termination/IsEvenFunc.java) | Typen: IsEvenFunc, IsOddFunc, Util, MyIsEvenFunc, MyIsOddFunc, …. Funktionen/Methoden: getClass_le_level, isEven, isOdd, main. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/java/termination/PlusOneFunc.java](../../../verifast-26.01/examples/java/termination/PlusOneFunc.java) | Typen: Func, Util, ZeroFunc, PlusOneFunc, Main. Funktionen/Methoden: getClass_le_level, apply, deriv, main. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/java/termination/ProdCons.java](../../../verifast-26.01/examples/java/termination/ProdCons.java) | Typen: Consumer, ProdCons. Funktionen/Methoden: run, main. Stichworte: Verträge, Invarianten, Terminierung, Prädikate. | — |
| [examples/java/termination/Reverse.java](../../../verifast-26.01/examples/java/termination/Reverse.java) | Typen: List, ListUtil, Cons, Main. Funktionen/Methoden: List_inv, List_weaken, List_opt_weaken, getHead, getTail, reverseAppend, reverseAppend_opt, …. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/java/termination/Set.java](../../../verifast-26.01/examples/java/termination/Set.java) | Typen: Set, SetHelper, Empty, Insert, Util, …. Funktionen/Methoden: getClass_le_level, contains, intersects, create, main. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/java/termination/SqrtCache.java](../../../verifast-26.01/examples/java/termination/SqrtCache.java) | Typen: DoubleMap, Math, Main. Funktionen/Methoden: containsKey, get, put, sqrt_, sqrt, sqrtCached, main. Stichworte: Verträge, Terminierung, Prädikate. | — |
| [examples/java/termination/Stack.java](../../../verifast-26.01/examples/java/termination/Stack.java) | Typen: Node, StackHelper, Stack, Pusher, Popper, …. Funktionen/Methoden: pushIter, get, compareAndSet, popIter, push, pop, run, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/java/termination/SumFunc.java](../../../verifast-26.01/examples/java/termination/SumFunc.java) | Typen: Func, Util, ZeroFunc, PlusOneFunc, SumFunc, …. Funktionen/Methoden: getClass_le_level, apply, deriv, sum, double_, create, main. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | — |
| [examples/java/termination/ThreadPool.java](../../../verifast-26.01/examples/java/termination/ThreadPool.java) | Typen: Task, Item, ThreadPoolHelper, TaskItem, ShutdownItem, …. Funktionen/Methoden: run, work, wait_level_below_object_wait_levels_within_range, addTask, shutDown, doWork, main. Stichworte: Verträge, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/java/termination/tests/CtorSelfCall.java](../../../verifast-26.01/examples/java/termination/tests/CtorSelfCall.java) | Typen: Foo. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |
| [examples/java/termination/tests/MutualCall1.java](../../../verifast-26.01/examples/java/termination/tests/MutualCall1.java) | Typen: MutualCall. Funktionen/Methoden: bar, baz. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |
| [examples/java/termination/tests/MutualCall2.java](../../../verifast-26.01/examples/java/termination/tests/MutualCall2.java) | Typen: Bar, Baz. Funktionen/Methoden: bar, baz. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |
| [examples/java/termination/tests/MutualCtorCall.java](../../../verifast-26.01/examples/java/termination/tests/MutualCtorCall.java) | Typen: Foo, Bar. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |
| [examples/java/termination/tests/SelfCall.java](../../../verifast-26.01/examples/java/termination/tests/SelfCall.java) | Typen: SelfCall. Funktionen/Methoden: foo. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |
| [examples/java/termination/tests/SimpleTermination.java](../../../verifast-26.01/examples/java/termination/tests/SimpleTermination.java) | Typen: SimpleTermination, AnotherClass, Foo. Funktionen/Methoden: foo, bar, quux. Stichworte: Verträge, Invarianten, Terminierung. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/java/termination/AbstractObjectConstruction.jarsrc](../../../verifast-26.01/examples/java/termination/AbstractObjectConstruction.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/Ackermann.jarsrc](../../../verifast-26.01/examples/java/termination/Ackermann.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/Atomics.jarspec](../../../verifast-26.01/examples/java/termination/Atomics.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/termination/Atomics.javaspec](../../../verifast-26.01/examples/java/termination/Atomics.javaspec) | Java-API-Verträge. | — |
| [examples/java/termination/Beep.jarsrc](../../../verifast-26.01/examples/java/termination/Beep.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/Dining.jarsrc](../../../verifast-26.01/examples/java/termination/Dining.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/GhostBags.jarspec](../../../verifast-26.01/examples/java/termination/GhostBags.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/termination/GhostBags.javaspec](../../../verifast-26.01/examples/java/termination/GhostBags.javaspec) | Java-API-Verträge. | — |
| [examples/java/termination/IsEvenFunc.jarsrc](../../../verifast-26.01/examples/java/termination/IsEvenFunc.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/PlusOneFunc.jarsrc](../../../verifast-26.01/examples/java/termination/PlusOneFunc.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/ProdCons.jarsrc](../../../verifast-26.01/examples/java/termination/ProdCons.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/README.md](../../../verifast-26.01/examples/java/termination/README.md) | Mitgelieferte Dokumentation | — |
| [examples/java/termination/Reverse.jarsrc](../../../verifast-26.01/examples/java/termination/Reverse.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/Set.jarsrc](../../../verifast-26.01/examples/java/termination/Set.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/SqrtCache.jarsrc](../../../verifast-26.01/examples/java/termination/SqrtCache.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/Stack.jarsrc](../../../verifast-26.01/examples/java/termination/Stack.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/SumFunc.jarsrc](../../../verifast-26.01/examples/java/termination/SumFunc.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/ThreadPool.jarsrc](../../../verifast-26.01/examples/java/termination/ThreadPool.jarsrc) | Java-Quellmodul / Verifikations-Einstieg. | — |
| [examples/java/termination/Threading.jarspec](../../../verifast-26.01/examples/java/termination/Threading.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/termination/Threading.javaspec](../../../verifast-26.01/examples/java/termination/Threading.javaspec) | Java-API-Verträge. | — |
| [examples/java/termination/_call_perms.jarspec](../../../verifast-26.01/examples/java/termination/_call_perms.jarspec) | Java-Modulspezifikation. | — |
| [examples/java/termination/_call_perms.javaspec](../../../verifast-26.01/examples/java/termination/_call_perms.javaspec) | Java-API-Verträge. | — |
| [examples/java/termination/termination.mysh](../../../verifast-26.01/examples/java/termination/termination.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -disable_overflow_check |
| [examples/java/termination/tests/tests.mysh](../../../verifast-26.01/examples/java/termination/tests/tests.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_should_fail |

## Modulare Terminierung

Bereich: `examples/termination`

Call-Permissions, dynamische Aufrufe und nebenläufige Terminierungsbeweise. Die mitgelieferten mysh-Dateien enthalten die Aufrufe.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/termination/ackermann.c](../../../verifast-26.01/examples/termination/ackermann.c) | Funktionen/Methoden: ackermann_iter, ackermann. Stichworte: Verträge, Terminierung, Fixpunkte. | — |
| [examples/termination/concurrent/channels.c](../../../verifast-26.01/examples/termination/concurrent/channels.c) | Typen: channel. Funktionen/Methoden: channel_create_send_token, channel_handle_split, channel_handle_merge, level_all_above_below, level_all_above_or_eq_below, channel_send, channel_receive, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/termination/concurrent/credit_objects.c](../../../verifast-26.01/examples/termination/concurrent/credit_objects.c) | Typen: ids. Funktionen/Methoden: n_times_inv, create_credit_object, create_debit, debit_dispose, credit_object_block, credit_object_unblock, credit_object_acquire, …. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/termination/concurrent/ghost_counters.c](../../../verifast-26.01/examples/termination/concurrent/ghost_counters.c) | Funktionen/Methoden: real_of_nat, real_of_int, real_sum, note, real_lt_trans, split, merge, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/termination/concurrent/ghost_lists.c](../../../verifast-26.01/examples/termination/concurrent/ghost_lists.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/termination/concurrent/ghost_maps.c](../../../verifast-26.01/examples/termination/concurrent/ghost_maps.c) | Typen: node_type. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/termination/concurrent/levels.c](../../../verifast-26.01/examples/termination/concurrent/levels.c) | Funktionen/Methoden: real_of_level, real_lt, real_gt, real_min, real_max, note, real_min_le, …. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/termination/concurrent/mutexes.c](../../../verifast-26.01/examples/termination/concurrent/mutexes.c) | Typen: mutex. Funktionen/Methoden: real_sum, call_obligation_helper, real_sum_append, dummy_lemma, mutex_acquire, sep, unsep, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/termination/concurrent/obligations.c](../../../verifast-26.01/examples/termination/concurrent/obligations.c) | Funktionen/Methoden: n_times_inv, is_thread_not_calling, create_obligation_scope, join_obligation_scope, level_above_or_eq, is_thread_calling_below, thread_calling_below_step, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/termination/concurrent/obspace_credit_objects.c](../../../verifast-26.01/examples/termination/concurrent/obspace_credit_objects.c) | Funktionen/Methoden: create_obspace_credit_object, obspace_credit_object_get_info, create_obspace_debit, body, body1, obspace_debit_dispose. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/termination/concurrent/prodcons.c](../../../verifast-26.01/examples/termination/concurrent/prodcons.c) | Typen: info. Funktionen/Methoden: is_range, is_range_append, is_range_length, level_all_above_or_eq_n_times, real_of_nat, real_of_int, real_of_int_plus, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/termination/concurrent/queues.c](../../../verifast-26.01/examples/termination/concurrent/queues.c) | Typen: node, queue. Funktionen/Methoden: lseg_add, create_queue, enqueue, dequeue, queue_dispose. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/termination/concurrent/raw_ghost_lists_.c](../../../verifast-26.01/examples/termination/concurrent/raw_ghost_lists_.c) | Typen: node_type. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/termination/concurrent/semas.c](../../../verifast-26.01/examples/termination/concurrent/semas.c) | Typen: sema. Funktionen/Methoden: n_times_nonnegative, real_mul_pos, sema_create_release_token, sema_handle_split, sema_handle_merge, sema_acquire, sep, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/termination/concurrent/splittable_counting.c](../../../verifast-26.01/examples/termination/concurrent/splittable_counting.c) | Funktionen/Methoden: real_sum, real_lt, sum, create_counting_handle_id_reservation, split_counting_handle, op, merge_counting_handle, …. Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/termination/concurrent/stack.c](../../../verifast-26.01/examples/termination/concurrent/stack.c) | Typen: node, stack. Funktionen/Methoden: nodes_head_ptr, node_ptr_same_address, stack_push_iter, ctxt, stack_pop_iter, stack_push, stack_pop. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/termination/concurrent/threading_with_obspaces.c](../../../verifast-26.01/examples/termination/concurrent/threading_with_obspaces.c) | Typen: closure. Funktionen/Methoden: create_obligation_, destroy_obligation_, move_obligations, run_closure, thread_start_with_obligations, op. Stichworte: Verträge, Terminierung, Prädikate, Lemmas, Allokation. | — |
| [examples/termination/cons.c](../../../verifast-26.01/examples/termination/cons.c) | Typen: list_object, cons. Funktionen/Methoden: list_object_contains, list_object_intersects, nil_contains, nil_intersects, cons_contains, cons_intersects, main. Stichworte: Verträge, Terminierung, Prädikate, Allokation. | — |
| [examples/termination/funcptr.c](../../../verifast-26.01/examples/termination/funcptr.c) | Typen: int_func_object, twice_data. Funktionen/Methoden: int_func_object_invoke, plus_one, twice, main. Stichworte: Verträge, Terminierung, Prädikate, Allokation. | — |
| [examples/termination/inter_module_loop1.c](../../../verifast-26.01/examples/termination/inter_module_loop1.c) | Funktionen/Methoden: sqrt1. Stichworte: Verträge, Terminierung. | — |
| [examples/termination/inter_module_loop2.c](../../../verifast-26.01/examples/termination/inter_module_loop2.c) | Funktionen/Methoden: sqrt2. Stichworte: Verträge, Terminierung. | — |
| [examples/termination/proto_impl_error.c](../../../verifast-26.01/examples/termination/proto_impl_error.c) | Funktionen/Methoden: should_terminate. Stichworte: Verträge, Invarianten. | Negativ-/Testmarkierung im Text |
| [examples/termination/simple_recursion.c](../../../verifast-26.01/examples/termination/simple_recursion.c) | Funktionen/Methoden: call_perm_weaken, is_odd, is_even, main. Stichworte: Verträge, Terminierung, Prädikate, Lemmas. | assume im Text |
| [examples/termination/simple_termination1.c](../../../verifast-26.01/examples/termination/simple_termination1.c) | Funktionen/Methoden: foo, bar. Stichworte: Verträge, Invarianten, Terminierung. | — |
| [examples/termination/simple_termination2.c](../../../verifast-26.01/examples/termination/simple_termination2.c) | Funktionen/Methoden: baz, baz2. Stichworte: Verträge, Invarianten, Terminierung. | — |
| [examples/termination/termination.c](../../../verifast-26.01/examples/termination/termination.c) | Funktionen/Methoden: is_wf_lt, note, is_order_func_lt. Stichworte: Verträge, Invarianten, Terminierung, Lemmas, Fixpunkte. | — |
| [examples/termination/termination_errors.c](../../../verifast-26.01/examples/termination/termination_errors.c) | Funktionen/Methoden: fob, foo, bar, baz. Stichworte: Verträge, Invarianten, Terminierung. | Negativ-/Testmarkierung im Text |
| [examples/termination/termination_errors2.c](../../../verifast-26.01/examples/termination/termination_errors2.c) | Funktionen/Methoden: some_func. Stichworte: Verträge, Terminierung. | Negativ-/Testmarkierung im Text |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/termination/call_perms.gh](../../../verifast-26.01/examples/termination/call_perms.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/call_perms.vfmanifest](../../../verifast-26.01/examples/termination/call_perms.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/termination/concurrent/atomics.gh](../../../verifast-26.01/examples/termination/concurrent/atomics.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/atomics.vfmanifest](../../../verifast-26.01/examples/termination/concurrent/atomics.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/termination/concurrent/channels.h](../../../verifast-26.01/examples/termination/concurrent/channels.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/concurrent/concurrent.mysh](../../../verifast-26.01/examples/termination/concurrent/concurrent.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/termination/concurrent/credit_objects.gh](../../../verifast-26.01/examples/termination/concurrent/credit_objects.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/ghost_counters.gh](../../../verifast-26.01/examples/termination/concurrent/ghost_counters.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/ghost_lists.gh](../../../verifast-26.01/examples/termination/concurrent/ghost_lists.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/ghost_maps.gh](../../../verifast-26.01/examples/termination/concurrent/ghost_maps.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/levels.gh](../../../verifast-26.01/examples/termination/concurrent/levels.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/mutexes.h](../../../verifast-26.01/examples/termination/concurrent/mutexes.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/concurrent/obligation_spaces.gh](../../../verifast-26.01/examples/termination/concurrent/obligation_spaces.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/obligations.gh](../../../verifast-26.01/examples/termination/concurrent/obligations.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/obspace_credit_objects.gh](../../../verifast-26.01/examples/termination/concurrent/obspace_credit_objects.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/precision_axiom.gh](../../../verifast-26.01/examples/termination/concurrent/precision_axiom.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/precision_axiom.vfmanifest](../../../verifast-26.01/examples/termination/concurrent/precision_axiom.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/termination/concurrent/queues.h](../../../verifast-26.01/examples/termination/concurrent/queues.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/concurrent/raw_ghost_lists_.gh](../../../verifast-26.01/examples/termination/concurrent/raw_ghost_lists_.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/semas.h](../../../verifast-26.01/examples/termination/concurrent/semas.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/concurrent/splittable_counting.gh](../../../verifast-26.01/examples/termination/concurrent/splittable_counting.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/stack.h](../../../verifast-26.01/examples/termination/concurrent/stack.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/concurrent/stop_perms.gh](../../../verifast-26.01/examples/termination/concurrent/stop_perms.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/concurrent/threading_terminates.h](../../../verifast-26.01/examples/termination/concurrent/threading_terminates.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/concurrent/threading_terminates.vfmanifest](../../../verifast-26.01/examples/termination/concurrent/threading_terminates.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/termination/concurrent/threading_with_obspaces.h](../../../verifast-26.01/examples/termination/concurrent/threading_with_obspaces.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/inter_module_loop.h](../../../verifast-26.01/examples/termination/inter_module_loop.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/proto_impl_error.h](../../../verifast-26.01/examples/termination/proto_impl_error.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/simple_termination1.h](../../../verifast-26.01/examples/termination/simple_termination1.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/termination/termination.gh](../../../verifast-26.01/examples/termination/termination.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/termination/termination.mysh](../../../verifast-26.01/examples/termination/termination.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_assume, -allow_should_fail, -assume_no_subobject_provenance, -disable_overflow_check, -fno-strict-aliasing |
