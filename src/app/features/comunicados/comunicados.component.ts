import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageService } from 'primeng/api';
import { ComunicadoService, ComunicadoDTO, ComunicadoTipo, ComunicadoAudiencia } from '../../core/services/comunicado.service';
import { NIVELES } from '../../shared/utils/filtros';
import { GRADOS_POR_NIVEL, etiquetaGrado } from '../../shared/components/exportar-siagie/periodos';
import { AuthService } from '../../core/services/auth.service';

const TIPO_META: Record<ComunicadoTipo, { label: string; color: string }> = {
  CIRCULAR:    { label: 'Circular',    color: '#3b82f6' },
  AVISO:       { label: 'Aviso',       color: '#f59e0b' },
  COMUNICADO:  { label: 'Comunicado',  color: '#8b5cf6' },
};

const AUDIENCIA_META: Record<ComunicadoAudiencia, { label: string; color: string }> = {
  TODOS:        { label: 'Todos',       color: '#6b7280' },
  PADRES:       { label: 'Padres',      color: '#10b981' },
  PROFESORES:   { label: 'Profesores',  color: '#3b82f6' },
  ESTUDIANTES:  { label: 'Estudiantes', color: '#f97316' },
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-comunicados',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    ButtonModule, ToastModule, TooltipModule, DialogModule,
    SelectModule, InputTextModule, Textarea, SkeletonModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />

    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Comunicados</h1>
          <p class="page-subtitle">Circulares, avisos y comunicados institucionales</p>
        </div>
        @if (esDirector()) {
          <p-button label="Nuevo comunicado" icon="pi pi-plus" (onClick)="abrirForm()" />
        }
      </div>

      @if (loading()) {
        <div class="feed">
          @for (i of [1,2,3]; track i) {
            <div class="card-skeleton">
              <p-skeleton height="1rem" width="20%" styleClass="mb-2" />
              <p-skeleton height="1.375rem" width="60%" styleClass="mb-2" />
              <p-skeleton height="0.875rem" width="90%" styleClass="mb-1" />
              <p-skeleton height="0.875rem" width="75%" />
            </div>
          }
        </div>
      } @else if (comunicados().length === 0) {
        <div class="empty-state">
          <i class="pi pi-megaphone"></i>
          <p>No hay comunicados disponibles.</p>
        </div>
      } @else {
        <div class="feed">
          @for (c of comunicados(); track c.id) {
            <div class="card" [class.inactivo]="c.activo === false">
              <div class="card-top">
                <div class="badges">
                  @if (c.tipo) {
                    <span class="badge" [style.background]="tipoBg(c.tipo)" [style.color]="tipoColor(c.tipo)">
                      {{ tipoLabel(c.tipo) }}
                    </span>
                  }
                  @if (c.audiencia) {
                    <span class="badge badge-outline" [style.border-color]="audienciaColor(c.audiencia)" [style.color]="audienciaColor(c.audiencia)">
                      {{ audienciaLabel(c.audiencia) }}
                    </span>
                  }
                  @if (segmentoTexto(c); as seg) {
                    <span class="badge badge-outline">{{ seg }}</span>
                  }
                </div>
                @if (esDirector()) {
                  <div class="card-actions">
                    <p-button icon="pi pi-pencil" size="small" [text]="true" pTooltip="Editar" (onClick)="abrirForm(c)" />
                    <p-button icon="pi pi-trash"  size="small" [text]="true" severity="danger" pTooltip="Eliminar" (onClick)="eliminar(c)" />
                  </div>
                }
              </div>

              <h3 class="card-title">{{ c.titulo }}</h3>

              @if (c.contenido) {
                <p class="card-body" [class.expandido]="expandido(c.id!)">
                  {{ c.contenido }}
                </p>
                @if (c.contenido.length > 200) {
                  <button class="toggle-link" (click)="toggleExpand(c.id!)">
                    {{ expandido(c.id!) ? 'Ver menos' : 'Ver más' }}
                  </button>
                }
              }

              <div class="card-footer">
                <span class="autor"><i class="pi pi-user"></i> {{ c.autorNombre ?? 'Dirección' }}</span>
                @if (c.fechaPublicacion) {
                  <span class="fecha">{{ c.fechaPublicacion | date:'dd/MM/yyyy HH:mm' }}</span>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Dialog crear/editar -->
    <p-dialog
      appendTo="body"
      [header]="editando() ? 'Editar comunicado' : 'Nuevo comunicado'"
      [visible]="showDialog()"
      (visibleChange)="showDialog.set($event)"
      [modal]="true"
      [style]="{ width: '520px' }"
      [draggable]="false"
      [closable]="true">

      <form class="app-form" (ngSubmit)="guardar()" novalidate>
        <div class="form-section">
          <div class="field">
            <label for="com-titulo">Título <span class="req">*</span></label>
            <input pInputText id="com-titulo" name="titulo" [(ngModel)]="form.titulo" placeholder="Título del comunicado" />
          </div>
          <div class="field-row">
            <div class="field">
              <label>Tipo <span class="req">*</span></label>
              <p-select name="tipo" [options]="tipoOptions" [(ngModel)]="form.tipo"
                optionLabel="label" optionValue="value" placeholder="Tipo" appendTo="body" styleClass="w-full" />
            </div>
            <div class="field">
              <label>Audiencia <span class="req">*</span></label>
              <p-select name="audiencia" [options]="audienciaOptions" [(ngModel)]="form.audiencia"
                optionLabel="label" optionValue="value" placeholder="Audiencia" appendTo="body" styleClass="w-full" />
            </div>
          </div>
          @if (form.audiencia === 'PADRES' || form.audiencia === 'TODOS') {
            <div class="field-row-3">
              <div class="field">
                <label for="com-nivel">Solo para el nivel</label>
                <p-select inputId="com-nivel" name="nivel" [options]="nivelOptions" [(ngModel)]="form.nivel" (ngModelChange)="form.grado = null"
                  optionLabel="label" optionValue="value" placeholder="Todos" [showClear]="true" appendTo="body" styleClass="w-full" />
              </div>
              <div class="field">
                <label for="com-grado">Grado</label>
                <p-select inputId="com-grado" name="grado" [options]="gradoOptions()" [(ngModel)]="form.grado" [disabled]="!form.nivel"
                  optionLabel="label" optionValue="value" placeholder="Todos" [showClear]="true" appendTo="body" styleClass="w-full" />
              </div>
              <div class="field">
                <label for="com-seccion">Sección</label>
                <input pInputText id="com-seccion" name="seccion" [(ngModel)]="form.seccion" maxlength="3" placeholder="Todas" [disabled]="!form.grado" />
              </div>
            </div>
            <p class="hint">Cada familia del grupo recibe un aviso en la intranet al publicar.</p>
          }
          <div class="field">
            <label for="com-contenido">Contenido</label>
            <textarea pTextarea id="com-contenido" name="contenido" [(ngModel)]="form.contenido"
              placeholder="Escribe el contenido del comunicado…" rows="5" style="resize: vertical"></textarea>
          </div>
        </div>
        <div class="form-footer">
          <p-button label="Cancelar" severity="secondary" [text]="true" (onClick)="cerrarDialog()" />
          <p-button type="submit"
            [label]="editando() ? 'Guardar cambios' : 'Publicar'"
            icon="pi pi-send"
            [loading]="saving()"
            [disabled]="!form.titulo?.trim() || !form.tipo || !form.audiencia" />
        </div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .page { padding: 1.75rem 2rem; display: flex; flex-direction: column; gap: 1.5rem; min-height: 100%; }

    .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .page-title    { font-size: 1.625rem; font-weight: 700; color: var(--ink); margin: 0; letter-spacing: -0.02em; }
    .page-subtitle { font-size: 0.875rem; color: var(--ink-4); margin: 0.25rem 0 0; }

    .feed { display: flex; flex-direction: column; gap: 1rem; max-width: 760px; }

    .card-skeleton {
      background: var(--card-bg);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 1.25rem;
    }

    .card {
      background: var(--card-bg);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 1.25rem 1.375rem;
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
      transition: box-shadow 0.15s;
    }
    .card:hover { box-shadow: 0 2px 12px rgba(0,0,0,.06); }
    .card.inactivo { opacity: 0.55; }

    .card-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .badges { display: flex; gap: 0.5rem; flex-wrap: wrap; }

    .badge {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 600;
      padding: 0.2em 0.65em;
      border-radius: 6px;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }
    .badge-outline {
      background: transparent !important;
      border: 1.5px solid;
    }

    .card-actions { display: flex; gap: 0.125rem; }

    .card-title { font-size: 1.0625rem; font-weight: 600; color: var(--ink); margin: 0; line-height: 1.4; }

    .card-body {
      font-size: 0.875rem;
      color: var(--ink-3);
      line-height: 1.6;
      margin: 0;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .card-body.expandido {
      display: block;
      -webkit-line-clamp: unset;
      overflow: visible;
    }

    .toggle-link {
      background: none; border: none; cursor: pointer;
      color: var(--accent); font-size: 0.8125rem;
      padding: 0; font-family: inherit;
    }
    .toggle-link:hover { text-decoration: underline; }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.25rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--line);
    }
    .autor { display: flex; align-items: center; gap: 0.35rem; font-size: 0.8125rem; color: var(--ink-4); }
    .autor i { font-size: 0.75rem; }
    .fecha { font-size: 0.8rem; color: var(--ink-4); }

    .empty-state { display: flex; flex-direction: column; align-items: center; padding: 4rem; gap: 0.75rem; }
    .empty-state i { font-size: 2.5rem; color: var(--line); }
    .empty-state p { font-size: 0.9375rem; color: var(--ink-4); margin: 0; }

    .app-form textarea, .app-form input { width: 100%; }
  `]
})
export class ComunicadosComponent implements OnInit {
  private comunicadoService = inject(ComunicadoService);
  private authService       = inject(AuthService);
  private messageService    = inject(MessageService);

  readonly tipoOptions = Object.entries(TIPO_META).map(([value, m]) => ({ label: m.label, value }));
  readonly audienciaOptions = Object.entries(AUDIENCIA_META).map(([value, m]) => ({ label: m.label, value }));
  readonly nivelOptions = NIVELES;
  /** Grados del nivel elegido en el formulario. */
  gradoOptions(): { label: string; value: number }[] {
    const n = this.form.nivel;
    return n ? (GRADOS_POR_NIVEL[n] ?? []).map(g => ({ label: etiquetaGrado(n, g), value: g })) : [];
  }

  /** "Primaria · 3° · A" para avisos de un grupo; null si es para todo el colegio. */
  segmentoTexto(c: ComunicadoDTO): string | null {
    if (!c.nivel) return null;
    const nivel = NIVELES.find(n => n.value === c.nivel)?.label ?? c.nivel;
    return [nivel, c.grado != null ? etiquetaGrado(c.nivel, c.grado) : null, c.seccion ? `Sección ${c.seccion}` : null]
      .filter(Boolean).join(' · ');
  }

  loading    = signal(true);
  saving     = signal(false);
  comunicados = signal<ComunicadoDTO[]>([]);
  showDialog  = signal(false);
  editando    = signal<ComunicadoDTO | null>(null);
  expandidos  = signal<Set<number>>(new Set());

  form: Partial<ComunicadoDTO> = {};

  esDirector = computed(() => this.authService.user()?.rol === 'director');

  ngOnInit(): void {
    this.comunicadoService.getAll().subscribe({
      next: data => { this.comunicados.set(data); this.loading.set(false); },
      error: ()   => this.loading.set(false)
    });
  }

  expandido(id: number): boolean {
    return this.expandidos().has(id);
  }

  toggleExpand(id: number): void {
    this.expandidos.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  abrirForm(c?: ComunicadoDTO): void {
    if (c) {
      this.editando.set(c);
      this.form = { titulo: c.titulo, contenido: c.contenido, tipo: c.tipo, audiencia: c.audiencia,
        nivel: c.nivel ?? null, grado: c.grado ?? null, seccion: c.seccion ?? null };
    } else {
      this.editando.set(null);
      this.form = { tipo: 'COMUNICADO', audiencia: 'TODOS' };
    }
    this.showDialog.set(true);
  }

  cerrarDialog(): void {
    this.showDialog.set(false);
    this.editando.set(null);
    this.form = {};
  }

  guardar(): void {
    if (!this.form.titulo?.trim() || !this.form.tipo || !this.form.audiencia) return;
    this.saving.set(true);

    const e = this.editando();
    // El backend exige "activo"; si no se envía, rechaza el comunicado.
    const paraFamilias = this.form.audiencia === 'PADRES' || this.form.audiencia === 'TODOS';
    const payload = {
      ...this.form,
      nivel: paraFamilias ? this.form.nivel ?? null : null,
      grado: paraFamilias && this.form.nivel ? this.form.grado ?? null : null,
      seccion: paraFamilias && this.form.grado ? (this.form.seccion?.trim().toUpperCase() || null) : null,
      activo: e?.activo ?? true
    } as ComunicadoDTO;
    const op$ = e?.id
      ? this.comunicadoService.update(e.id, payload)
      : this.comunicadoService.create(payload);

    op$.subscribe({
      next: saved => {
        if (e?.id) {
          this.comunicados.update(list => list.map(c => c.id === saved.id ? saved : c));
          this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Comunicado actualizado' });
        } else {
          this.comunicados.update(list => [saved, ...list]);
          const avisadas = saved.familiasAvisadas;
          this.messageService.add({ severity: 'success', summary: 'Publicado',
            detail: avisadas != null ? `"${saved.titulo}" publicado. Avisamos a ${avisadas} familia(s).` : `"${saved.titulo}" publicado` });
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

  eliminar(c: ComunicadoDTO): void {
    this.comunicadoService.delete(c.id!).subscribe({
      next: () => {
        this.comunicados.update(list => list.filter(x => x.id !== c.id));
        this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Comunicado eliminado' });
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
    });
  }

  tipoLabel(tipo: ComunicadoTipo): string   { return TIPO_META[tipo]?.label ?? tipo; }
  tipoColor(tipo: ComunicadoTipo): string   { return TIPO_META[tipo]?.color ?? '#6b7280'; }
  tipoBg(tipo: ComunicadoTipo): string      { return (TIPO_META[tipo]?.color ?? '#6b7280') + '1a'; }

  audienciaLabel(a: ComunicadoAudiencia): string { return AUDIENCIA_META[a]?.label ?? a; }
  audienciaColor(a: ComunicadoAudiencia): string { return AUDIENCIA_META[a]?.color ?? '#6b7280'; }
}
