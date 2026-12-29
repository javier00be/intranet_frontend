import { filtrarResultados, normalizar, ResultadoBusqueda } from './command-palette.component';

const items: ResultadoBusqueda[] = [
  { tipo: 'pagina', titulo: 'Matrículas', detalle: 'Gestión escolar', icon: 'pi-graduation-cap', link: '/director/matriculas' },
  { tipo: 'estudiante', titulo: 'Sofía Pérez', detalle: '1° Primaria · DNI 75100001', icon: 'pi-id-card', link: '/director/estudiantes/1' },
  { tipo: 'curso', titulo: 'Matemática', detalle: 'Inicial · Carlos Rodríguez', icon: 'pi-book', link: '/director/cursos' }
];

describe('Buscador de la intranet', () => {
  it('ignora tildes y mayúsculas', () => {
    expect(normalizar('  María PÉREZ ')).toBe('maria perez');
    expect(filtrarResultados(items, 'sofia').map(r => r.titulo)).toEqual(['Sofía Pérez']);
  });

  it('busca también en el detalle, como el DNI o el docente', () => {
    expect(filtrarResultados(items, '75100001').map(r => r.titulo)).toEqual(['Sofía Pérez']);
    expect(filtrarResultados(items, 'rodriguez').map(r => r.titulo)).toEqual(['Matemática']);
  });

  it('exige todas las palabras escritas', () => {
    expect(filtrarResultados(items, 'mat inicial').map(r => r.titulo)).toEqual(['Matemática']);
    expect(filtrarResultados(items, 'mat secundaria')).toEqual([]);
  });

  it('sin texto devuelve todo', () => {
    expect(filtrarResultados(items, '   ').length).toBe(3);
  });
});
