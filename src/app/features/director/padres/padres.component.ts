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
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { PadreService, Padre, PadreFormOutput } from '../../../core/services/padre.service';
import { AuthService } from '../../../core/services/auth.service';
import { PadreFormComponent } from '../../../shared/components/padre-form/padre-form.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-padres',
  standalone: true,
  imports: [
    TableSkeletonComponent, RowActionsComponent, CommonModule, FormsModule, TableModule, ButtonModule,
    TagModule, AvatarModule,
    ToastModule, InputTextModule, PadreFormComponent, ModalComponent, ConfirmModalComponent
  ],
  providers: [MessageService],
  templateUrl: './padres.component.html',
  styleUrl: './padres.component.scss'
})
export class PadresComponent implements OnInit {
  private padreService = inject(PadreService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  displayCreate = signal(false);
  displayEdit = signal(false);
  displayAsignar = signal(false);
  displayConfirm = signal(false);
  pendingPadre = signal<Padre | null>(null);
  pendingAction = signal<'desactivar' | 'reactivar'>('desactivar');
  isLoading = signal(true);
  padres = signal<Padre[]>([]);

  /** Texto del buscador de la tabla (también llega desde el buscador general con ?buscar=). */
  busqueda = signal('');
  padresFiltrados = computed(() => {
    const q = this.normalizar(this.busqueda());
    if (!q) return this.padres();
    return this.padres().filter(x => this.normalizar((x.usuario?.nombre ?? '') + " " + (x.usuario?.apellido ?? '') + " " + (x.usuario?.email ?? '') + " " + (x.telefono ?? '')).includes(q));
  });
  private route = inject(ActivatedRoute);

  private normalizar(t: string): string {
    return (t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  selectedPadre = signal<Padre | null>(null);
  hijoIdInput = signal<number | null>(null);

  ngOnInit() {
    this.route.queryParamMap.subscribe(q => { const b = q.get('buscar'); if (b !== null) this.busqueda.set(b); });
    this.loadPadres();
  }

  loadPadres() {
    this.isLoading.set(true);
    this.padreService.getAll().subscribe({
      next: (data) => { this.padres.set(data); this.isLoading.set(false); },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los padres' });
        this.isLoading.set(false);
      }
    });
  }

  showCreateDialog() {
    this.selectedPadre.set(null);
    this.displayCreate.set(true);
  }

  /** Acciones del menú "⋯" de cada padre. */
  accionesPadre(padre: Padre): AccionFila[] {
    const activo = padre.activo !== false;
    return [
      { label: 'Editar', icon: 'pi pi-pencil', run: () => this.showEditDialog(padre) },
      { label: 'Asignar hijo', icon: 'pi pi-link', run: () => this.showAsignarHijoDialog(padre) },
      activo
        ? { label: 'Desactivar', icon: 'pi pi-ban', run: () => this.onToggleActivoPadre(padre), peligro: true }
        : { label: 'Reactivar', icon: 'pi pi-check-circle', run: () => this.onToggleActivoPadre(padre) }
    ];
  }

  showEditDialog(padre: Padre) {
    this.selectedPadre.set(padre);
    this.displayEdit.set(true);
  }

  showAsignarHijoDialog(padre: Padre) {
    this.selectedPadre.set(padre);
    this.hijoIdInput.set(null);
    this.displayAsignar.set(true);
  }

  async onCreatePadre(data: PadreFormOutput) {
    const regResult = await this.authService.adminRegisterUser({
      email: data.email,
      password: data.password!,
      nombre: data.nombre,
      apellido: data.apellido,
      rol: 'PADRE'
    });

    if (!regResult.success) {
      this.messageService.add({ severity: 'error', summary: 'Error al crear cuenta', detail: regResult.message });
      return;
    }

    this.padreService.create({
      usuario: { id: regResult.userId },
      telefono: data.telefono
    }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Padre registrado correctamente' });
        this.displayCreate.set(false);
        this.loadPadres();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear el perfil del padre' });
      }
    });
  }

  onUpdatePadre(data: PadreFormOutput) {
    if (!this.selectedPadre()) return;
    const actual = this.selectedPadre()!;
    // El backend necesita "activo" e "hijoIds": sin ellos rechaza el cambio o borra los hijos.
    this.padreService.update(actual.id!, {
      usuario: { id: actual.usuario.id },
      telefono: data.telefono,
      activo: actual.activo ?? true,
      hijoIds: actual.hijoIds ?? []
    } as Padre).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Padre actualizado' });
        this.displayEdit.set(false);
        this.loadPadres();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar' });
      }
    });
  }

  onToggleActivoPadre(padre: Padre) {
    this.pendingPadre.set(padre);
    this.pendingAction.set(padre.activo !== false ? 'desactivar' : 'reactivar');
    this.displayConfirm.set(true);
  }

  executeAction() {
    if (!this.pendingPadre()?.id) return;
    const op = this.pendingAction() === 'desactivar'
      ? this.padreService.delete(this.pendingPadre()!.id!)
      : this.padreService.reactivate(this.pendingPadre()!.id!);
    op.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: `Padre ${this.pendingAction() === 'desactivar' ? 'desactivado' : 'reactivado'}` });
        this.pendingPadre.set(null);
        this.loadPadres();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo completar la acción' });
      }
    });
  }

  onAddHijo() {
    if (!this.selectedPadre()?.id || !this.hijoIdInput()) return;
    this.padreService.addHijo(this.selectedPadre()!.id!, this.hijoIdInput()!).subscribe({
      next: (updated) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Estudiante asignado correctamente' });
        this.selectedPadre.set(updated);
        this.hijoIdInput.set(null);
        this.loadPadres();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo asignar el estudiante' });
      }
    });
  }

  onRemoveHijo(estudianteId: number) {
    if (!this.selectedPadre()?.id) return;
    this.padreService.removeHijo(this.selectedPadre()!.id!, estudianteId).subscribe({
      next: (updated) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Estudiante removido' });
        this.selectedPadre.set(updated);
        this.loadPadres();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo remover el estudiante' });
      }
    });
  }

  get confirmSev(): ButtonSeverity { return this.pendingAction() === 'desactivar' ? 'danger' : 'success'; }

  getIniciales(padre: Padre): string {
    const n = padre.usuario?.nombre?.[0] ?? '';
    const a = padre.usuario?.apellido?.[0] ?? '';
    return `${n}${a}`.toUpperCase() || '?';
  }
}
