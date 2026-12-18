/**
 * @file ObservableArray.ts
 * @brief Definiert die als JavaScript-Quelltext eingebettete Array-Runtime des Pseudo2-Generators.
 * @author Abdul
 */

/**
 * @brief Enthält die vollständige JavaScript-Implementierung des beobachtbaren Array-Wrappers.
 *
 * Der Konstruktor akzeptiert einen vorhandenen `ObservableArray`, ein natives Array
 * oder ein nichtleeres natives Array. `get(index)` liest ein einzelnes nullbasiertes
 * Runtime-Element und prüft Grenzen; ohne Index liefert es das zugrunde liegende Array.
 * `set(value, index)` ersetzt entweder das gesamte Array oder ein geprüftes Element.
 * `length()` liefert die logische Anzahl gespeicherter Elemente. Die Umrechnung von
 * Pseudo2s einsbasierten Indizes erfolgt bewusst erst in `RuntimeHelpers.ts`.
 *
 * @note Der String wird unverändert vor dem generierten Programm eingebettet.
 */
export const OBSERVABLE_ARRAY_RUNTIME = String.raw`var ObservableArray = function (val) {
  this.set(val);
};

ObservableArray.prototype.get = function (index) {
  if (index !== undefined && index !== null) {
    if (index > this.ref.length - 1 || index < 0) {
      throw new Error("Arrayindex " + (index + 1) + " liegt au\u00dferhalb des Arrays (L\u00e4nge " + this.ref.length + ").");
    }
    return this.ref[index];
  }
  return this.ref;
};

ObservableArray.prototype.set = function (val, index) {
  if (index === undefined || index === null) {
    if (val instanceof ObservableArray) val = val.get();
    if (!Array.isArray(val)) throw new Error('Ein Array darf nicht undef sein. Ein vorhandenes Array wird erwartet.');
    if (val.length < 1) throw new Error('Ein Array braucht mindestens ein Element.');
    this.ref = val;
  } else {
    if (index > this.ref.length - 1 || index < 0) {
      throw new Error("Arrayindex " + (index + 1) + " liegt au\u00dferhalb des Arrays (L\u00e4nge " + this.ref.length + ").");
    }
    this.ref[index] = val;
  }
};

ObservableArray.prototype.length = function () {
  return this.ref.length;
};

ObservableArray.prototype.toString = function () {
  return String(this.ref);
};`;
