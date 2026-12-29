import { Injectable, signal } from '@angular/core';
import { COLEGIO_POR_DEFECTO, ColegioConfig } from '../config/colegio.config';

const TONOS = ['emerald', 'teal', 'sage', 'forest', 'olive'];

/**
 * Identidad del colegio de esta copia. Se lee de public/colegio.json al arrancar la app
 * (lo prepara scripts/preparar-colegio.mjs con la variable COLEGIO), así cada colegio
 * tiene su nombre, escudo y colores sin cambiar el código.
 */
@Injectable({ providedIn: 'root' })
export class ColegioService {
  private readonly datos = signal<ColegioConfig>(COLEGIO_POR_DEFECTO);
  readonly colegio = this.datos.asReadonly();

  async cargar(): Promise<void> {
    try {
      const r = await fetch('colegio.json', { cache: 'no-cache' });
      if (!r.ok) return;
      const leido = (await r.json()) as Partial<ColegioConfig>;
      this.usar({ ...COLEGIO_POR_DEFECTO, ...leido });
    } catch {
      // Sin archivo se queda con los valores por defecto; la intranet sigue funcionando.
    }
  }

  /** También sirve en las pruebas para fijar un colegio. */
  usar(config: ColegioConfig) {
    this.datos.set(config);
    if (typeof document === 'undefined') return;
    document.title = `Intranet · ${config.nombre}`;
    const raiz = document.documentElement;
    const c = config.colores ?? {};
    if (c.tono && TONOS.includes(c.tono)) raiz.setAttribute('data-tone', c.tono);
    const fijar = (variables: string[], valor?: string) => {
      if (valor && /^#[0-9a-fA-F]{6}$/.test(valor)) variables.forEach(v => raiz.style.setProperty(v, valor));
    };
    fijar(['--g-600', '--g-700', '--p-primary-color', '--p-primary-500', '--p-primary-600'], c.principal);
    fijar(['--g-800', '--g-900', '--p-primary-hover-color', '--p-primary-active-color', '--p-primary-700'], c.oscuro);
    fijar(['--g-50', '--p-primary-50'], c.claro);
  }
}
