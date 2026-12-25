/**
 * @file pseudo2-parser-errors.ts
 * @brief Formatiert Parserfehler ohne technische Listen aller Grammatikalternativen.
 * @author Abdul
 */
import { LangiumParserErrorMessageProvider } from 'langium';

type AlternativeError = Parameters<LangiumParserErrorMessageProvider['buildNoViableAltMessage']>[0];
type Token = AlternativeError['previous'];
type TokenType = AlternativeError['expectedPathsPerAlt'][number][number][number];

const TOKEN_LABELS: Record<string, string> = {
  ID: 'Bezeichner', INT: 'Zahl', STRING: 'Zeichenkette', EOF: 'Dateiende',
  SPEC_ALLOCATION: 'Allokationsbeschreibung new_Struct',
  INDENT: 'einger\u00fcckter Block', DEDENT: 'Blockende'
};

function expectedToken(token: TokenType): string {
  return TOKEN_LABELS[token.name] ?? JSON.stringify(token.LABEL ?? token.name.replace(/:KW$/, ''));
}

function actualToken(token: Token | undefined): string {
  if (!token?.image) return 'Dateiende';
  return token.tokenType.name === 'INDENT' || token.tokenType.name === 'DEDENT'
    ? TOKEN_LABELS[token.tokenType.name] : JSON.stringify(token.image.slice(0, 40));
}

/** Die strukturierte Parserinformation bleibt erhalten; nur der Meldungstext wird ersetzt. */
export class Pseudo2ParserErrorMessageProvider extends LangiumParserErrorMessageProvider {
  override buildNotAllInputParsedMessage(options: Parameters<LangiumParserErrorMessageProvider['buildNotAllInputParsedMessage']>[0]): string {
    return `Unerwartete Eingabe: ${actualToken(options.firstRedundant)}.`;
  }

  override buildNoViableAltMessage(options: AlternativeError): string {
    const rule = options.ruleName.replace(/\u200b/g, '');
    let expected: string;
    if (['Unary', 'Primary', 'PowerBase', 'NotExpression'].includes(rule)) expected = 'Ausdruck';
    else if (rule === 'Identifier') expected = 'Bezeichner';
    else if (rule === 'Block') expected = 'einger\u00fcckter Block oder Block in geschweiften Klammern';
    else {
      const tokens = [...new Set(options.expectedPathsPerAlt.flat().map(path => path[0]).filter(Boolean).map(expectedToken))];
      expected = tokens.length > 0 && tokens.length <= 5 ? tokens.join(' oder ') : 'passende Anweisung oder Ausdruck';
    }
    return `${expected} erwartet. Gefunden: ${actualToken(options.actual[0])}.`;
  }

  override buildMismatchTokenMessage(options: Parameters<LangiumParserErrorMessageProvider['buildMismatchTokenMessage']>[0]): string {
    if (options.ruleName.replace(/\u200b/g, '') === 'VarDeclaration' && expectedToken(options.expected) === '"="') {
      return "Variablen und Arrays brauchen direkt einen Initialwert: 'var name = Wert' oder 'var name[Größe] = Wert'.";
    }
    return `${expectedToken(options.expected)} erwartet. Gefunden: ${actualToken(options.actual)}.`;
  }

  override buildEarlyExitMessage(options: Parameters<LangiumParserErrorMessageProvider['buildEarlyExitMessage']>[0]): string {
    const tokens = [...new Set(options.expectedIterationPaths.map(path => path[0]).filter(Boolean).map(expectedToken))];
    const expected = tokens.length > 0 && tokens.length <= 5 ? tokens.join(' oder ') : 'weitere Angabe';
    return `${expected} erwartet. Gefunden: ${actualToken(options.actual[0])}.`;
  }
}
