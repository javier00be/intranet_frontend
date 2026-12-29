/**
 * Datos públicos del colegio que se muestran en la página de inicio.
 * Todo el texto de la portada sale de aquí: para cambiar un dato, o para
 * adaptar la intranet a otro colegio, basta con editar este archivo.
 * Base: la información pública del colegio Albert Einstein de El Progreso, Carabayllo.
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

export interface ColegioConfig {
  nombre: string;
  nombreCorto: string;
  iniciales: string;
  ciudad: string;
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
    whatsapp: string;       // solo dígitos, con código de país (51...)
    correo: string;
    horario: string;
    mapaConsulta: string;   // texto que se busca en Google Maps para "Cómo llegar"
  };
  redes: RedSocial[];
  libroReclamaciones?: string;
}

export const COLEGIO: ColegioConfig = {
  nombre: 'Colegio Albert Einstein',
  nombreCorto: 'Albert Einstein',
  iniciales: 'AE',
  ciudad: 'El Progreso, Carabayllo · Lima',
  lema: 'Más de 30 años formando Einstianos de corazón',
  descripcion:
    'Educación de calidad en Inicial, Primaria y Secundaria, en el corazón de El Progreso. ' +
    'Docentes comprometidos, familias cercanas y valores que se viven todos los días.',
  anioAdmision: 2027,
  cifras: [
    { valor: '1992', etiqueta: 'año de fundación' },
    { valor: '30+', etiqueta: 'años educando' },
    { valor: '3', etiqueta: 'niveles: Inicial, Primaria y Secundaria' },
    { valor: '2', etiqueta: 'locales propios' }
  ],
  historia: {
    titulo: 'Nacimos de la necesidad de nuestra comunidad',
    parrafos: [
      'A inicios de los años noventa, las familias de la urbanización El Progreso tenían que enviar a sus hijos a otros ' +
      'distritos para encontrar un colegio particular. Después de varios meses de gestión, el 1 de junio de 1992 abrimos ' +
      'nuestras puertas con los niveles de Inicial y Primaria, autorizados por la UGEL 04 de Comas.',
      'En 2006 sumamos el nivel Secundaria y desde entonces ofrecemos la Educación Básica Regular completa. Hoy contamos ' +
      'con dos amplios locales propios y seguimos trabajando para ser un importante centro de cultura de Lima Norte.'
    ],
    hitos: [
      { anio: '1992', titulo: 'Fundación', descripcion: 'Abrimos con Inicial y Primaria en El Progreso.' },
      { anio: '2006', titulo: 'Llega Secundaria', descripcion: 'Completamos la Educación Básica Regular.' },
      { anio: 'Hoy', titulo: 'Dos locales propios', descripcion: 'Más espacio para aprender, crecer y compartir.' }
    ]
  },
  valores: [
    { nombre: 'Moral', descripcion: 'Actuamos con respeto y buen juicio, dentro y fuera del aula.', icono: 'pi-scale' },
    { nombre: 'Disciplina', descripcion: 'Constancia y orden para alcanzar cada meta que nos proponemos.', icono: 'pi-compass' },
    { nombre: 'Honestidad', descripcion: 'Decimos la verdad y asumimos lo que hacemos.', icono: 'pi-hand-heart' },
    { nombre: 'Trabajo', descripcion: 'El esfuerzo diario es el camino al aprendizaje y al éxito.', icono: 'pi-briefcase' }
  ],
  autoridades: [
    { cargo: 'Dirección general', nombre: 'Lic. Emerin Aguilar Vera' },
    { cargo: 'Dirección de bienestar educativo', nombre: 'Lic. Astrid Pacheco Fajardo' }
  ],
  niveles: [
    {
      nombre: 'Inicial',
      edades: '3, 4 y 5 años',
      descripcion: 'Los más pequeños aprenden jugando, explorando y descubriendo, en un ambiente seguro y cariñoso.',
      icono: 'pi-sun'
    },
    {
      nombre: 'Primaria',
      edades: '1.º a 6.º grado',
      descripcion: 'Bases sólidas en comunicación, matemática y ciencia, junto con hábitos de estudio y valores.',
      icono: 'pi-book'
    },
    {
      nombre: 'Secundaria',
      edades: '1.º a 5.º año',
      descripcion: 'Preparación académica y acompañamiento para elegir su camino al terminar el colegio.',
      icono: 'pi-graduation-cap'
    }
  ],
  admision: {
    descripcion: 'Conviértete en un Einstiano. Reúne tus documentos y empieza esta aventura llena de saber.',
    pasos: [
      { titulo: 'Reúne los documentos', descripcion: 'Prepara los documentos de la lista y revisa los costos.' },
      { titulo: 'Entrégalos en el colegio', descripcion: 'Acércate a secretaría para presentarlos y firmar los compromisos.' },
      { titulo: 'Recibe la aceptación', descripcion: 'Revisamos tus documentos y te confirmamos tu vacante.' }
    ],
    documentos: [
      'Ficha de matrícula del SIAGIE con código del estudiante',
      'Certificado de estudios',
      'Resolución de traslado',
      'Copia del DNI del estudiante y de los padres',
      'Dos fotos tamaño carné',
      'Copia de la tarjeta de vacunación (solo Inicial)',
      'Constancia de no adeudo y una mica'
    ],
    costos: [
      { concepto: 'Matrícula 2026 (todos los niveles)', monto: 'S/ 240' },
      { concepto: 'Pensión mensual · Inicial', monto: 'S/ 220' },
      { concepto: 'Pensión mensual · Primaria', monto: 'S/ 260' },
      { concepto: 'Pensión mensual · Secundaria', monto: 'S/ 280' }
    ],
    notaCostos: 'Montos publicados por el colegio. Confirma los montos vigentes en secretaría.'
  },
  contacto: {
    direccion: 'Calle Lenin 107 - 108 - 110',
    distrito: 'El Progreso, Carabayllo · Lima, Perú',
    telefono: '01 547 0505',
    whatsapp: '51914792707',
    correo: 'iepalberteinsteincarabayllo@gmail.com',
    horario: 'Lunes a viernes, de 8:30 a. m. a 3:30 p. m.',
    mapaConsulta: 'Calle Lenin 108, El Progreso, Carabayllo, Lima'
  },
  redes: [
    { nombre: 'Facebook', url: 'https://www.facebook.com/alberteinsteincarabayllo', icono: 'pi-facebook' },
    { nombre: 'YouTube', url: 'https://www.youtube.com/channel/UC0e0R9CvuJAeda2BBQ6GI5Q', icono: 'pi-youtube' }
  ],
  libroReclamaciones: 'https://www.alberteinsteincarabayllo.edu.pe/libro-de-reclamaciones'
};
