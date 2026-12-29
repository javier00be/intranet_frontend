/**
 * Datos públicos del colegio que se muestran en la página de inicio.
 * Para adaptar la intranet a otro colegio, basta con cambiar este archivo.
 * Los datos actuales son de ejemplo (colegio de demostración).
 */
export interface NivelEducativo {
  nombre: string;
  edades: string;
  descripcion: string;
  icono: string; // clase de PrimeIcons, por ejemplo 'pi-star'
}

export interface Beneficio {
  titulo: string;
  descripcion: string;
  icono: string;
}

export interface ColegioConfig {
  nombre: string;
  nombreCorto: string;
  iniciales: string;
  ciudad: string;
  lema: string;
  descripcion: string;
  anioAdmision: number;
  cifras: { valor: string; etiqueta: string }[];
  niveles: NivelEducativo[];
  beneficios: Beneficio[];
  contacto: {
    direccion: string;
    telefono: string;
    correo: string;
    horario: string;
  };
}

export const COLEGIO: ColegioConfig = {
  nombre: 'Colegio Albert Einstein',
  nombreCorto: 'Albert Einstein',
  iniciales: 'AE',
  ciudad: 'Lima · Perú',
  lema: 'Formamos personas curiosas, responsables y felices.',
  descripcion:
    'Acompañamos a cada estudiante desde Inicial hasta Secundaria con una educación cercana, ' +
    'docentes comprometidos y una comunidad donde las familias participan todos los días.',
  anioAdmision: 2027,
  cifras: [
    { valor: '25+', etiqueta: 'años educando' },
    { valor: '600', etiqueta: 'estudiantes' },
    { valor: '45', etiqueta: 'docentes' },
    { valor: '1:20', etiqueta: 'docentes por alumnos' }
  ],
  niveles: [
    {
      nombre: 'Inicial',
      edades: '3 a 5 años',
      descripcion: 'Aprendizaje a través del juego, el arte y la exploración, en aulas seguras y acogedoras.',
      icono: 'pi-sun'
    },
    {
      nombre: 'Primaria',
      edades: '1.º a 6.º grado',
      descripcion: 'Bases sólidas en comunicación, matemática y ciencias, con talleres de inglés y deporte.',
      icono: 'pi-book'
    },
    {
      nombre: 'Secundaria',
      edades: '1.º a 5.º año',
      descripcion: 'Preparación académica para la universidad y orientación vocacional en cada etapa.',
      icono: 'pi-graduation-cap'
    }
  ],
  beneficios: [
    {
      titulo: 'Familias informadas',
      descripcion: 'Notas, asistencia, pensiones y comunicados en la intranet, desde el celular.',
      icono: 'pi-mobile'
    },
    {
      titulo: 'Docentes cercanos',
      descripcion: 'Grupos reducidos y seguimiento personal del avance de cada estudiante.',
      icono: 'pi-users'
    },
    {
      titulo: 'Formación integral',
      descripcion: 'Arte, deporte, ciencia y valores como parte del día a día.',
      icono: 'pi-heart'
    },
    {
      titulo: 'Ambientes seguros',
      descripcion: 'Laboratorios, biblioteca y áreas deportivas pensadas para aprender mejor.',
      icono: 'pi-shield'
    }
  ],
  contacto: {
    direccion: 'Av. Los Educadores 123, Lima',
    telefono: '(01) 555-0123',
    correo: 'informes@colegio-einstein.edu.pe',
    horario: 'Lunes a viernes, 8:00 a. m. a 4:00 p. m.'
  }
};
