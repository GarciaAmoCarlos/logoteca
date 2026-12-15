#!/usr/bin/env node
// Genera la web estática del catálogo en web/dist a partir de data/logos.json.
// Sin dependencias: copia la web, el manifiesto, los SVG y los originales de inbox/ que cita el manifiesto.
// Uso: node scripts/web-build.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(RAIZ, 'web');
const DIST = join(WEB, 'dist');

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const f of readdirSync(WEB)) {
  if (f === 'dist') continue;
  cpSync(join(WEB, f), join(DIST, f), { recursive: true });
}

const manifiesto = JSON.parse(readFileSync(join(RAIZ, 'data/logos.json'), 'utf8'));
let svgs = 0;
let originales = 0;
const faltan = [];
for (const marca of manifiesto) {
  for (const v of marca.variantes) {
    const origen = join(RAIZ, v.fichero);
    if (!existsSync(origen)) { faltan.push(v.fichero); continue; }
    mkdirSync(dirname(join(DIST, v.fichero)), { recursive: true });
    cpSync(origen, join(DIST, v.fichero));
    svgs++;
    // El original de inbox/ solo se publica si es SVG (vista de revisión: variante junto a su original).
    if (v.original && v.original.toLowerCase().endsWith('.svg')) {
      const o = join(RAIZ, v.original);
      if (existsSync(o) && !existsSync(join(DIST, v.original))) {
        mkdirSync(dirname(join(DIST, v.original)), { recursive: true });
        cpSync(o, join(DIST, v.original));
        originales++;
      }
    }
  }
}
if (faltan.length) {
  console.error('Faltan ficheros citados en el manifiesto:\n  ' + faltan.join('\n  '));
  process.exit(1);
}

mkdirSync(join(DIST, 'data'), { recursive: true });
writeFileSync(join(DIST, 'data/logos.json'), JSON.stringify(manifiesto));
console.log(`web/dist: ${manifiesto.length} marcas, ${svgs} SVG, ${originales} originales.`);
