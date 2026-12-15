/**
 * @file ObservableArray.ts
 * @brief Definiert die als JavaScript-Quelltext eingebettete Array-Runtime des Pseudo2-Generators.
 * @author Abdul
 */

/**
 * @brief Enthält die vollständige JavaScript-Implementierung des beobachtbaren Array-Wrappers.
 *
 * Der Konstruktor akzeptiert einen vorhandenen `ObservableArray`, ein natives Array
 * oder einen Null-/Undefined-Ausgangswert. `get(index)` liest ein einzelnes nullbasiertes
 * Runtime-Element und prüft Grenzen; ohne Index liefert es das zugrunde liegende Array.
 * `set(value, index)` ersetzt entweder das gesamte Array oder ein geprüftes Element.
 * `length()` liefert die logische Anzahl gespeicherter Elemente. Die Umrechnung von
 * Pseudo2s einsbasierten Indizes erfolgt bewusst erst in `RuntimeHelpers.ts`.
 *
 * @note Der String wird unverändert vor dem generierten Programm eingebettet.
 */
export const OBSERVABLE_ARRAY_RUNTIME = String.raw`var ObservableArray = function (val) {
  this.ref = new Array();
  if (val instanceof ObservableArray) {
    this.ref = val.get();
  } else if (val instanceof Array) {
    this.ref = val;
  } else if (val === undefined) {
    this.ref = undefined;
  } else {
    throw new Error("ObservableArray- Constructor: Incompatible type" + val);
  }
};

ObservableArray.prototype.get = function (index) {
  if (index !== undefined && index !== null) {
    if (this.ref === undefined) throw new Error('Zugriff auf ein undef-Array.');
    if (index > this.ref.length - 1 || index < 0) {
      throw new Error("Arrayindex " + (index + 1) + " liegt au\u00dferhalb des Arrays (L\u00e4nge " + this.ref.length + ").");
    }
    return this.ref[index];
  }
  return this.ref;
};

ObservableArray.prototype.set = function (val, index) {
  if (index === undefined || index === null) {
    if (val instanceof ObservableArray) {
      this.ref = val.get();
    } else if (val instanceof Array) {
      this.ref = val;
    } else if (val === undefined) {
      this.ref = undefined;
    } else {
      throw new Error(this.name + " - Setter: Incompatible type");
    }
  } else {
    if (this.ref === undefined) throw new Error('Zugriff auf ein undef-Array.');
    if (index > this.ref.length - 1 || index < 0) {
      throw new Error("Arrayindex " + (index + 1) + " liegt au\u00dferhalb des Arrays (L\u00e4nge " + this.ref.length + ").");
    }
    this.ref[index] = val;
  }
};

ObservableArray.prototype.length = function () {
  if (this.ref === undefined) throw new Error('Die Länge eines undef-Arrays ist nicht definiert.');
  return this.ref.length;
};`;
