/** Gemeinsame undef-Semantik für Programmausführung und Debugger-Ausdrücke. */
export const PSEUDO2_PRIMITIVE_VALUES = String.raw`
function __ps2_normalize(value) {
  return typeof value === 'number' && !Number.isFinite(value) ? undefined : value;
}
function __ps2_condition(value) {
  if (typeof value !== 'boolean') throw new Error('Eine Bedingung muss einen definierten bool-Wert haben.');
  return value;
}
function __ps2_unary(op, value) {
  if (op === '!') return !__ps2_condition(value);
  if (value === undefined) return undefined;
  return __ps2_normalize(-value);
}
function __ps2_binary(op, left, right) {
  if (left === undefined || right === undefined) {
    if (['<', '<=', '>', '>='].includes(op)) throw new Error('Ein Ordnungsvergleich braucht definierte Werte.');
    return undefined;
  }
  var result;
  switch (op) {
    case '+': result = left + right; break;
    case '-': result = left - right; break;
    case '*': result = left * right; break;
    case '/': result = left / right; break;
    case '%': case 'mod': result = left % right; break;
    case '^': result = left ** right; break;
    case '<': return left < right;
    case '<=': return left <= right;
    case '>': return left > right;
    case '>=': return left >= right;
    default: throw new Error('Unbekannter Operator: ' + op);
  }
  return __ps2_normalize(result);
}
function __ps2_display(value) {
  return value === undefined ? 'undef' : value;
}
`;
