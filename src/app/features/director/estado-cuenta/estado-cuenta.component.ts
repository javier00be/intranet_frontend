import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { EstadoCuenta, EstadoCuentaService } from '../../../core/services/estado-cuenta.service';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { RowActionsComponent, AccionFila } from '../../../shared/components/row-actions/row-actions.component';
import { EstadoCuentaDetalleComponent } from '../../../shared/components/estado-cuenta-detalle/estado-cuenta-detalle.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { NIVELES, OpcionFiltro, claveGrado, coincideTexto, opcionesGrado } from '../../../shared/utils/filtros';

type FiltroDeuda = 'todos' | 'vencido' | 'pendiente' | 'al-dia';

/** Estado de cuenta de todos los alumnos y recordatorio de pensión a las familias. */
@Component({
  selector: 'app-estado-cuenta',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, TagModule, ButtonModule, SelectModule, DialogModule,
    TableSkeletonComponent, RowActionsComponent, EstadoCuentaDetalleComponent, ConfirmModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './estado-cuenta.component.html',
  styleUrl: './estado-cuenta.component.scss'
})
export class EstadoCuentaComponent implements OnInit {
  private service = inject(EstadoCuentaService);
  private messages = inject(MessageService);

  readonly cargando = signal(true);
  readonly cuentas = signal<EstadoCuenta[]>([]);
  readonly detalle = signal<EstadoCuenta | null>(null);
  readonly enviando = signal(false);
  /** Recordatorio por confirmar: un alumno, o null para todos los que tienen cuotas vencidas. */
  readonly porConfirmar = signal<{ ids: number[]; texto: string } | null>(null);

  // Filtros
  readonly busqueda = signal('');
  readonly filtroNivel = signal<string | null>(null);
  readonly filtroGrado = signal<string | null>(null);
  readonly filtroDeuda = signal<FiltroDeuda>('todos');
  readonly niveles = NIVELES;
  readonly deudas: { label: string; value: FiltroDeuda }[] = [
    { label: 'Todas las familias', value: 'todos' },
    { label: 'Con cuotas vencidas', value: 'vencido' },
    { label: 'Con cuotas por vencer', value: 'pendiente' },
    { label: 'Al día', value: 'al-dia' }
  ];
  readonly grados = computed<OpcionFiltro[]>(() => opcionesGrado(this.cuentas(), this.filtroNivel()));

  readonly filtradas = computed(() => {
    const nivel = this.filtroNivel(), grado = this.filtroGrado(), deuda = this.filtroDeuda(), texto = this.busqueda();
    return this.cuentas().filter(c =>
      (!nivel || c.nivel === nivel) &&
      (!grado || claveGrado(c.nivel, c.grado) === grado) &&
      (deuda === 'todos'
        || (deuda === 'vencido' && c.totalVencido > 0)
        || (deuda === 'pendiente' && c.totalVencido === 0 && c.totalPendiente > 0)
        || (deuda === 'al-dia' && c.totalVencido === 0 && c.totalPendiente === 0)) &&
      coincideTexto(texto, [c.estudianteNombre])
    );
  });

  readonly hayFiltros = computed(() => !!(this.busqueda().trim() || this.filtroNivel() || this.filtroGrado() || this.filtroDeuda() !== 'todos'));

  readonly totales = computed(() => {
    const cs = this.cuentas();
    return {
      pagado: cs.reduce((a, c) => a + c.totalPagado, 0),
      vencido: cs.reduce((a, c) => a + c.totalVencido, 0),
      pendiente: cs.reduce((a, c) => a + c.totalPendiente, 0),
      morosos: cs.filter(c => c.totalVencido > 0).length
    };
  });

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.service.resumen().subscribe({
      next: data => { this.cuentas.set(data); this.cargando.set(false); },
      error: () => {
        this.cargando.set(false);
        this.messages.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el estado de cuenta.' });
      }
    });
  }

  acciones(c: EstadoCuenta): AccionFila[] {
    const debe = c.totalVencido + c.totalPendiente > 0;
    return [
      { label: 'Ver estado de cuenta', icon: 'pi pi-eye', run: () => this.detalle.set(c) },
      { label: 'Enviar recordatorio', icon: 'pi pi-bell', run: () => this.pedirConfirmacion([c.estudianteId], c), oculto: !debe }
    ];
  }

  pedirConfirmacion(ids: number[], c?: EstadoCuenta) {
    const texto = c
      ? `Se enviará un recordatorio de pensión a la familia de ${c.estudianteNombre} en la intranet.`
      : `Se enviará un recordatorio a las familias de los ${this.totales().morosos} alumnos con cuotas vencidas.`;
    this.porConfirmar.set({ ids, texto });
  }

  confirmarEnvio() {
    const p = this.porConfirmar();
    if (!p) return;
    this.porConfirmar.set(null);
    this.enviando.set(true);
    this.service.enviarRecordatorios(p.ids).subscribe({
      next: r => {
        this.enviando.set(false);
        this.messages.add(r.familias > 0
          ? { severity: 'success', summary: 'Recordatorio enviado', detail: `Avisamos a ${r.familias} familia(s) de ${r.estudiantes} alumno(s).` }
          : { severity: 'info', summary: 'Nada por enviar', detail: 'No hay familias con deuda y padre registrado en esta selección.' });
      },
      error: () => {
        this.enviando.set(false);
        this.messages.add({ severity: 'error', summary: 'Error', detail: 'No se pudo enviar el recordatorio.' });
      }
    });
  }

  limpiarFiltros() {
    this.busqueda.set(''); this.filtroNivel.set(null); this.filtroGrado.set(null); this.filtroDeuda.set('todos');
  }

  cambiarNivel(n: string | null) {
    this.filtroNivel.set(n);
    if (this.filtroGrado() && !this.grados().some(g => g.value === this.filtroGrado())) this.filtroGrado.set(null);
  }

  cambiarGrado(g: string | null) {
    this.filtroGrado.set(g);
    if (g && !this.filtroNivel()) this.filtroNivel.set(g.split('-')[0]);
  }

  gradoTexto(c: EstadoCuenta): string {
    if (!c.nivel || c.grado == null) return '—';
    const nivel = ({ INICIAL: 'Inicial', PRIMARIA: 'Primaria', SECUNDARIA: 'Secundaria' } as Record<string, string>)[c.nivel] ?? c.nivel;
    return c.nivel === 'INICIAL' ? `Inicial ${c.grado} años${c.seccion ? ' · ' + c.seccion : ''}` : `${c.grado}° ${nivel}${c.seccion ? ' · ' + c.seccion : ''}`;
  }
}
