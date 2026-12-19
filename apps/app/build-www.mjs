// Arma www/ para las apps: copia la web (apps/web) y las imágenes optimizadas
// (web y miniaturas, ~43 MB) dentro del paquete, para que todo funcione sin conexión.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const www = join(here, 'www');

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
cpSync(join(root, 'apps/web'), www, { recursive: true, filter: (src) => !/sw\.js$|README\.md$/.test(src) });
for (const dir of ['web', 'thumbs']) {
  cpSync(join(root, 'assets/images', dir), join(www, 'images', dir), { recursive: true });
}

// Las imágenes van dentro del paquete, no en ../../assets.
const index = join(www, 'index.html');
writeFileSync(index, readFileSync(index, 'utf8')
  .replace('<script src="data/base.js"></script>', '<script>window.PUJAS_IMG = "images/";</script>\n<script src="data/base.js"></script>')
  .replace(/<link rel="manifest"[^>]*>\n/, ''));
console.log('www listo:', www);
