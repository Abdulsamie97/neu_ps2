/** Begrenzt die Fehlerpfade, ohne die adaptive Syntaxerkennung einzuschränken. */
import { type LangiumCoreServices } from 'langium';
import { LLStarLookaheadStrategy } from 'chevrotain-allstar';

export function withFastParserErrors(services: LangiumCoreServices, incomplete: boolean): LangiumCoreServices {
  const config = {
    ...services.parser.ParserConfig,
    // Für die Fehlermeldung reicht das nächste erwartete Token statt aller Dreierfolgen.
    maxLookahead: 1,
    lookaheadStrategy: new LLStarLookaheadStrategy({
      incomplete,
      logging: services.LanguageMetaData.mode === 'production' ? () => {} : undefined
    })
  };
  // Geerbte Dienste bleiben verzögert verfügbar; beide Parser erhalten eigene Strategien.
  return Object.create(services, {
    parser: { value: Object.create(services.parser, { ParserConfig: { value: config } }) }
  });
}
