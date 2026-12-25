/**
 * @file generator-c.ts
 * @brief Schreibt den aus Pseudo2 erzeugten C-Code und seine Quellzeilenzuordnung in Dateien.
 * @author Abdul
 */

import type { Program } from 'pseudo2-language';
import { directCFileName, generateCProgramWithSourceMap, generateDirectCProgramWithSourceMap } from 'pseudo2-language';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { extractDestinationAndName } from '../common/util.js';

/** @brief Legt Zielverzeichnis und Runtime-Variante der C-Generierung fest. */
export type GenerateCOptions = {
  /** @brief Überschreibt das standardmäßig neben der Quelldatei angelegte Ausgabeverzeichnis. */
  destination?: string;
  /** @brief Wählt abstrakte VeriFast-Verträge oder eine konkret ausführbare C-Runtime. */
  runtime?: 'contracts' | 'implementation';
  /** @brief Erzeugt natives C ohne Pseudo2-Runtime mit VeriFast-Source-Map. */
  direct?: boolean;
  /** Aktiviert native Integer-Overflowprüfstellen im VeriFast-C-Code. */
  checkIntegerOverflow?: boolean;
};

/**
 * @brief Erzeugt eine C-Datei und die zugehörige Pseudo2-Quellzeilenabbildung.
 *
 * Aus dem Namen der Eingabedatei wird ein sicherer Modulname gebildet. Der zentrale
 * C-Generator liefert Code und Source-Map. Der Runtime-Modus speichert sie als
 * `<name>.c` und `<name>.c.map.json`, Direct C als `<name>.direct.c` und
 * `<name>.direct.c.map.json`. Die Map enthält zusätzlich den absoluten Pfad der
 * ursprünglichen Pseudo2-Datei.
 *
 * @param program Vollständig geparster Pseudo2-Programm-AST.
 * @param sourceFileName Pfad der ursprünglichen Pseudo2-Quelldatei.
 * @param options Zielverzeichnis und gewünschte C-Runtime-Variante.
 * @return Pfad der geschriebenen C-Datei.
 * @throws Error Wenn Zielverzeichnis oder Ausgabedateien nicht geschrieben werden können.
 */
export function generateC(program: Program, sourceFileName: string, options: GenerateCOptions = {}): string {
  const data = extractDestinationAndName(sourceFileName, options.destination);
  const outDir = path.resolve(data.destination);

  fs.mkdirSync(outDir, { recursive: true });

  const fileName = options.direct ? directCFileName(program, `${data.name}.direct.c`) : `${data.name}.c`;
  const outFile = path.join(outDir, fileName);
  const generated = options.direct
    ? generateDirectCProgramWithSourceMap(program, { runtime: options.runtime, moduleName: path.basename(outFile) })
    : generateCProgramWithSourceMap(program, undefined, {
        moduleName: data.name,
        runtime: options.runtime,
        checkIntegerOverflow: options.checkIntegerOverflow
      });
  fs.writeFileSync(outFile, generated.code, { encoding: 'utf8' });
  fs.writeFileSync(`${outFile}.map.json`, JSON.stringify({
    sourceFile: path.resolve(sourceFileName),
    mappings: generated.sourceMap
  }, null, 2), { encoding: 'utf8' });
  return outFile;
}
