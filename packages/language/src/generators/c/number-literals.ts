/** Der bisherige VeriFast-Ganzzahlmodus verwendet vorzeichenbehaftete 32-Bit-Werte. */
export function fitsCInt(value: number): boolean {
  return Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
}

/** Erzeugt auch bei Exponentialschreibweise ein korrektes C-Gleitkommaliteral. */
export function cDoubleLiteral(value: number): string {
  const text = String(value);
  return /[.e]/i.test(text) ? text : `${text}.0`;
}
