// Handannotierter Referenzbeweis, nicht die Ausgabe des C-Generators.
#include <stdlib.h>
#include <stdbool.h>
#include <assert.h>

struct evlElem {
    int key;
    struct evlElem *next;
};

static struct evlElem *L;

/*@
// Der Besitz einer Liste umfasst jeden Knoten und dessen Speicherblock.
predicate nodes(struct evlElem *p; list<int> values) =
    p == 0 ? values == nil :
    p->key |-> ?key &*& p->next |-> ?next &*&
    malloc_block_evlElem(p) &*& nodes(next, ?tail) &*& values == cons(key, tail);

// Auch die globale Variable L braucht eine eigene Schreibberechtigung.
predicate stack(list<int> values) = L |-> ?head &*& nodes(head, values);
@*/

void push(int x)
    //@ requires stack(?values);
    //@ ensures stack(cons(x, values));
{
    //@ open stack(values);
    struct evlElem *p = malloc(sizeof(struct evlElem));
    if (p == 0) abort();
    p->key = x;
    p->next = L;
    //@ close nodes(p, cons(x, values));
    L = p;
    //@ close stack(cons(x, values));
}

bool empty()
    //@ requires stack(?values);
    //@ ensures stack(values) &*& result == (values == nil);
{
    //@ open stack(values);
    struct evlElem *p = L;
    //@ open nodes(p, values);
    bool result = p == 0;
    //@ close nodes(p, values);
    //@ close stack(values);
    return result;
}

int pop()
    //@ requires stack(cons(?key, ?tail));
    //@ ensures stack(tail) &*& result == key;
{
    //@ open stack(cons(key, tail));
    struct evlElem *p = L;
    //@ open nodes(p, cons(key, tail));
    int x = p->key;
    L = p->next;
    // Nach dem Umsetzen von L wird der entfernte Knoten nicht mehr gebraucht.
    free(p);
    //@ close stack(tail);
    return x;
}

int main() //@ : main_full(stack_heap)
    //@ requires module(stack_heap, true);
    //@ ensures true;
{
    //@ open_module();
    //@ close nodes(0, nil);
    //@ close stack(nil);
    push(5);
    push(9);
    int first = pop();
    int second = pop();
    bool isEmpty = empty();
    assert(first == 9);
    assert(second == 5);
    assert(isEmpty);
    //@ open stack(nil);
    //@ open nodes(_, nil);
    //@ leak L |-> _;
    return 0;
}
