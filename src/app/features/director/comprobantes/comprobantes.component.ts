import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import {
  Comprobante, ComprobanteService, DOCUMENTOS_CLIENTE, ETIQUETA_ESTADO, EstadoComprobante,
  InfoFacturacion, PagoPorFacturar, SEVERIDAD_ESTADO
} from '../../../core/services/comprobante.service';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { RowActionsComponent, AccionFila } from '../../../shared/components/row-actions/row-actions.component';
import { ComprobanteVistaComponent } from '../../../shared/components/comprobante-vista/comprobante-vista.component';
import { coincideTexto } from '../../../shared/utils/filtros';

interface FormEmision {
  tipo: 'BOLETA' | 'FACTURA';
  clienteTipoDocumento: string;
  clienteNumeroDocumento: string;
  clienteNombre: string;
  clienteDireccion: string;
  clienteEmail: string;
}

/** Boletas y facturas electrónicas: pagos por emitir y comprobantes emitidos. */
@Component({
  selector: 'app-comprobantes',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, TagModule, ButtonModule, SelectModule, SelectButtonModule,
    DialogModule, InputTextModule, TableSkeletonComponent, RowActionsComponent, ComprobanteVistaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './comprobantes.component.html',
  styleUrl: './comprobantes.component.scss'
})
export class ComprobantesComponent implements OnInit {
  private service = inject(ComprobanteService);
  private messages = inject(MessageService);

  readonly cargando = signal(true);
  readonly info = signal<InfoFacturacion | null>(null);
  readonly emitidos = signal<Comprobante[]>([]);
  readonly porFacturar = signal<PagoPorFacturar[]>([]);
  readonly vista = signal<'emitidos' | 'por-emitir'>('emitidos');

  // Emisión
  readonly pagoAEmitir = signal<PagoPorFacturar | null>(null);
  readonly form = signal<FormEmision>(this.formVacio());
  readonly emitiendo = signal(false);
  readonly errorEmision = signal<string | null>(null);

  // Ver y anular
  readonly verComprobante = signal<Comprobante | null>(null);
  readonly aAnular = signal<Comprobante | null>(null);
  readonly motivoAnulacion = signal('');
  readonly anulando = signal(false);

  // Filtros de emitidos
  readonly busqueda = signal('');
  readonly filtroTipo = signal<string | null>(null);
  readonly filtroEstado = signal<EstadoComprobante | null>(null);
  readonly tipos = [{ label: 'Boletas', value: 'BOLETA' }, { label: 'Facturas', value: 'FACTURA' }];
  readonly estados = (Object.keys(ETIQUETA_ESTADO) as EstadoComprobante[]).map(e => ({ label: ETIQUETA_ESTADO[e], value: e }));
  readonly opcionesTipo = [{ label: 'Boleta', value: 'BOLETA' }, { label: 'Factura', value: 'FACTURA' }];
  readonly documentosBoleta = DOCUMENTOS_CLIENTE;
  readonly vistas = [{ label: 'Emitidos', value: 'emitidos' }, { label: 'Por emitir', value: 'por-emitir' }];

  readonly filtrados = computed(() => {
    const tipo = this.filtroTipo(), estado = this.filtroEstado(), texto = this.busqueda();
    return this.emitidos().filter(c =>
      (!tipo || c.tipo === tipo) && (!estado || c.estado === estado) &&
      coincideTexto(texto, [c.numeroCompleto, c.clienteNombre, c.clienteNumeroDocumento ?? '', c.estudianteNombre ?? '', c.descripcion])
    );
  });
  readonly hayFiltros = computed(() => !!(this.busqueda().trim() || this.filtroTipo() || this.filtroEstado()));

  readonly resumen = computed(() => {
    const hoy = new Date();
    const mes = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    const vigentes = this.emitidos().filter(c => c.estado !== 'ANULADO' && c.estado !== 'RECHAZADO');
    const delMes = vigentes.filter(c => c.fechaEmision?.startsWith(mes));
    return {
      mesTotal: delMes.reduce((a, c) => a + c.total, 0),
      mesCantidad: delMes.length,
      porEmitir: this.porFacturar().length,
      porEmitirMonto: this.porFacturar().reduce((a, p) => a + p.monto, 0),
      esperando: this.emitidos().filter(c => c.estado === 'PENDIENTE').length
    };
  });

  ngOnInit() {
    this.service.info().subscribe({ next: i => this.info.set(i), error: () => this.info.set(null) });
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    let pendientes = 2;
    const listo = () => { if (--pendientes === 0) this.cargando.set(false); };
    this.service.listar().subscribe({
      next: d => { this.emitidos.set(d); listo(); },
      error: () => { listo(); this.error('No se pudieron cargar los comprobantes.'); }
    });
    this.service.porFacturar().subscribe({
      next: d => { this.porFacturar.set(d); listo(); },
      error: () => { listo(); this.error('No se pudieron cargar los pagos por emitir.'); }
    });
  }

  accionesEmitido(c: Comprobante): AccionFila[] {
    return [
      { label: 'Ver e imprimir', icon: 'pi pi-eye', run: () => this.verComprobante.set(c) },
      { label: 'Abrir PDF oficial', icon: 'pi pi-external-link', run: () => window.open(c.enlacePdf, '_blank', 'noopener'), oculto: !c.enlacePdf },
      { label: 'Consultar a SUNAT', icon: 'pi pi-refresh', run: () => this.actualizar(c), oculto: c.estado !== 'PENDIENTE' },
      { label: 'Anular', icon: 'pi pi-ban', run: () => this.pedirAnulacion(c), peligro: true,
        oculto: c.estado === 'ANULADO' || c.estado === 'RECHAZADO' }
    ];
  }

  // ─── Emitir ───────────────────────────────────────────────────────────

  abrirEmision(p: PagoPorFacturar) {
    this.errorEmision.set(null);
    this.form.set({
      ...this.formVacio(),
      clienteTipoDocumento: p.sugeridoTipoDocumento ?? '1',
      clienteNumeroDocumento: p.sugeridoNumeroDocumento ?? '',
      clienteNombre: p.sugeridoNombre ?? '',
      clienteEmail: p.sugeridoEmail ?? ''
    });
    this.pagoAEmitir.set(p);
  }

  cambiarTipo(tipo: 'BOLETA' | 'FACTURA') {
    if (!tipo) return;
    const p = this.pagoAEmitir();
    this.errorEmision.set(null);
    this.form.update(f => tipo === 'FACTURA'
      ? { ...f, tipo, clienteTipoDocumento: '6', clienteNumeroDocumento: '', clienteNombre: '', clienteDireccion: '' }
      : { ...f, tipo, clienteTipoDocumento: p?.sugeridoTipoDocumento ?? '1',
          clienteNumeroDocumento: p?.sugeridoNumeroDocumento ?? '', clienteNombre: p?.sugeridoNombre ?? '' });
  }

  campo<K extends keyof FormEmision>(k: K, v: FormEmision[K]) {
    this.form.update(f => ({ ...f, [k]: v }));
  }

  readonly sinDocumento = computed(() => this.form().tipo === 'BOLETA' && this.form().clienteTipoDocumento === '-');
  readonly etiquetaNumero = computed(() =>
    ({ '1': 'DNI', '4': 'Carné de extranjería', '6': 'RUC' } as Record<string, string>)[this.form().clienteTipoDocumento] ?? 'Número');

  emitir() {
    const p = this.pagoAEmitir();
    if (!p || this.emitiendo()) return;
    const f = this.form();
    this.emitiendo.set(true);
    this.errorEmision.set(null);
    this.service.emitir({
      tipo: f.tipo, origenTipo: p.origenTipo, origenId: p.origenId,
      clienteTipoDocumento: f.clienteTipoDocumento,
      clienteNumeroDocumento: f.clienteNumeroDocumento.trim() || undefined,
      clienteNombre: f.clienteNombre.trim() || undefined,
      clienteDireccion: f.clienteDireccion.trim() || undefined,
      clienteEmail: f.clienteEmail.trim() || undefined
    }).subscribe({
      next: c => {
        this.emitiendo.set(false);
        this.pagoAEmitir.set(null);
        this.emitidos.update(l => [c, ...l]);
        this.porFacturar.update(l => l.filter(x => !(x.origenTipo === p.origenTipo && x.origenId === p.origenId)));
        this.messages.add({
          severity: 'success',
          summary: `${c.tipo === 'FACTURA' ? 'Factura' : 'Boleta'} ${c.numeroCompleto}`,
          detail: c.simulado ? 'Emitida en modo de prueba, sin enviarla a SUNAT.'
            : c.estado === 'PENDIENTE' ? 'Enviada. SUNAT aún no responde.' : ETIQUETA_ESTADO[c.estado]
        });
        this.verComprobante.set(c);
      },
      error: (e: HttpErrorResponse) => {
        this.emitiendo.set(false);
        this.errorEmision.set(e.error?.error ?? 'No se pudo emitir el comprobante. Inténtalo de nuevo.');
      }
    });
  }

  // ─── Consultar y anular ───────────────────────────────────────────────

  actualizar(c: Comprobante) {
    this.service.actualizar(c.id).subscribe({
      next: n => {
        this.reemplazar(n);
        this.messages.add({ severity: n.estado === 'PENDIENTE' ? 'info' : 'success', summary: n.numeroCompleto, detail: ETIQUETA_ESTADO[n.estado] });
      },
      error: (e: HttpErrorResponse) => this.error(e.error?.error ?? 'No se pudo consultar el estado.')
    });
  }

  pedirAnulacion(c: Comprobante) {
    this.motivoAnulacion.set('');
    this.aAnular.set(c);
  }

  anular() {
    const c = this.aAnular();
    if (!c || !this.motivoAnulacion().trim() || this.anulando()) return;
    this.anulando.set(true);
    this.service.anular(c.id, this.motivoAnulacion().trim()).subscribe({
      next: n => {
        this.anulando.set(false);
        this.aAnular.set(null);
        this.reemplazar(n);
        this.service.porFacturar().subscribe({ next: d => this.porFacturar.set(d) });
        this.messages.add({ severity: 'success', summary: 'Comprobante anulado', detail: `${n.numeroCompleto}. El pago queda listo para emitir otro.` });
      },
      error: (e: HttpErrorResponse) => {
        this.anulando.set(false);
        this.error(e.error?.error ?? 'No se pudo anular el comprobante.');
      }
    });
  }

  // ─── Apoyo ────────────────────────────────────────────────────────────

  limpiarFiltros() { this.busqueda.set(''); this.filtroTipo.set(null); this.filtroEstado.set(null); }
  etiqueta(c: Comprobante) { return ETIQUETA_ESTADO[c.estado] ?? c.estado; }
  severidad(c: Comprobante) { return SEVERIDAD_ESTADO[c.estado] ?? 'secondary'; }

  fecha(iso?: string): string {
    if (!iso) return '—';
    const [a, m, d] = iso.substring(0, 10).split('-');
    return `${d}/${m}/${a}`;
  }

  private reemplazar(n: Comprobante) {
    this.emitidos.update(l => l.map(x => x.id === n.id ? n : x));
    if (this.verComprobante()?.id === n.id) this.verComprobante.set(n);
  }

  private error(detail: string) {
    this.messages.add({ severity: 'error', summary: 'Error', detail });
  }

  private formVacio(): FormEmision {
    return { tipo: 'BOLETA', clienteTipoDocumento: '1', clienteNumeroDocumento: '', clienteNombre: '', clienteDireccion: '', clienteEmail: '' };
  }
}
