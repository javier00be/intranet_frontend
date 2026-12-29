import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePicker } from 'primeng/datepicker';
import { Textarea } from 'primeng/textarea';
import { MessageService } from 'primeng/api';
import { AnioLectivoService, AnioLectivoDTO } from '../../../core/services/anio-lectivo.service';

type Estado = 'PLANIFICACION' | 'ACTIVO' | 'CERRADO';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-anios-lectivos',
  standalone: true,
  imports: [
    TableSkeletonComponent, CommonModule, FormsModule,
    TableModule, ButtonModule, TagModule, SkeletonModule,
    ToastModule, TooltipModule, InputTextModule, InputNumberModule,
    DatePicker, Textarea
  ],
  providers: [MessageService],
  template: `
    <p-toast />

    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Años Lectivos</h1>
          <p class="page-subtitle">Gestioná los ciclos académicos del colegio</p>
        </div>
        <p-button
          label="Nuevo año lectivo"
          icon="pi pi-plus"
          (onClick)="toggleForm()" />
      </div>

      @if (showForm()) {
        <form class="form-card" (ngSubmit)="crear()" novalidate>
          <h4>Registrar nuevo año lectivo</h4>
          <div class="form-grid">
            <div class="field">
              <label>Año *</label>
              <p-inputnumber
                name="anio"
                [ngModel]="form.anio"
                (ngModelChange)="form.anio = $event"
                [useGrouping]="false"
                placeholder="2027"
                [style]="{ width: '100%' }" />
            </div>
            <div class="field">
              <label>Fecha inicio</label>
              <p-datepicker
                name="fechaInicio"
                [ngModel]="formFechaInicio()"
                (ngModelChange)="formFechaInicio.set($event)"
                dateFormat="dd/mm/yy"
                placeholder="dd/mm/aaaa"
                [style]="{ width: '100%' }" />
            </div>
            <div class="field">
              <label>Fecha fin</label>
              <p-datepicker
                name="fechaFin"
                [ngModel]="formFechaFin()"
                (ngModelChange)="formFechaFin.set($event)"
                dateFormat="dd/mm/yy"
                placeholder="dd/mm/aaaa"
                [style]="{ width: '100%' }" />
            </div>
            <div class="field field-full">
              <label>Descripción</label>
              <textarea
                pTextarea
                name="descripcion"
                [(ngModel)]="form.descripcion"
                placeholder="Descripción opcional"
                rows="2"
                style="width: 100%; resize: vertical"></textarea>
            </div>
          </div>
          <div class="form-actions">
            <p-button label="Cancelar" severity="secondary" [text]="true" (onClick)="toggleForm()" />
            <p-button
              type="submit"
              label="Guardar"
              icon="pi pi-check"
              [loading]="saving()"
              [disabled]="!form.anio" />
          </div>
        </form>
      }

      @if (loading()) {
        <div class="table-skeleton-card"><app-table-skeleton [filas]="4" [columnas]="[14,18,18,26,12]" [avatar]="false" /></div>
      } @else {
        <p-table
          [value]="anios()"
          responsiveLayout="scroll"
          stripedRows
          [sortField]="'anio'"
          [sortOrder]="-1">
          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="anio">Año <p-sortIcon field="anio" /></th>
              <th>Período</th>
              <th>Estado</th>
              <th>Descripción</th>
              <th style="width: 160px; text-align: right">Acciones</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-a>
            <tr>
              <td><strong>{{ a.anio }}</strong></td>
              <td class="td-periodo">
                @if (a.fechaInicio || a.fechaFin) {
                  {{ a.fechaInicio | date:'dd/MM/yyyy' }} — {{ a.fechaFin | date:'dd/MM/yyyy' }}
                } @else {
                  <span class="nd">Sin definir</span>
                }
              </td>
              <td>
                <p-tag
                  [value]="estadoLabel(a.estado)"
                  [severity]="estadoSeverity(a.estado)" />
              </td>
              <td class="td-desc">{{ a.descripcion ?? '—' }}</td>
              <td class="td-actions">
                @if (a.estado === 'PLANIFICACION') {
                  <p-button
                    icon="pi pi-play"
                    size="small"
                    [text]="true"
                    pTooltip="Activar"
                    (onClick)="activar(a)" />
                }
                @if (a.estado === 'ACTIVO') {
                  <p-button
                    icon="pi pi-lock"
                    size="small"
                    [text]="true"
                    severity="warn"
                    pTooltip="Cerrar año"
                    (onClick)="cerrar(a)" />
                }
                @if (a.estado === 'PLANIFICACION') {
                  <p-button
                    icon="pi pi-trash"
                    size="small"
                    [text]="true"
                    severity="danger"
                    pTooltip="Eliminar"
                    (onClick)="eliminar(a)" />
                }
              </td>
            </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="5" class="empty-msg">No hay años lectivos registrados todavía.</td>
            </tr>
          </ng-template>
        </p-table>
      }
    </div>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.5rem; min-height: 100%; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .page-title    { font-size: 1.625rem; font-weight: 700; color: var(--ink); margin: 0; letter-spacing: -0.02em; }
    .page-subtitle { font-size: 0.875rem; color: var(--ink-4); margin: 0.25rem 0 0; }

    .form-card {
      background: var(--card-bg);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 1.5rem;
    }
    .form-card h4 { margin: 0 0 1.25rem; font-size: 0.9375rem; font-weight: 600; color: var(--ink-2); }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }
    .field { display: flex; flex-direction: column; gap: 0.4rem; }
    .field label { font-size: 0.8125rem; font-weight: 500; color: var(--ink-3); }
    .field-full { grid-column: 1 / -1; }

    .form-actions { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1.25rem; }

    .td-periodo { font-size: 0.875rem; color: var(--ink-3); }
    .td-desc    { font-size: 0.875rem; color: var(--ink-3); max-width: 260px; }
    .td-actions { display: flex; justify-content: flex-end; gap: 0.25rem; }
    .nd         { color: var(--ink-4); font-style: italic; }

    .empty-msg { text-align: center; color: var(--ink-4); padding: 2.5rem; font-size: 0.9375rem; }
    .skeleton-list { display: flex; flex-direction: column; }
  `]
})
export class AniosLectivosComponent implements OnInit {
  private service = inject(AnioLectivoService);
  private messageService = inject(MessageService);

  loading = signal(true);
  saving  = signal(false);
  anios   = signal<AnioLectivoDTO[]>([]);
  showForm = signal(false);

  form: Partial<AnioLectivoDTO> = { anio: new Date().getFullYear() + 1, descripcion: '' };
  formFechaInicio = signal<Date | null>(null);
  formFechaFin    = signal<Date | null>(null);

  ngOnInit(): void {
    this.service.getAll().subscribe({
      next: data => { this.anios.set(data); this.loading.set(false); },
      error: ()   => this.loading.set(false)
    });
  }

  toggleForm(): void {
    this.showForm.update(v => !v);
    if (!this.showForm()) this.resetForm();
  }

  crear(): void {
    if (!this.form.anio) return;
    this.saving.set(true);

    const dto: AnioLectivoDTO = {
      anio: this.form.anio,
      descripcion: this.form.descripcion || undefined,
      fechaInicio: this.formFechaInicio()?.toISOString().slice(0, 10),
      fechaFin:    this.formFechaFin()?.toISOString().slice(0, 10),
    };

    this.service.create(dto).subscribe({
      next: saved => {
        this.anios.update(list => [saved, ...list]);
        this.saving.set(false);
        this.showForm.set(false);
        this.resetForm();
        this.messageService.add({ severity: 'success', summary: 'Listo', detail: `Año ${saved.anio} creado en planificación` });
      },
      error: (err) => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo crear el año lectivo' });
      }
    });
  }

  activar(anio: AnioLectivoDTO): void {
    this.service.activar(anio.id!).subscribe({
      next: updated => {
        this.anios.update(list => list.map(a => {
          if (a.estado === 'ACTIVO') return { ...a, estado: 'CERRADO' as Estado };
          return a.id === updated.id ? updated : a;
        }));
        this.messageService.add({ severity: 'success', summary: 'Activado', detail: `${updated.anio} es el año lectivo activo` });
      },
      error: err => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo activar' })
    });
  }

  cerrar(anio: AnioLectivoDTO): void {
    this.service.cerrar(anio.id!).subscribe({
      next: updated => {
        this.anios.update(list => list.map(a => a.id === updated.id ? updated : a));
        this.messageService.add({ severity: 'info', summary: 'Cerrado', detail: `Año ${updated.anio} cerrado` });
      },
      error: err => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo cerrar' })
    });
  }

  eliminar(anio: AnioLectivoDTO): void {
    this.service.delete(anio.id!).subscribe({
      next: () => {
        this.anios.update(list => list.filter(a => a.id !== anio.id));
        this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: `Año ${anio.anio} eliminado` });
      },
      error: err => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo eliminar' })
    });
  }

  estadoLabel(estado?: Estado): string {
    const labels: Record<Estado, string> = {
      PLANIFICACION: 'Planificación',
      ACTIVO:        'Activo',
      CERRADO:       'Cerrado'
    };
    return estado ? labels[estado] : '—';
  }

  estadoSeverity(estado?: Estado): 'success' | 'warn' | 'secondary' | 'danger' {
    const map: Record<Estado, 'success' | 'warn' | 'secondary' | 'danger'> = {
      ACTIVO:        'success',
      PLANIFICACION: 'warn',
      CERRADO:       'secondary'
    };
    return estado ? map[estado] : 'secondary';
  }

  private resetForm(): void {
    this.form = { anio: new Date().getFullYear() + 1, descripcion: '' };
    this.formFechaInicio.set(null);
    this.formFechaFin.set(null);
  }
}
