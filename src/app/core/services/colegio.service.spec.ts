import { TestBed } from '@angular/core/testing';
import { ColegioService } from './colegio.service';
import { COLEGIO_POR_DEFECTO } from '../config/colegio.config';

describe('ColegioService', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style');
    vi.restoreAllMocks();
  });

  it('lee colegio.json y completa lo que falte con los valores por defecto', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ nombre: 'Colegio Sol', demo: true })));
    const s = TestBed.inject(ColegioService);
    await s.cargar();
    expect(s.colegio().nombre).toBe('Colegio Sol');
    expect(s.colegio().demo).toBe(true);
    expect(s.colegio().niveles).toEqual([]);
    expect(document.title).toBe('Intranet · Colegio Sol');
  });

  it('si no puede leer el archivo, sigue con los valores por defecto', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('sin red'));
    const s = TestBed.inject(ColegioService);
    await s.cargar();
    expect(s.colegio().nombre).toBe(COLEGIO_POR_DEFECTO.nombre);
  });

  it('aplica el color principal del colegio y ignora valores que no son colores', () => {
    const s = TestBed.inject(ColegioService);
    s.usar({ ...COLEGIO_POR_DEFECTO, colores: { principal: '#1d4ed8', oscuro: 'rojo' } });
    const estilo = document.documentElement.style;
    expect(estilo.getPropertyValue('--g-700')).toBe('#1d4ed8');
    expect(estilo.getPropertyValue('--g-800')).toBe('');
  });
});
