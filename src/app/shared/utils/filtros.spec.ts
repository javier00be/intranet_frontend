import { opcionesGrado, coincideTexto, claveGrado } from './filtros';

const alumnos = [
  { nivel: 'SECUNDARIA', grado: 1 },
  { nivel: 'PRIMARIA', grado: 3 },
  { nivel: 'PRIMARIA', grado: 1 },
  { nivel: 'INICIAL', grado: 3 },
  { nivel: 'PRIMARIA', grado: 3 }
];

describe('opcionesGrado', () => {
  it('lista los grados sin repetir, de Inicial a Secundaria', () => {
    expect(opcionesGrado(alumnos, null).map(o => o.label))
      .toEqual(['Inicial 3 años', '1° Primaria', '3° Primaria', '1° Secundaria']);
  });
  it('con un nivel elegido, solo muestra sus grados', () => {
    expect(opcionesGrado(alumnos, 'PRIMARIA').map(o => o.value)).toEqual(['PRIMARIA-1', 'PRIMARIA-3']);
  });
  it('no mezcla el mismo número de grado en niveles distintos', () => {
    expect(claveGrado('INICIAL', 3)).not.toEqual(claveGrado('PRIMARIA', 3));
  });
});

describe('coincideTexto', () => {
  it('ignora tildes y mayúsculas y exige todas las palabras', () => {
    expect(coincideTexto('sofia perez', ['Sofía', 'Pérez Vargas', '71234567'])).toBe(true);
    expect(coincideTexto('sofia castro', ['Sofía', 'Pérez Vargas'])).toBe(false);
  });
  it('sin texto, todo coincide', () => {
    expect(coincideTexto('  ', ['x'])).toBe(true);
  });
});
