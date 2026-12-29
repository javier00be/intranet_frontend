// Escribe la URL del backend en environment.prod.ts antes del build.
// Uso: API_URL=https://mi-backend.up.railway.app node scripts/set-api-url.mjs
import { readFileSync, writeFileSync } from 'node:fs';
// Primero, la identidad del colegio de esta copia (variable COLEGIO).
import './preparar-colegio.mjs';

const file = 'src/environments/environment.prod.ts';
const apiUrl = (process.env.API_URL || '').trim().replace(/\/+$/, '');

if (!apiUrl) {
  if (process.env.NETLIFY || process.env.CF_PAGES) {
    console.error('Falta la variable API_URL con la dirección del backend (por ejemplo https://mi-backend.up.railway.app).');
    process.exit(1);
  }
  console.log('API_URL no está definida: se deja environment.prod.ts como está.');
  process.exit(0);
}

if (!/^https:\/\/[^\s'"]+$/.test(apiUrl)) {
  console.error(`API_URL debe empezar con https:// y no tener espacios ni comillas. Valor recibido: ${apiUrl}`);
  process.exit(1);
}

const source = readFileSync(file, 'utf8');
const updated = source.replace(/apiUrl:\s*'[^']*'/, `apiUrl: '${apiUrl}'`);
if (updated === source && !source.includes(`apiUrl: '${apiUrl}'`)) {
  console.error(`No se encontró apiUrl en ${file}.`);
  process.exit(1);
}
writeFileSync(file, updated);
console.log(`environment.prod.ts apunta a ${apiUrl}`);
