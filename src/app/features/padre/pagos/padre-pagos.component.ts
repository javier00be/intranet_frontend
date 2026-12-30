import { EstadoCuentaDetalleComponent } from '../../../shared/components/estado-cuenta-detalle/estado-cuenta-detalle.component';
import { EstadoCuenta, EstadoCuentaService } from '../../../core/services/estado-cuenta.service';
import { Comprobante, ComprobanteService } from '../../../core/services/comprobante.service';
import { ComprobanteVistaComponent } from '../../../shared/components/comprobante-vista/comprobante-vista.component';
import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { forkJoin, switchMap } from 'rxjs';
import { PadreService } from '../../../core/services/padre.service';
import { EstudianteService, EstudianteDTO } from '../../../core/services/estudiante.service';
import { MensualidadService, MensualidadDTO } from '../../../core/services/mensualidad.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-padre-pagos',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, TagModule, AvatarModule, SkeletonModule, ToastModule, DialogModule, InputTextModule, EstadoCuentaDetalleComponent, ComprobanteVistaComponent],
  providers: [MessageService],
  templateUrl: './padre-pagos.component.html',
  styleUrl: './padre-pagos.component.scss'
})
export class PadrePagosComponent implements OnInit {
  private padreService      = inject(PadreService);
  private estudianteService  = inject(EstudianteService);
  private mensualidadService = inject(MensualidadService);
  private route              = inject(ActivatedRoute);
  private messageService     = inject(MessageService);
  private estadoCuentaService = inject(EstadoCuentaService);
  private comprobanteService = inject(ComprobanteService);

  /** Boletas y facturas del hijo elegido. */
  comprobantes = signal<Comprobante[]>([]);
  verComprobante = signal<Comprobante | null>(null);

  /** Estado de cuenta del hijo elegido (matrícula + pensiones, vencido y por vencer). */
  estadoCuenta = signal<EstadoCuenta | null>(null);
  verEstadoCuenta = signal(false);

  loading  = signal(true);
  hijos    = signal<EstudianteDTO[]>([]);
  selected = signal<EstudianteDTO | null>(null);
  mensualidades = signal<MensualidadDTO[]>([]);
  loadingData   = signal(false);

  showComprobanteDialog = signal(false);
  comprobanteTarget = signal<MensualidadDTO | null>(null);
  comprobanteNro = signal('');
  comprobanteUrl = signal('');
  savingComprobante = signal(false);

  ngOnInit() {
    const hijoIdParam = Number(this.route.snapshot.queryParamMap.get('hijo'));
    this.padreService.getMe().pipe(
      switchMap(padre => forkJoin((padre.hijoIds ?? []).map(id => this.estudianteService.getById(id))))
    ).subscribe({
      next: hijos => {
        this.hijos.set(hijos);
        const initial = hijoIdParam ? hijos.find(h => h.id === hijoIdParam) : hijos[0];
        if (initial) this.selectHijo(initial);
        this.loading.set(false);
      },
      error: () => { this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar' }); this.loading.set(false); }
    });
  }

  selectHijo(h: EstudianteDTO) {
    this.selected.set(h);
    this.loadingData.set(true);
    this.mensualidadService.getByEstudiante(h.id).subscribe({
      next: data => { this.mensualidades.set(data); this.loadingData.set(false); },
      error: () => this.loadingData.set(false)
    });
    this.estadoCuenta.set(null);
    this.estadoCuentaService.deEstudiante(h.id).subscribe({
      next: ec => this.estadoCuenta.set(ec),
      error: () => this.estadoCuenta.set(null)
    });
    this.comprobantes.set([]);
    this.comprobanteService.deEstudiante(h.id).subscribe({
      next: cs => this.comprobantes.set(cs.filter(c => c.estado !== 'RECHAZADO')),
      error: () => this.comprobantes.set([])
    });
  }

  initials(h: EstudianteDTO): string {
    return `${h.usuario?.nombre?.[0] ?? ''}${h.usuario?.apellido?.[0] ?? ''}`.toUpperCase() || '?';
  }

  estadoSeverity(e: string): any {
    return ({ PAGADO: 'success', PENDIENTE: 'warn', EN_REVISION: 'info', VENCIDO: 'danger' } as any)[e] ?? 'secondary';
  }

  mesLabel(m: string): string {
    const map: Record<string, string> = {
      ENERO: 'Enero', FEBRERO: 'Febrero', MARZO: 'Marzo', ABRIL: 'Abril',
      MAYO: 'Mayo', JUNIO: 'Junio', JULIO: 'Julio', AGOSTO: 'Agosto',
      SEPTIEMBRE: 'Septiembre', OCTUBRE: 'Octubre', NOVIEMBRE: 'Noviembre', DICIEMBRE: 'Diciembre'
    };
    return map[m] ?? m;
  }

  totalPendiente = computed(() =>
    this.mensualidades().filter(m => m.estadoPago !== 'PAGADO').reduce((acc, m) => acc + (m.monto ?? 0), 0)
  );

  abrirComprobante(m: MensualidadDTO) {
    this.comprobanteTarget.set(m);
    this.comprobanteNro.set(m.nroTransaccion ?? '');
    this.comprobanteUrl.set(m.comprobanteUrl ?? '');
    this.showComprobanteDialog.set(true);
  }

  comprobanteValido = computed(() =>
    this.comprobanteNro().trim().length > 0 || this.comprobanteUrl().trim().length > 0
  );

  enviarComprobante() {
    const m = this.comprobanteTarget();
    if (!m || !this.comprobanteValido()) return;
    this.savingComprobante.set(true);
    this.mensualidadService.subirComprobante(m.id, this.comprobanteNro().trim(), this.comprobanteUrl().trim() || undefined).subscribe({
      next: (updated) => {
        this.mensualidades.update(list => list.map(x => x.id === updated.id ? updated : x));
        this.showComprobanteDialog.set(false);
        this.savingComprobante.set(false);
        this.messageService.add({ severity: 'success', summary: 'Enviado', detail: 'Pago reportado — el director lo revisará en breve' });
      },
      error: () => {
        this.savingComprobante.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo enviar el reporte de pago' });
      }
    });
  }
}
