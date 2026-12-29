import { normalizar } from '../../layout/command-palette/command-palette.component';

/** Una opción de un filtro desplegable. */
export interface OpcionFiltro { label: string; value: string; }

export const NIVELES: OpcionFiltro[] = [
  { label: 'Inicial', value: 'INICIAL' },
  { label: 'Primaria', value: 'PRIMARIA' },
  { label: 'Secundaria', value: 'SECUNDARIA' }
];

const ORDEN_NIVEL: Record<string, number> = { INICIAL: 0, PRIMARIA: 1, SECUNDARIA: 2 };
const NOMBRE_NIVEL: Record<string, string> = { INICIAL: 'Inicial', PRIMARIA: 'Primaria', SECUNDARIA: 'Secundaria' };

/** Clave de un grado, para que "3° Primaria" y "3° Secundaria" no se mezclen. */
export function claveGrado(nivel: string | undefined | null, grado: number | undefined | null): string {
  return `${nivel ?? ''}-${grado ?? ''}`;
}

/**
 * Grados que existen en los datos. Si hay un nivel elegido, solo los de ese nivel.
 * Ordenados de Inicial a Secundaria y de menor a mayor grado.
 */
export function opcionesGrado(
  items: { nivel?: string | null; grado?: number | null }[],
  nivel: string | null
): OpcionFiltro[] {
  const vistos = new Map<string, { nivel: string; grado: number }>();
  for (const i of items) {
    if (!i.nivel || i.grado == null) continue;
    if (nivel && i.nivel !== nivel) continue;
    vistos.set(claveGrado(i.nivel, i.grado), { nivel: i.nivel, grado: i.grado });
  }
  return [...vistos.entries()]
    .sort(([, a], [, b]) => (ORDEN_NIVEL[a.nivel] ?? 9) - (ORDEN_NIVEL[b.nivel] ?? 9) || a.grado - b.grado)
    .map(([value, g]) => ({
      value,
      label: g.nivel === 'INICIAL' ? `Inicial ${g.grado} años` : `${g.grado}° ${NOMBRE_NIVEL[g.nivel] ?? g.nivel}`
    }));
}

/** Todas las palabras escritas deben aparecer en alguno de los campos, sin importar tildes ni mayúsculas. */
export function coincideTexto(consulta: string, campos: (string | number | undefined | null)[]): boolean {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (!palabras.length) return true;
  const texto = normalizar(campos.filter(c => c != null).join(' '));
  return palabras.every(p => texto.includes(p));
}
