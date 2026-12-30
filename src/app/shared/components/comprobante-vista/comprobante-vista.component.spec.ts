import { TestBed } from '@angular/core/testing';
import { ComprobanteVistaComponent } from './comprobante-vista.component';
import { Comprobante } from '../../../core/services/comprobante.service';
import { ColegioService } from '../../../core/services/colegio.service';
import { COLEGIO_POR_DEFECTO } from '../../../core/config/colegio.config';

const BASE: Comprobante = {
  id: 1, tipo: 'BOLETA', serie: 'B001', numero: 2, numeroCompleto: 'B001-00000002', fechaEmision: '2026-04-20',
  origenTipo: 'PENSION', origenId: 1, estudianteId: 1, estudianteNombre: 'Sofía Pérez',
  clienteTipoDocumento: '1', clienteNumeroDocumento: '43210001', clienteNombre: 'ROBERTO PÉREZ',
  descripcion: 'Pensión de Marzo 2026 - Sofía Pérez', total: 150, afectacionIgv: 'EXONERADO', igv: 0,
  estado: 'SIMULADO', proveedor: 'SIMULADO', simulado: true, creadoEn: '2026-04-20T10:00:00'
};

function crear(c: Comprobante) {
  TestBed.inject(ColegioService).usar({
    ...COLEGIO_POR_DEFECTO, nombre: 'Colegio Sol',
    facturacion: { razonSocial: 'COLEGIO SOL SAC', ruc: '20111111111', direccionFiscal: 'Av. Sol 1' }
  });
  const f = TestBed.createComponent(ComprobanteVistaComponent);
  f.componentRef.setInput('comprobante', c);
  f.detectChanges();
  return f.nativeElement as HTMLElement;
}

describe('ComprobanteVistaComponent', () => {
  it('marca el comprobante de la demo como sin valor tributario', () => {
    const el = crear(BASE);
    expect(el.textContent).toContain('DEMO · SIN VALOR TRIBUTARIO');
    expect(el.textContent).toContain('BOLETA DE VENTA ELECTRÓNICA');
    expect(el.textContent).toContain('Op. exonerada');
    expect(el.textContent).toContain('RUC 20111111111');
  });

  it('muestra el IGV cuando el colegio factura gravado y el enlace al PDF oficial', () => {
    const el = crear({ ...BASE, simulado: false, estado: 'ACEPTADO', afectacionIgv: 'GRAVADO', igv: 22.88,
      tipo: 'FACTURA', enlacePdf: 'https://ejemplo.pe/a4' });
    expect(el.textContent).not.toContain('SIN VALOR TRIBUTARIO');
    expect(el.textContent).toContain('IGV (18 %)');
    expect(el.textContent).toContain('FACTURA ELECTRÓNICA');
    expect(el.querySelector('a.cv-link')?.getAttribute('href')).toBe('https://ejemplo.pe/a4');
  });
});
