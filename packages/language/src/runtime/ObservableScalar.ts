/**
 * @file ObservableScalar.ts
 * @brief Definiert die als JavaScript-Quelltext eingebettete Skalar-Runtime des Pseudo2-Generators.
 * @author Abdul
 */

/**
 * @brief Enthält die vollständige JavaScript-Implementierung des beobachtbaren Skalar-Wrappers.
 *
 * Der Konstruktor übernimmt Zahlen, Strings und boolesche Werte einschließlich ihrer
 * JavaScript-Wrapperobjekte oder kopiert den Wert eines `ObservableScalar`.
 * Undef erzeugt einen nicht definierten Skalar; inkompatible Objekte lösen einen Fehler aus.
 * `set(value)` führt dieselbe Typprüfung für spätere Zuweisungen durch.
 * Nicht endliche Zahlen werden zu undef. `get()` liefert den gespeicherten Wert.
 *
 * @note Der String wird unverändert vor dem generierten Programm eingebettet.
 */
export const OBSERVABLE_SCALAR_RUNTIME = String.raw`var ObservableScalar = function (val) {
  this.value = undefined;
  if (val instanceof ObservableScalar) {
    this.value = val.get();
  } else if (
    typeof val === 'number' || val instanceof Number ||
    typeof val === 'string' || val instanceof String ||
    typeof val === 'boolean' || val instanceof Boolean
  ) {
    this.value = typeof val === 'number' && !Number.isFinite(val) ? undefined : val;
  } else if (val !== undefined) {
    throw new Error(this.name + " - Constructor: Incompatible type " + val);
  }
};

ObservableScalar.prototype.set = function (val) {
  if (val instanceof ObservableScalar) {
    this.value = val.get();
  } else if (
    typeof val === 'number' || val instanceof Number ||
    typeof val === 'string' || val instanceof String ||
    typeof val === 'boolean' || val instanceof Boolean
  ) {
    this.value = typeof val === 'number' && !Number.isFinite(val) ? undefined : val;
  } else if (val !== undefined) {
    throw new Error(this.name + " - Setter: Incompatible type " + JSON.stringify(val));
  } else {
    this.value = undefined;
  }
};

ObservableScalar.prototype.get = function () {
  return this.value;
};`;
