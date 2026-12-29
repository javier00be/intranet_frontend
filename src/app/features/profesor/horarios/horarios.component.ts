import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { FormsModule } from '@angular/forms';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { SelectModule } from 'primeng/select';
import { HorarioService, HorarioDTO, DIA_LABEL, DIAS } from '../../../core/services/horario.service';
import { CursoService, Curso } from '../../../core/services/curso.service';
import { forkJoin } from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-profesor-horarios',
  standalone: true,
  imports: [TableSkeletonComponent, CommonModule, FormsModule, TabsModule, TableModule, SkeletonModule, SelectModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1 class="page-title">Mis Horarios</h1>
        <p class="page-subtitle">Horarios semanales de tus cursos</p>
      </div>

      @if (loading()) {
        <div class="table-skeleton-card"><app-table-skeleton [filas]="5" [columnas]="[16,30,20,14]" [avatar]="false" /></div>
      } @else if (horarios().length === 0) {
        <div class="empty-state">
          <i class="pi pi-calendar"></i>
          <p>No tenés horarios asignados todavía.</p>
        </div>
      } @else {
        <p-tabs [value]="diaActivo()" (valueChange)="setDia($event)" [scrollable]="true">
          <p-tablist>
          @for (dia of diasConHorario(); track dia) {
            <p-tab [value]="dia">
              {{ diaLabel(dia) }}
              <span class="badge">{{ contarPorDia(dia) }}</span>
            </p-tab>
          }
          </p-tablist>
        </p-tabs>

        <p-table
          [value]="horariosDia()"
          responsiveLayout="scroll"
          stripedRows
          [sortField]="'horaInicio'"
          [sortOrder]="1">
          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="horaInicio">Hora <p-sortIcon field="horaInicio" /></th>
              <th>Curso</th>
              <th>Salón</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-h>
            <tr>
              <td class="td-hora">{{ h.horaInicio }} – {{ h.horaFin }}</td>
              <td><strong>{{ h.cursoNombre ?? '—' }}</strong></td>
              <td>{{ h.salon ?? '—' }}</td>
            </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="3" class="empty-msg">No hay clases el {{ diaLabel(diaActivo()) }}.</td>
            </tr>
          </ng-template>
        </p-table>
      }
    </div>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.25rem; min-height: 100%; }

    .page-header { display: flex; flex-direction: column; gap: 0.25rem; }
    .page-title    { font-size: 1.625rem; font-weight: 700; color: var(--ink); margin: 0; letter-spacing: -0.02em; }
    .page-subtitle { font-size: 0.875rem; color: var(--ink-4); margin: 0; }

    .badge {
      display: inline-flex; align-items: center; justify-content: center;
      background: var(--accent); color: white;
      border-radius: 999px; font-size: 0.7rem; font-weight: 600;
      min-width: 1.25rem; height: 1.25rem; padding: 0 0.3rem;
      margin-left: 0.4rem;
    }

    .td-hora  { font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--ink-2); font-weight: 500; }
    .empty-msg { text-align: center; color: var(--ink-4); padding: 2.5rem; }

    .empty-state { display: flex; flex-direction: column; align-items: center; padding: 4rem; gap: 0.75rem; }
    .empty-state i { font-size: 2.5rem; color: var(--line); }
    .empty-state p { font-size: 0.9375rem; color: var(--ink-4); margin: 0; }
  `]
})
export class ProfesorHorariosComponent implements OnInit {
  private horarioService = inject(HorarioService);
  private cursoService   = inject(CursoService);

  loading   = signal(true);
  horarios  = signal<HorarioDTO[]>([]);
  diaActivo = signal<number>(1);
  setDia(v: string | number | undefined): void { if (v != null) this.diaActivo.set(Number(v)); }

  diasConHorario = computed(() =>
    DIAS.filter(d => this.horarios().some(h => h.dia === d))
  );

  horariosDia = computed(() =>
    this.horarios().filter(h => h.dia === this.diaActivo())
  );

  contarPorDia(dia: number): number {
    return this.horarios().filter(h => h.dia === dia).length;
  }

  diaLabel(dia: number): string {
    return DIA_LABEL[dia] ?? '—';
  }

  ngOnInit(): void {
    this.cursoService.getMisCursos().subscribe({
      next: cursos => {
        if (cursos.length === 0) { this.loading.set(false); return; }
        const requests = cursos
          .filter(c => c.id != null)
          .map(c => this.horarioService.getByCurso(c.id!));
        forkJoin(requests).subscribe({
          next: results => {
            const todos = results.flat();
            this.horarios.set(todos);
            const primer = this.diasConHorario()[0];
            if (primer) this.diaActivo.set(primer);
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      },
      error: () => this.loading.set(false)
    });
  }
}
