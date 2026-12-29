import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { FormsModule } from '@angular/forms';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { HorarioService, HorarioDTO, DIA_LABEL, DIAS } from '../../../core/services/horario.service';
import { CursoService, Curso } from '../../../core/services/curso.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-director-horarios',
  standalone: true,
  imports: [
    TableSkeletonComponent, CommonModule, FormsModule,
    TabsModule, TableModule, ButtonModule, SelectModule,
    InputTextModule, SkeletonModule, ToastModule, TooltipModule, DialogModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />

    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Horarios</h1>
          <p class="page-subtitle">Asignación de horarios por curso y día</p>
        </div>
        <p-button label="Nuevo horario" icon="pi pi-plus" (onClick)="abrirForm()" />
      </div>

      @if (loading()) {
        <div class="table-skeleton-card"><app-table-skeleton [filas]="5" [columnas]="[20,40,20]" [avatar]="false" /></div>
      } @else {
        <p-tabs [value]="diaActivo()" (valueChange)="setDia($event)" [scrollable]="true">
          <p-tablist>
            @for (dia of dias; track dia) {
              <p-tab [value]="dia">{{ diaLabel(dia) }}</p-tab>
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
              <th style="width: 100px; text-align: right">Acciones</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-h>
            <tr>
              <td class="td-hora">{{ h.horaInicio }} – {{ h.horaFin }}</td>
              <td><strong>{{ h.cursoNombre ?? '—' }}</strong></td>
              <td>{{ h.salon ?? '—' }}</td>
              <td class="td-actions">
                <p-button icon="pi pi-pencil" size="small" [text]="true" pTooltip="Editar" (onClick)="abrirForm(h)" />
                <p-button icon="pi pi-trash" size="small" [text]="true" severity="danger" pTooltip="Eliminar" (onClick)="eliminar(h)" />
              </td>
            </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="4" class="empty-msg">No hay horarios para el {{ diaLabel(diaActivo()) }}.</td>
            </tr>
          </ng-template>
        </p-table>
      }
    </div>

    <p-dialog
      appendTo="body"
      [header]="editando() ? 'Editar horario' : 'Nuevo horario'"
      [visible]="showDialog()"
      (visibleChange)="showDialog.set($event)"
      [modal]="true"
      [style]="{ width: '440px' }"
      [closable]="true">

      <form class="app-form" (ngSubmit)="guardar()" novalidate>
        <div class="form-section">
        <div class="field">
          <label>Curso <span class="req">*</span></label>
          <p-select
            [options]="cursoOptions()"
            name="cursoId" [ngModel]="form.cursoId"
            (ngModelChange)="form.cursoId = $event"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccioná un curso"
            styleClass="w-full" appendTo="body" />
        </div>
        <div class="field">
          <label>Día <span class="req">*</span></label>
          <p-select
            [options]="diaOptions"
            name="dia" [ngModel]="form.dia"
            (ngModelChange)="form.dia = $event"
            optionLabel="label"
            optionValue="value"
            placeholder="Día de la semana"
            styleClass="w-full" appendTo="body" />
        </div>
        <div class="field-row">
          <div class="field">
            <label>Hora inicio <span class="req">*</span></label>
            <input pInputText type="time" name="horaInicio" [(ngModel)]="form.horaInicio" />
          </div>
          <div class="field">
            <label>Hora fin <span class="req">*</span></label>
            <input pInputText type="time" name="horaFin" [(ngModel)]="form.horaFin" />
          </div>
        </div>
        <div class="field">
          <label>Salón</label>
          <input pInputText name="salon" [(ngModel)]="form.salon" placeholder="Ej: Aula 3B" />
        </div>
        </div>
        <div class="form-footer">
        <p-button label="Cancelar" severity="secondary" [text]="true" (onClick)="cerrarDialog()" />
        <p-button
          [label]="editando() ? 'Guardar cambios' : 'Crear'"
          icon="pi pi-check"
          type="submit"
          [loading]="saving()"
          [disabled]="!form.cursoId || !form.dia || !form.horaInicio || !form.horaFin" />
        </div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.25rem; min-height: 100%; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .page-title    { font-size: 1.625rem; font-weight: 700; color: var(--ink); margin: 0; letter-spacing: -0.02em; }
    .page-subtitle { font-size: 0.875rem; color: var(--ink-4); margin: 0.25rem 0 0; }

    .td-hora    { font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--ink-2); font-weight: 500; }
    .td-actions { display: flex; justify-content: flex-end; gap: 0.25rem; }
    .empty-msg  { text-align: center; color: var(--ink-4); padding: 2.5rem; }
  `]
})
export class DirectorHorariosComponent implements OnInit {
  private horarioService = inject(HorarioService);
  private cursoService   = inject(CursoService);
  private messageService = inject(MessageService);

  readonly dias = DIAS;
  readonly diaOptions = DIAS.map(d => ({ label: DIA_LABEL[d], value: d }));

  loading  = signal(true);
  saving   = signal(false);
  horarios = signal<HorarioDTO[]>([]);
  cursos   = signal<Curso[]>([]);
  diaActivo = signal<number>(1);
  setDia(v: string | number | undefined): void { if (v != null) this.diaActivo.set(Number(v)); }
  showDialog = signal(false);
  editando   = signal<HorarioDTO | null>(null);

  form: Partial<HorarioDTO> = {};

  horariosDia = computed(() =>
    this.horarios().filter(h => h.dia === this.diaActivo())
  );

  cursoOptions = computed(() =>
    this.cursos().map(c => ({
      label: `${c.nombre}${c.grados?.[0] ? ' — Grado ' + c.grados[0] : ''}${c.seccion ? ' ' + c.seccion : ''}`,
      value: c.id as number
    }))
  );

  ngOnInit(): void {
    this.horarioService.getAll().subscribe({
      next: data => { this.horarios.set(data); this.loading.set(false); },
      error: ()   => this.loading.set(false)
    });
    this.cursoService.getAll().subscribe(data => this.cursos.set(data));
  }

  diaLabel(dia: number): string {
    return DIA_LABEL[dia] ?? '—';
  }

  abrirForm(h?: HorarioDTO): void {
    if (h) {
      this.editando.set(h);
      this.form = { ...h };
    } else {
      this.editando.set(null);
      this.form = { dia: this.diaActivo() };
    }
    this.showDialog.set(true);
  }

  cerrarDialog(): void {
    this.showDialog.set(false);
    this.editando.set(null);
    this.form = {};
  }

  guardar(): void {
    if (!this.form.cursoId || !this.form.dia || !this.form.horaInicio || !this.form.horaFin) return;
    this.saving.set(true);

    const e = this.editando();
    const op$ = e?.id
      ? this.horarioService.update(e.id, this.form)
      : this.horarioService.create(this.form);

    op$.subscribe({
      next: saved => {
        if (e?.id) {
          this.horarios.update(list => list.map(h => h.id === saved.id ? saved : h));
          this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Horario actualizado' });
        } else {
          this.horarios.update(list => [saved, ...list]);
          this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Horario creado' });
        }
        this.saving.set(false);
        this.cerrarDialog();
      },
      error: err => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo guardar' });
      }
    });
  }

  eliminar(h: HorarioDTO): void {
    this.horarioService.delete(h.id!).subscribe({
      next: () => {
        this.horarios.update(list => list.filter(x => x.id !== h.id));
        this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Horario eliminado' });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
    });
  }
}
