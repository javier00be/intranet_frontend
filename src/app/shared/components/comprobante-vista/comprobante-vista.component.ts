import { ChangeDetectionStrategy, Component, ElementRef, inject, input, viewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { Comprobante, ETIQUETA_ESTADO, SEVERIDAD_ESTADO, etiquetaDocumento } from '../../../core/services/comprobante.service';
import { ColegioService } from '../../../core/services/colegio.service';

/** Representación imprimible de una boleta o factura. */
@Component({
  selector: 'app-comprobante-vista',
  standalone: true,
  imports: [CurrencyPipe, ButtonModule, TagModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = comprobante();
    @let col = colegio();
    <div class="cv-acciones">
      <p-tag [value]="etiquetaEstado(c)" [severity]="severidad(c)" />
      <span class="cv-espacio"></span>
      @if (c.enlacePdf) {
        <a class="cv-link" [href]="c.enlacePdf" target="_blank" rel="noopener"><i class="pi pi-external-link"></i> PDF oficial</a>
      }
      <p-button label="Imprimir" icon="pi pi-print" size="small" [outlined]="true" (click)="imprimir()" />
    </div>

    <div #hoja class="cv-hoja">
      @if (c.simulado) {
        <div class="cv-marca">DEMO · SIN VALOR TRIBUTARIO</div>
      }
      @if (c.estado === 'ANULADO') {
        <div class="cv-marca cv-anulado">ANULADO</div>
      }
      <div class="cv-cabecera">
        <div class="cv-emisor">
          <strong>{{ col.facturacion?.razonSocial || col.nombre }}</strong>
          <span>{{ col.facturacion?.direccionFiscal || col.contacto.direccion }}</span>
        </div>
        <div class="cv-caja">
          <span>RUC {{ col.facturacion?.ruc || (c.simulado ? 'de ejemplo' : '—') }}</span>
          <strong>{{ c.tipo === 'FACTURA' ? 'FACTURA ELECTRÓNICA' : 'BOLETA DE VENTA ELECTRÓNICA' }}</strong>
          <span>{{ c.numeroCompleto }}</span>
        </div>
      </div>

      <dl class="cv-datos">
        <dt>Fecha de emisión</dt><dd>{{ fecha(c.fechaEmision) }}</dd>
        <dt>{{ c.tipo === 'FACTURA' ? 'Razón social' : 'Cliente' }}</dt><dd>{{ c.clienteNombre }}</dd>
        @if (c.clienteTipoDocumento !== '-') {
          <dt>{{ documento(c.clienteTipoDocumento) }}</dt><dd>{{ c.clienteNumeroDocumento }}</dd>
        }
        @if (c.clienteDireccion) {
          <dt>Dirección</dt><dd>{{ c.clienteDireccion }}</dd>
        }
        <dt>Moneda</dt><dd>Soles</dd>
      </dl>

      <table class="cv-tabla">
        <thead><tr><th>Cant.</th><th>Descripción</th><th class="num">Importe</th></tr></thead>
        <tbody><tr><td>1</td><td>{{ c.descripcion }}</td><td class="num">{{ c.total | currency:'PEN':'S/ ':'1.2-2' }}</td></tr></tbody>
      </table>

      <div class="cv-totales">
        @if (c.afectacionIgv === 'GRAVADO') {
          <div><span>Op. gravada</span><span>{{ c.total - c.igv | currency:'PEN':'S/ ':'1.2-2' }}</span></div>
          <div><span>IGV (18 %)</span><span>{{ c.igv | currency:'PEN':'S/ ':'1.2-2' }}</span></div>
        } @else {
          <div><span>Op. {{ c.afectacionIgv === 'INAFECTO' ? 'inafecta' : 'exonerada' }}</span><span>{{ c.total | currency:'PEN':'S/ ':'1.2-2' }}</span></div>
          <div><span>IGV</span><span>S/ 0.00</span></div>
        }
        <div class="cv-total"><span>Total</span><span>{{ c.total | currency:'PEN':'S/ ':'1.2-2' }}</span></div>
      </div>

      <p class="cv-pie">
        @if (c.simulado) {
          Comprobante de prueba generado en la demo. No se envió a SUNAT.
        } @else {
          Representación impresa del comprobante electrónico.
          @if (c.codigoHash) { Código hash: {{ c.codigoHash }} }
        }
      </p>
      @if (c.motivoAnulacion) {
        <p class="cv-pie">Motivo de anulación: {{ c.motivoAnulacion }}</p>
      }
    </div>
    @if (c.mensajeSunat && !c.simulado) {
      <p class="cv-sunat">Respuesta: {{ c.mensajeSunat }}</p>
    }
  `,
  styles: [`
    :host { display: block; }
    .cv-acciones { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
    .cv-espacio { flex: 1; }
    .cv-link { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--accent); font-weight: 600; text-decoration: none; }
    .cv-hoja { position: relative; overflow: hidden; border: 1px solid var(--line); border-radius: 10px; padding: 20px; background: #fff; color: #111827; font-size: 13.5px; }
    .cv-marca { position: absolute; top: 46%; left: 50%; transform: translate(-50%, -50%) rotate(-18deg); font-size: 26px; font-weight: 800; letter-spacing: .06em; color: rgba(4, 120, 87, .12); white-space: nowrap; pointer-events: none; }
    .cv-anulado { color: rgba(220, 38, 38, .18); top: 62%; font-size: 40px; }
    .cv-cabecera { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
    .cv-emisor { display: flex; flex-direction: column; gap: 4px; }
    .cv-emisor strong { font-size: 15px; }
    .cv-emisor span { color: #4b5563; }
    .cv-caja { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 14px; border: 1.5px solid #111827; border-radius: 8px; text-align: center; min-width: 210px; }
    .cv-caja strong { font-size: 12.5px; }
    .cv-datos { display: grid; grid-template-columns: 140px 1fr; gap: 4px 12px; margin: 0 0 14px; }
    .cv-datos dt { color: #6b7280; }
    .cv-datos dd { margin: 0; font-weight: 500; }
    .cv-tabla { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
    .cv-tabla th, .cv-tabla td { padding: 8px 6px; border-bottom: 1px solid #e5e7eb; text-align: left; }
    .cv-tabla th { font-size: 12px; color: #6b7280; font-weight: 600; }
    .num { text-align: right !important; white-space: nowrap; }
    .cv-totales { margin-left: auto; width: 240px; display: flex; flex-direction: column; gap: 4px; }
    .cv-totales div { display: flex; justify-content: space-between; }
    .cv-total { font-weight: 700; font-size: 15px; border-top: 1px solid #111827; padding-top: 6px; }
    .cv-pie { margin: 14px 0 0; font-size: 12px; color: #6b7280; overflow-wrap: anywhere; }
    .cv-sunat { margin: 10px 0 0; font-size: 13px; color: var(--ink-3); }
    @media (max-width: 560px) {
      .cv-cabecera { flex-direction: column; }
      .cv-caja { min-width: 0; }
      .cv-datos { grid-template-columns: 1fr; }
      .cv-datos dd { margin-bottom: 6px; }
      .cv-totales { width: 100%; }
    }
  `]
})
export class ComprobanteVistaComponent {
  readonly comprobante = input.required<Comprobante>();
  private colegioService = inject(ColegioService);
  readonly colegio = this.colegioService.colegio;
  private hoja = viewChild<ElementRef<HTMLElement>>('hoja');

  etiquetaEstado(c: Comprobante) { return ETIQUETA_ESTADO[c.estado] ?? c.estado; }
  severidad(c: Comprobante) { return SEVERIDAD_ESTADO[c.estado] ?? 'secondary'; }
  documento(t: string) { return etiquetaDocumento(t); }

  fecha(iso: string): string {
    const [a, m, d] = (iso ?? '').split('-');
    return d && m && a ? `${d}/${m}/${a}` : iso;
  }

  /** Abre una ventana solo con el comprobante y la manda a imprimir (o guardar como PDF). */
  imprimir() {
    const el = this.hoja()?.nativeElement;
    if (!el) return;
    const estilos = Array.from(document.querySelectorAll('style')).map(s => s.outerHTML).join('');
    const w = window.open('', '_blank', 'width=800,height=900');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${this.comprobante().numeroCompleto}</title>${estilos}
      <style>body{margin:24px;font-family:system-ui,sans-serif;background:#fff} .cv-hoja{border:none !important}</style></head>
      <body>${el.outerHTML}</body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  }
}
