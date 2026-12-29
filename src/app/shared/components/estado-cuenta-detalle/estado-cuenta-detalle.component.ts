import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { EstadoCuenta, EstadoMovimiento } from '../../../core/services/estado-cuenta.service';

/** Estado de cuenta de un alumno: totales arriba y el detalle de matrícula y pensiones. */
@Component({
  selector: 'app-estado-cuenta-detalle',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, TagModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = cuenta();
    <div class="ec-totales">
      <div class="ec-total vencido"><span>Vencido</span><strong>{{ c.totalVencido | currency:'PEN':'S/ ':'1.2-2' }}</strong></div>
      <div class="ec-total"><span>Por vencer</span><strong>{{ c.totalPendiente | currency:'PEN':'S/ ':'1.2-2' }}</strong></div>
      <div class="ec-total pagado"><span>Pagado</span><strong>{{ c.totalPagado | currency:'PEN':'S/ ':'1.2-2' }}</strong></div>
    </div>
    @if (c.proximoVencimiento) {
      <p class="ec-proximo">Próximo vencimiento: <strong>{{ fechaLarga(c.proximoVencimiento) }}</strong></p>
    }
    @if (c.totalEnRevision > 0) {
      <p class="ec-proximo">En revisión: {{ c.totalEnRevision | currency:'PEN':'S/ ':'1.2-2' }} con comprobante enviado por la familia.</p>
    }
    <table class="ec-tabla">
      <thead><tr><th>Concepto</th><th>Vence</th><th class="num">Monto</th><th>Estado</th></tr></thead>
      <tbody>
        @for (m of c.movimientos; track m.tipo + m.id) {
          <tr>
            <td>{{ m.concepto }}</td>
            <td>{{ m.fechaVencimiento ? (m.fechaVencimiento | date:'dd/MM/yyyy') : '—' }}</td>
            <td class="num">{{ m.monto | currency:'PEN':'S/ ':'1.2-2' }}</td>
            <td><p-tag [value]="m.tipo === 'MATRICULA' && m.estado === 'PENDIENTE' ? 'Pendiente' : etiqueta(m.estado)" [severity]="severidad(m.estado)" /></td>
          </tr>
        } @empty {
          <tr><td colspan="4" class="ec-vacio">Sin matrícula ni pensiones registradas.</td></tr>
        }
      </tbody>
    </table>
  `,
  styles: [`
    .ec-totales { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
    .ec-total { padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-2); }
    .ec-total span { display: block; font-size: 12px; color: var(--ink-3); }
    .ec-total strong { display: block; margin-top: 2px; font-size: 16px; color: var(--ink); }
    .ec-total.vencido strong { color: #dc2626; }
    .ec-total.pagado strong { color: var(--accent); }
    .ec-proximo { margin: 0 0 10px; font-size: 13px; color: var(--ink-2); }
    .ec-tabla { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .ec-tabla th { text-align: left; font-weight: 600; font-size: 12px; color: var(--ink-3); padding: 8px; border-bottom: 1px solid var(--line); background: var(--bg-2); }
    .ec-tabla td { padding: 9px 8px; border-bottom: 1px solid var(--line); color: var(--ink); }
    .ec-tabla .num { text-align: right; white-space: nowrap; }
    .ec-vacio { text-align: center; color: var(--ink-3); padding: 20px 8px; }
    @media (max-width: 640px) {
      .ec-totales { grid-template-columns: 1fr 1fr 1fr; }
      .ec-total { padding: 8px; }
      .ec-total strong { font-size: 14px; }
      .ec-tabla th:nth-child(2), .ec-tabla td:nth-child(2) { display: none; }
    }
  `]
})
export class EstadoCuentaDetalleComponent {
  readonly cuenta = input.required<EstadoCuenta>();

  /** 2026-05-15 → "15 de mayo" */
  fechaLarga(iso: string): string {
    const [, m, d] = iso.split('-').map(Number);
    const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return `${d} de ${meses[m - 1]}`;
  }

  etiqueta(e: EstadoMovimiento): string {
    return ({ PAGADO: 'Pagado', EN_REVISION: 'En revisión', PENDIENTE: 'Por vencer', VENCIDO: 'Vencido' } as const)[e];
  }

  severidad(e: EstadoMovimiento): 'success' | 'info' | 'warn' | 'danger' {
    return ({ PAGADO: 'success', EN_REVISION: 'info', PENDIENTE: 'warn', VENCIDO: 'danger' } as const)[e];
  }
}
