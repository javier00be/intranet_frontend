/** Periodos para exportar notas. Los bimestres usan fechas de referencia del año escolar peruano. */
export interface Periodo { label: string; value: string; desde: string | null; hasta: string | null; }

export function periodosDelAnio(anio: number): Periodo[] {
  return [
    { label: 'Todo el año', value: 'anio', desde: null, hasta: null },
    { label: 'I Bimestre (marzo a mayo)', value: 'b1', desde: `${anio}-03-01`, hasta: `${anio}-05-15` },
    { label: 'II Bimestre (mayo a julio)', value: 'b2', desde: `${anio}-05-16`, hasta: `${anio}-07-31` },
    { label: 'III Bimestre (agosto a octubre)', value: 'b3', desde: `${anio}-08-01`, hasta: `${anio}-10-15` },
    { label: 'IV Bimestre (octubre a diciembre)', value: 'b4', desde: `${anio}-10-16`, hasta: `${anio}-12-31` }
  ];
}

export const GRADOS_POR_NIVEL: Record<string, number[]> = {
  INICIAL: [3, 4, 5],
  PRIMARIA: [1, 2, 3, 4, 5, 6],
  SECUNDARIA: [1, 2, 3, 4, 5]
};

export function etiquetaGrado(nivel: string, grado: number): string {
  return nivel === 'INICIAL' ? `${grado} años` : `${grado}°`;
}
