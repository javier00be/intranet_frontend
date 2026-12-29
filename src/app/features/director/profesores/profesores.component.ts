import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { RowActionsComponent, AccionFila } from '../../../shared/components/row-actions/row-actions.component';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule, ButtonSeverity } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { ToastModule } from 'primeng/toast';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { ProfesorService, Profesor, ProfesorFormOutput } from '../../../core/services/profesor.service';
import { CursoService, Curso } from '../../../core/services/curso.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProfesorFormComponent } from '../../../shared/components/profesor-form/profesor-form.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { forkJoin } from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-profesores',
  standalone: true,
  imports: [
    TableSkeletonComponent, RowActionsComponent, CommonModule, FormsModule, TableModule, ButtonModule,
    TagModule, AvatarModule, ToastModule,
    CheckboxModule, TooltipModule, ProfesorFormComponent, ModalComponent, ConfirmModalComponent
  ],
  providers: [MessageService],
  templateUrl: './profesores.component.html',
  styleUrl: './profesores.component.scss'
})
export class ProfesoresComponent implements OnInit {
  private profesorService = inject(ProfesorService);
  private cursoService = inject(CursoService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  displayCreate = signal(false);
  displayEdit = signal(false);
  displayCursos = signal(false);
  displayConfirm = signal(false);
  pendingProfe = signal<Profesor | null>(null);
  pendingAction = signal<'desactivar' | 'reactivar'>('desactivar');
  isLoading = signal(true);
  loadingCursos = signal(false);
  guardandoCursos = signal(false);

  profesores = signal<Profesor[]>([]);

  /** Texto del buscador de la tabla (también llega desde el buscador general con ?buscar=). */
  busqueda = signal('');
  profesoresFiltrados = computed(() => {
    const q = this.normalizar(this.busqueda());
    if (!q) return this.profesores();
    return this.profesores().filter(x => this.normalizar((x.usuario?.nombre ?? '') + " " + (x.usuario?.apellido ?? '') + " " + (x.usuario?.email ?? '') + " " + (x.telefono ?? '')).includes(q));
  });
  private route = inject(ActivatedRoute);

  private normalizar(t: string): string {
    return (t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  todosLosCursos = signal<Curso[]>([]);
  selectedProfe = signal<Profesor | null>(null);
  cursosSeleccionados = signal(new Set<number>());

  ngOnInit() {
    this.route.queryParamMap.subscribe(q => { const b = q.get('buscar'); if (b !== null) this.busqueda.set(b); });
    this.loadAll();
  }

  loadAll() {
    this.isLoading.set(true);
    forkJoin({ profesores: this.profesorService.getAll(), cursos: this.cursoService.getAll() }).subscribe({
      next: ({ profesores, cursos }) => { this.profesores.set(profesores); this.todosLosCursos.set(cursos); this.isLoading.set(false); },
      error: () => { this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los datos' }); this.isLoading.set(false); }
    });
  }

  cursosDeProfesor(profesorId: number): Curso[] { return this.todosLosCursos().filter(c => c.profesorIds?.includes(profesorId) ?? false); }

  showCreateDialog() { this.displayCreate.set(true); }

  showEditDialog(profe: Profesor) { this.selectedProfe.set(profe); this.displayEdit.set(true); }

  /** Acciones del menú "⋯" de cada profesor. */
  accionesProfe(profe: Profesor): AccionFila[] {
    const activo = profe.activo !== false;
    return [
      { label: 'Editar', icon: 'pi pi-pencil', run: () => this.showEditDialog(profe) },
      { label: 'Asignar cursos', icon: 'pi pi-book', run: () => this.showCursosDialog(profe) },
      activo
        ? { label: 'Desactivar', icon: 'pi pi-ban', run: () => this.onToggleActivoProfe(profe), peligro: true }
        : { label: 'Reactivar', icon: 'pi pi-check-circle', run: () => this.onToggleActivoProfe(profe) }
    ];
  }

  showCursosDialog(profe: Profesor) {
    this.selectedProfe.set(profe);
    this.cursosSeleccionados.set(new Set(
      this.todosLosCursos().filter(c => c.profesorIds?.includes(profe.id!) ?? false).map(c => c.id!)
    ));
    this.displayCursos.set(true);
  }

  isCursoSelected(cursoId: number): boolean { return this.cursosSeleccionados().has(cursoId); }

  toggleCurso(curso: Curso, selected: boolean) {
    const set = new Set(this.cursosSeleccionados());
    selected ? set.add(curso.id!) : set.delete(curso.id!);
    this.cursosSeleccionados.set(set);
  }

  guardarAsignacion() {
    if (!this.selectedProfe()?.id) return;
    this.guardandoCursos.set(true);
    this.profesorService.assignCursos(this.selectedProfe()!.id!, Array.from(this.cursosSeleccionados())).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Cursos asignados correctamente' });
        this.guardandoCursos.set(false);
        this.displayCursos.set(false);
        this.loadAll();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar la asignación' });
        this.guardandoCursos.set(false);
      }
    });
  }

  async onCreateProfe(data: ProfesorFormOutput) {
    const reg = await this.authService.adminRegisterUser({ email: data.email, password: data.password!, nombre: data.nombre, apellido: data.apellido, rol: 'PROFESOR' });
    if (!reg.success) { this.messageService.add({ severity: 'error', summary: 'Error', detail: reg.message }); return; }
    this.profesorService.create({ usuario: { id: reg.userId }, telefono: data.telefono }).subscribe({
      next: () => { this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Profesor registrado' }); this.displayCreate.set(false); this.loadAll(); },
      error: () => { this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear el perfil' }); }
    });
  }

  onUpdateProfe(data: ProfesorFormOutput) {
    if (!this.selectedProfe()) return;
    this.profesorService.update(this.selectedProfe()!.id!, { usuario: { id: this.selectedProfe()!.usuario.id }, telefono: data.telefono }).subscribe({
      next: () => { this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Profesor actualizado' }); this.displayEdit.set(false); this.loadAll(); },
      error: () => { this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar' }); }
    });
  }

  onToggleActivoProfe(profe: Profesor) {
    this.pendingProfe.set(profe);
    this.pendingAction.set(profe.activo !== false ? 'desactivar' : 'reactivar');
    this.displayConfirm.set(true);
  }

  executeAction() {
    if (!this.pendingProfe()?.id) return;
    const op = this.pendingAction() === 'desactivar'
      ? this.profesorService.delete(this.pendingProfe()!.id!)
      : this.profesorService.reactivate(this.pendingProfe()!.id!);
    op.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: `Profesor ${this.pendingAction() === 'desactivar' ? 'desactivado' : 'reactivado'}` });
        this.pendingProfe.set(null);
        this.loadAll();
      },
      error: () => { this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo completar la acción' }); }
    });
  }

  get confirmSev(): ButtonSeverity { return this.pendingAction() === 'desactivar' ? 'danger' : 'success'; }

  cursosPorNivel = computed(() => {
    const order = [
      { nivel: 'INICIAL',    label: 'Inicial',    color: '#f59e0b' },
      { nivel: 'PRIMARIA',   label: 'Primaria',   color: '#6366f1' },
      { nivel: 'SECUNDARIA', label: 'Secundaria', color: '#10b981' },
    ];
    return order
      .map(n => ({ ...n, cursos: this.todosLosCursos().filter(c => c.nivel === n.nivel) }))
      .filter(n => n.cursos.length > 0);
  });

  getIniciales(profe: Profesor): string { return `${profe.usuario?.nombre?.[0] ?? ''}${profe.usuario?.apellido?.[0] ?? ''}`.toUpperCase() || '?'; }
  nivelColor(nivel: string): string { return ({ INICIAL: '#f59e0b', PRIMARIA: '#6366f1', SECUNDARIA: '#10b981' } as any)[nivel] ?? '#9ca3af'; }
  nivelLabel(nivel: string): string { return ({ INICIAL: 'Inicial', PRIMARIA: 'Primaria', SECUNDARIA: 'Secundaria' } as any)[nivel] ?? nivel; }
}
