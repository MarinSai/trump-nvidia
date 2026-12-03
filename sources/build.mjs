// Compile les trois langues puis copie les fichiers à la racine du dépôt :
// index.html (FR), es.html, it.html
import { build } from 'vite';
import { copyFileSync } from 'node:fs';
const TITRES = {
  fr: 'La part de Donald Trump dans Nvidia',
  es: 'La participación de Donald Trump en Nvidia',
  it: 'La quota di Donald Trump in Nvidia'
};
const SORTIE = { fr: '../index.html', es: '../es.html', it: '../it.html' };
for (const l of ['fr', 'es', 'it']) {
  process.env.VITE_LANGUE = l;
  process.env.VITE_HTML_LANG = l;
  process.env.VITE_TITRE = TITRES[l];
  await build({ configFile: 'vite.config.js', logLevel: 'warn' });
  copyFileSync(`dist-${l}/index.html`, SORTIE[l]);
}
