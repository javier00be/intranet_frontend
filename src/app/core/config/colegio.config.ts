/**
 * Tipos de la identidad de cada colegio (nombre, escudo, colores, textos de la portada).
 * Cada copia de la intranet lee sus datos de public/colegio.json al arrancar.
 */
export interface NivelEducativo {
  nombre: string;
  edades: string;
  descripcion: string;
  icono: string; // clase pi-* (se dibuja con el set de líneas finas)
}

export interface Valor { nombre: string; descripcion: string; icono: string; }
export interface Hito { anio: string; titulo: string; descripcion: string; }
export interface PasoAdmision { titulo: string; descripcion: string; }
export interface Costo { concepto: string; monto: string; }
export interface Autoridad { cargo: string; nombre: string; }
export interface RedSocial { nombre: string; url: string; icono: string; }

export interface UsuarioDemo { rol: string; email: string; }

export interface ColegioConfig {
  /** true en la demo pública: muestra la franja "Demo" y los usuarios de prueba en el login. */
  demo: boolean;
  nombre: string;
  nombreCorto: string;
  ciudad: string;
  /** Ruta del escudo dentro de public/, por ejemplo img/logo.svg */
  logo: string | null;
  /** Foto de la portada y del login (opcional). Sin foto se usa un fondo de color. */
  fotoPortada: string | null;
  /** tono: uno de los temas de color (emerald, teal, sage, forest, olive); los hex son opcionales. */
  colores: { tono?: string; principal?: string; oscuro?: string; claro?: string };
  lema: string;
  descripcion: string;
  anioAdmision: number;
  cifras: { valor: string; etiqueta: string }[];
  historia: { titulo: string; parrafos: string[]; hitos: Hito[] };
  valores: Valor[];
  autoridades: Autoridad[];
  niveles: NivelEducativo[];
  admision: {
    descripcion: string;
    pasos: PasoAdmision[];
    documentos: string[];
    costos: Costo[];
    notaCostos: string;
  };
  contacto: {
    direccion: string;
    distrito: string;
    telefono: string;
    whatsapp: string;       // solo dígitos, con código de país (51...); vacío para ocultarlo
    correo: string;
    horario: string;
    mapaConsulta: string;   // texto que se busca en Google Maps para "Cómo llegar"
  };
  redes: RedSocial[];
  libroReclamaciones?: string | null;
  /** Datos del emisor que salen en las boletas y facturas impresas. */
  facturacion?: { razonSocial: string; ruc: string; direccionFiscal: string };
  usuariosDemo?: UsuarioDemo[];
  claveDemo?: string;
}

/**
 * Valores por defecto, solo si no se puede leer public/colegio.json.
 * Los datos reales de cada copia viven en colegios/<carpeta>/colegio.json (ver NUEVO_COLEGIO.md).
 */
export const COLEGIO_POR_DEFECTO: ColegioConfig = {
  demo: false,
  nombre: 'Intranet escolar',
  nombreCorto: 'Intranet',
  ciudad: '',
  logo: 'img/logo.svg',
  fotoPortada: null,
  colores: { tono: 'emerald' },
  lema: '',
  descripcion: '',
  anioAdmision: new Date().getFullYear() + 1,
  cifras: [],
  historia: { titulo: '', parrafos: [], hitos: [] },
  valores: [],
  autoridades: [],
  niveles: [],
  admision: { descripcion: '', pasos: [], documentos: [], costos: [], notaCostos: '' },
  contacto: { direccion: '', distrito: '', telefono: '', whatsapp: '', correo: '', horario: '', mapaConsulta: '' },
  redes: [],
  libroReclamaciones: null,
  usuariosDemo: []
};
