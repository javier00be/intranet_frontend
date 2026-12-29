// Copia la identidad de un colegio (datos, escudo y foto) a public/ antes del build.
// Cada copia de la intranet define la variable COLEGIO con el nombre de su carpeta en colegios/.
// Uso: COLEGIO=demo node scripts/preparar-colegio.mjs   (sin COLEGIO se usa "demo")
import { copyFileSync, existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const slug = (process.env.COLEGIO || 'demo').trim();
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`COLEGIO solo puede tener minúsculas, números y guiones. Valor recibido: ${slug}`);
  process.exit(1);
}
const dir = join('colegios', slug);
const archivoConfig = join(dir, 'colegio.json');
if (!existsSync(archivoConfig)) {
  console.error(`No existe ${archivoConfig}. Crea la carpeta del colegio copiando colegios/demo.`);
  process.exit(1);
}

let config;
try {
  config = JSON.parse(readFileSync(archivoConfig, 'utf8'));
} catch (e) {
  console.error(`${archivoConfig} no es un JSON válido: ${e.message}`);
  process.exit(1);
}
if (!config.nombre) {
  console.error(`${archivoConfig} debe tener al menos "nombre".`);
  process.exit(1);
}

mkdirSync('public/img', { recursive: true });
// Quita el escudo y la foto de un build anterior, para no mezclar colegios.
for (const f of readdirSync('public/img')) {
  if (/^(logo|portada)\.(svg|png|webp|jpg|jpeg)$/.test(f)) rmSync(join('public/img', f));
}

const buscar = (base) => ['svg', 'png', 'webp', 'jpg', 'jpeg'].map(ext => `${base}.${ext}`).find(f => existsSync(join(dir, f)));
const logo = buscar('logo');
if (logo) {
  copyFileSync(join(dir, logo), join('public/img', logo));
  config.logo = `img/${logo}`;
}
const portada = buscar('portada');
if (portada) {
  copyFileSync(join(dir, portada), join('public/img', portada));
  config.fotoPortada = `img/${portada}`;
} else {
  config.fotoPortada = null;
}
writeFileSync('public/colegio.json', JSON.stringify(config, null, 2) + '\n');

// Título de la pestaña e ícono con el nombre y el escudo del colegio
const indexFile = 'src/index.html';
const escapar = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let html = readFileSync(indexFile, 'utf8');
html = html.replace(/<title>[^<]*<\/title>/, `<title>Intranet · ${escapar(config.nombre)}</title>`);
if (config.logo) {
  const tipo = config.logo.endsWith('.svg') ? 'image/svg+xml' : config.logo.endsWith('.png') ? 'image/png' : 'image/webp';
  html = html.replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="${tipo}" href="${config.logo}">`)
             .replace(/<link rel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${config.logo}">`);
}
writeFileSync(indexFile, html);
console.log(`Colegio "${config.nombre}" listo (carpeta colegios/${slug}).`);
