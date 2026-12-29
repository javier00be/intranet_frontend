import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { DatePicker } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { CursoService, Curso } from '../../../core/services/curso.service';
import { TareaService, TareaDTO } from '../../../core/services/tarea.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tareas',
  standalone: true,
  imports: [
    TableSkeletonComponent, CommonModule, FormsModule,
    Select, InputTextModule, Textarea, DatePicker, ButtonModule,
    TableModule, SkeletonModule, ToastModule, ConfirmDialogModule, TooltipModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmdialog />

    <div class="page">
      <div class="page-header">
        <h1 class="page-title">Gestión de tareas</h1>
      </div>

      <div class="filter-bar">
        <p-select
          [options]="cursoOptions()"
          [ngModel]="selectedCursoId()"
          (ngModelChange)="selectedCursoId.set($event); onCursoChange()"
          optionLabel="label"
          optionValue="value"
          placeholder="Seleccioná un curso"
          [style]="{ minWidth: '320px' }" />
      </div>

      @if (selectedCursoId()) {
        <form class="nueva-tarea-form" (ngSubmit)="crearTarea()" novalidate>
          <h4>Nueva tarea</h4>
          <input #fileInput type="file" style="display:none" (change)="onFileSelected($event)" />

          <div class="form-row">
            <input
              pInputText
              name="titulo" [(ngModel)]="form.titulo"
              placeholder="Título de la tarea"
              style="flex: 1" />
            <p-datepicker
              name="fechaEntrega" [(ngModel)]="form.fechaEntrega"
              dateFormat="dd/mm/yy"
              placeholder="Fecha de entrega"
              [style]="{ width: '180px' }" />
            <p-button
              icon="pi pi-paperclip"
              [text]="true"
              pTooltip="Adjuntar archivo"
              (onClick)="fileInput.click()" />
            @if (selectedFile()) {
              <span class="file-chip">
                <i class="pi pi-file"></i> {{ selectedFile()!.name }}
                <button type="button" class="chip-remove" aria-label="Quitar archivo" (click)="clearFile(); fileInput.value = ''">×</button>
              </span>
            }
            <p-button
              type="submit"
              label="Agregar"
              icon="pi pi-plus"
              [loading]="saving()"
              [disabled]="!form.titulo.trim()" />
          </div>
          <div class="form-row">
            <textarea
              pTextarea
              name="descripcion" [(ngModel)]="form.descripcion"
              placeholder="Descripción (opcional)"
              rows="2"
              style="flex: 1; resize: vertical"></textarea>
          </div>
        </form>

        @if (loading()) {
          <div class="table-skeleton-card"><app-table-skeleton [filas]="4" [columnas]="[34,18,14,12]" [avatar]="false" /></div>
        } @else {
          <p-table
            [value]="tareas()"
            responsiveLayout="scroll"
            stripedRows
            [rows]="20"
            [paginator]="tareas().length > 20">
            <ng-template pTemplate="header">
              <tr>
                <th>Título</th>
                <th>Descripción</th>
                <th>Fecha de entrega</th>
                <th>Adjunto</th>
                <th style="width: 80px"></th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-t>
              <tr>
                <td><strong>{{ t.titulo }}</strong></td>
                <td class="td-desc">{{ t.descripcion ?? '—' }}</td>
                <td>{{ t.fechaEntrega ? (t.fechaEntrega | date:'dd/MM/yyyy') : '—' }}</td>
                <td>
                  @if (t.archivoUrl) {
                    <p-button
                      icon="pi pi-download"
                      size="small"
                      [text]="true"
                      pTooltip="Descargar adjunto"
                      (onClick)="descargar(t)" />
                  } @else {
                    <p-button
                      icon="pi pi-upload"
                      size="small"
                      [text]="true"
                      severity="secondary"
                      pTooltip="Subir adjunto"
                      (onClick)="uploadParaTarea(t)" />
                  }
                </td>
                <td>
                  <p-button
                    icon="pi pi-trash"
                    severity="danger"
                    size="small"
                    [text]="true"
                    (onClick)="confirmarEliminar(t)" />
                </td>
              </tr>
            </ng-template>
            <ng-template pTemplate="emptymessage">
              <tr>
                <td colspan="4" class="empty-msg">No hay tareas para este curso todavía.</td>
              </tr>
            </ng-template>
          </p-table>
        }
      } @else {
        <div class="select-prompt">
          <i class="pi pi-book"></i>
          <p>Seleccioná un curso para ver y crear tareas</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.5rem; min-height: 100%; }

    .page-header { display: flex; flex-direction: column; gap: 0.25rem; }
    .page-title { font-size: 1.625rem; font-weight: 700; color: var(--ink); margin: 0; letter-spacing: -0.02em; }

    .filter-bar { display: flex; align-items: center; gap: 1rem; }

    .nueva-tarea-form {
      background: var(--card-bg);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 1.25rem;
    }
    .nueva-tarea-form h4 { margin: 0 0 1rem; font-size: 0.9375rem; font-weight: 600; color: var(--ink-2); }

    .form-row { display: flex; gap: 0.75rem; align-items: flex-start; flex-wrap: wrap; margin-bottom: 0.75rem; }
    .form-row:last-child { margin-bottom: 0; }

    .td-desc { color: var(--ink-3); font-size: 0.875rem; max-width: 280px; }

    .empty-msg { text-align: center; color: var(--ink-4); padding: 2rem; font-size: 0.9375rem; }

    .select-prompt { text-align: center; padding: 4rem; color: var(--ink-4); }
    .select-prompt i { font-size: 2.5rem; display: block; margin-bottom: 1rem; color: var(--line); }
    .select-prompt p { margin: 0; font-size: 0.9375rem; }

    .file-chip {
      display: inline-flex; align-items: center; gap: 0.35rem;
      background: var(--accent-soft); color: var(--accent);
      padding: 0.25em 0.6em; border-radius: 6px; font-size: 0.8125rem;
      max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .chip-remove {
      background: none; border: none; cursor: pointer;
      color: var(--accent); font-size: 1rem; line-height: 1; padding: 0;
    }
  `]
})
export class TareasComponent implements OnInit {
  private cursoService = inject(CursoService);
  private tareaService = inject(TareaService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  cursos   = signal<Curso[]>([]);
  tareas   = signal<TareaDTO[]>([]);
  loading  = signal(false);
  saving   = signal(false);
  selectedCursoId  = signal<number | null>(null);
  selectedFile     = signal<File | null>(null);
  uploadTargetId   = signal<number | null>(null);

  form = { titulo: '', descripcion: '', fechaEntrega: null as Date | null };

  cursoOptions = computed(() =>
    this.cursos().map(c => ({
      label: `${c.nombre} — ${c.nivel} Grado ${c.grados?.[0]} ${c.seccion ?? ''}`.trim(),
      value: c.id as number
    }))
  );

  ngOnInit() {
    this.cursoService.getMisCursos().subscribe(cursos => this.cursos.set(cursos));
  }

  onCursoChange() {
    if (!this.selectedCursoId()) return;
    this.loading.set(true);
    this.tareaService.getByCurso(this.selectedCursoId()!).subscribe({
      next: (data) => { this.tareas.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (this.uploadTargetId()) {
      // Upload directo a una tarea existente
      if (file) this.subirAdjuntoATarea(this.uploadTargetId()!, file);
      this.uploadTargetId.set(null);
    } else {
      this.selectedFile.set(file);
    }
  }

  clearFile(): void {
    this.selectedFile.set(null);
  }

  uploadParaTarea(tarea: TareaDTO): void {
    this.uploadTargetId.set(tarea.id!);
    this.fileInputRef.nativeElement.click();
  }

  private subirAdjuntoATarea(tareaId: number, file: File): void {
    this.tareaService.uploadAdjunto(tareaId, file).subscribe({
      next: ({ archivoUrl }) => {
        this.tareas.update(list => list.map(t => t.id === tareaId ? { ...t, archivoUrl } : t));
        this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Adjunto subido' });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo subir el archivo' })
    });
  }

  descargar(tarea: TareaDTO): void {
    if (!tarea.archivoUrl) return;
    const nombre = tarea.archivoUrl.split('/').pop() ?? 'adjunto';
    this.tareaService.downloadAdjunto(tarea.archivoUrl, nombre);
  }

  crearTarea() {
    if (!this.selectedCursoId() || !this.form.titulo.trim()) return;
    this.saving.set(true);
    const file = this.selectedFile();

    const dto: TareaDTO = {
      cursoId: this.selectedCursoId()!,
      titulo: this.form.titulo.trim(),
      descripcion: this.form.descripcion.trim() || undefined,
      fechaEntrega: this.form.fechaEntrega
          ? this.form.fechaEntrega.toISOString().slice(0, 19)
          : undefined,
    };

    this.tareaService.create(dto).subscribe({
      next: (saved) => {
        this.form = { titulo: '', descripcion: '', fechaEntrega: null };
        this.selectedFile.set(null);
        if (file && saved.id) {
          this.tareaService.uploadAdjunto(saved.id, file).subscribe({
            next: ({ archivoUrl }) => {
              this.tareas.update(list => [{ ...saved, archivoUrl }, ...list]);
              this.saving.set(false);
              this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Tarea creada con adjunto' });
            },
            error: () => {
              this.tareas.update(list => [saved, ...list]);
              this.saving.set(false);
              this.messageService.add({ severity: 'warn', summary: 'Parcial', detail: 'Tarea creada, pero no se pudo subir el adjunto' });
            }
          });
        } else {
          this.tareas.update(list => [saved, ...list]);
          this.saving.set(false);
          this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Tarea creada' });
        }
      },
      error: () => {
        this.saving.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear la tarea' });
      }
    });
  }

  confirmarEliminar(tarea: TareaDTO) {
    this.confirmationService.confirm({
      message: `¿Eliminár la tarea "${tarea.titulo}"?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-trash',
      accept: () => this.eliminar(tarea),
    });
  }

  private eliminar(tarea: TareaDTO) {
    this.tareaService.delete(tarea.id!).subscribe({
      next: () => {
        this.tareas.update(list => list.filter(t => t.id !== tarea.id));
        this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Tarea eliminada' });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
    });
  }
}
