# Nuevo colegio: cómo crear una copia de la intranet

Cada colegio tiene **su propia copia**: un backend y una base de datos en Railway, y un frontend en
Cloudflare Pages. El código es el mismo para todos; lo que cambia es la carpeta del colegio y unas
variables. Así los datos de cada colegio quedan separados.

La demo pública usa la carpeta `colegios/demo` (Colegio Horizonte, ficticio).

## 1. La carpeta del colegio (en este repositorio)

1. Copia `colegios/demo` con un nombre corto en minúsculas, por ejemplo `colegios/san-jose`.
2. Edita `colegios/san-jose/colegio.json`:
   - `"demo": false` (con `true` se muestra la franja "Demo" y los usuarios de prueba).
   - `nombre`, `nombreCorto`, `ciudad`, `lema`, `descripcion`, `anioAdmision`.
   - `colores.tono`: uno de `emerald`, `teal`, `sage`, `forest`, `olive`. Si el colegio tiene un color
     exacto, agrega `"principal"`, `"oscuro"` y `"claro"` en formato `#rrggbb`.
   - `historia`, `valores`, `autoridades`, `niveles`, `admision`, `contacto`, `redes`,
     `libroReclamaciones`. Si un dato de contacto queda vacío (`""`), la portada no lo muestra.
   - Borra `usuariosDemo` y `claveDemo`: un colegio real no muestra usuarios en el login.
   - `facturacion`: `razonSocial`, `ruc` y `direccionFiscal` del colegio, tal como figuran en SUNAT.
     Salen en las boletas y facturas impresas.
3. Reemplaza el escudo: `logo.svg` o `logo.png` (fondo transparente, unos 240 × 300 px).
4. Opcional: una foto para la portada y el login, `portada.webp` o `portada.jpg` (unos 1400 px de ancho).
   Antes de publicar fotos con alumnos, confirma que el colegio tiene el permiso de las familias.
5. Haz commit de la carpeta.

Para verla en tu computadora: `COLEGIO=san-jose node scripts/preparar-colegio.mjs && npm start`.
Luego vuelve a la demo con `node scripts/preparar-colegio.mjs`.

## 2. Backend y base de datos en Railway

1. En tu proyecto de Railway: **New → Database → PostgreSQL**.
2. **New → GitHub Repo → intranet_backend** (usa el `Dockerfile`).
3. En el servicio del backend, pestaña **Variables** (ver `DEPLOY.md` del backend):
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` con los datos de la base nueva.
   - `JWT_SECRET`: una clave nueva y larga, distinta para cada colegio.
   - `COLEGIO_NOMBRE`: el nombre del colegio (sale en los correos).
   - `FRONTEND_URL`: la dirección de su frontend (paso 3).
   - `MAIL_USERNAME`, `MAIL_PASSWORD`, `RENIEC_TOKEN`.
   - **No** pongas `APP_DEMO` ni `SEED_DEMO_DATA` en un colegio real: borran los datos.
4. **Settings → Networking → Generate Domain** y copia la dirección `https://...up.railway.app`.

### Boletas y facturas electrónicas (opcional)

Sin estas variables, la intranet genera los comprobantes en **modo de prueba**: no se envían a SUNAT.
Para emitirlos de verdad, el colegio necesita:

- Ser **emisor electrónico** ante SUNAT, con su RUC activo y su Clave SOL.
- Una cuenta en **APISUNAT** (Lucode, https://lucode.pe/sunat/api-facturacion-electronica). El
  certificado digital va incluido. El plan se paga por cantidad de comprobantes al mes; la cuenta, el
  pago y la autorización en SUNAT las hace el colegio (o tú, con sus datos), nunca la intranet.
- Las series de boleta y factura que usará (por ejemplo `B001` y `F001`). Si ya emite con otro
  sistema, usa series nuevas para no repetir números.
- La confirmación de su contador sobre el IGV de las pensiones: los servicios educativos suelen estar
  exonerados, pero depende de cada colegio.

Variables del backend en Railway:

- `FACTURACION_PROVEEDOR=apisunat`
- `APISUNAT_TOKEN`: el token de su RUC, que APISUNAT muestra en el módulo de organizaciones. Es
  secreto: va solo en Railway, nunca en el repositorio.
- `APISUNAT_ENTORNO`: `sandbox` para probar (no llega a SUNAT) y `produccion` cuando todo esté bien.
  Empieza siempre con `sandbox` y emite unas boletas de prueba.
- `FACTURACION_SERIE_BOLETA` y `FACTURACION_SERIE_FACTURA` (por defecto `B001` y `F001`).
- `FACTURACION_AFECTACION_IGV`: `EXONERADO` (por defecto), `INAFECTO` o `GRAVADO`.

Con `APP_DEMO=true` la facturación siempre queda simulada, aunque estén estas variables.

## 3. Frontend en Cloudflare Pages

1. **Workers & Pages → Create → Pages → Connect to Git → intranet_frontend**.
2. Build command: `node scripts/set-api-url.mjs && npx ng build --configuration production`.
   Build output: `dist/intranet-escolar/browser`.
3. Variables de entorno:
   - `API_URL`: la dirección del backend del paso 2.
   - `COLEGIO`: el nombre de la carpeta, por ejemplo `san-jose`.
4. Guarda y despliega. Si el colegio quiere su propio dominio, agrégalo en **Custom domains**.

## 4. Primer ingreso

Crea el usuario de dirección del colegio y cambia su contraseña en el primer ingreso. Cada vez que se
une algo a `main`, Railway y Cloudflare vuelven a publicar todas las copias con su propia identidad.
