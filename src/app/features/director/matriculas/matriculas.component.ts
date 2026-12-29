import { Component, OnInit, inject, signal , ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { MatriculaService, MatriculaDTO, RematriculaRequest } from '../../../core/services/matricula.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { MatriculaFormComponent } from '../../../shared/components/matricula-form/matricula-form.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-matriculas',
  standalone: true,
  imports: [
    TableSkeletonComponent, CommonModule, TableModule, ButtonModule, TagModule,
    SkeletonModule, ToastModule, TooltipModule,
    FormsModule, SelectModule, InputNumberModule, InputTextModule,
    ModalComponent, ConfirmModalComponent, MatriculaFormComponent,
  ],
  providers: [MessageService],
  templateUrl: './matriculas.component.html',
  styleUrl: './matriculas.component.scss'
})
export class MatriculasComponent implements OnInit {
  private matriculaService = inject(MatriculaService);
  private messageService = inject(MessageService);

  loading = signal(true);
  matriculas = signal<MatriculaDTO[]>([]);
  showForm = signal(false);
  showConfirm = signal(false);
  showConfirmPago = signal(false);
  showDetalle = signal(false);
  pendingMatricula = signal<MatriculaDTO | null>(null);
  pendingPago = signal<MatriculaDTO | null>(null);
  detalle = signal<MatriculaDTO | null>(null);

  // Rematrícula: mismo alumno, nuevo año y grado
  showRematricula = signal(false);
  rematriculaDe = signal<MatriculaDTO | null>(null);
  guardandoRematricula = signal(false);
  rematricula: RematriculaRequest = this.rematriculaVacia();

  niveles = [
    { label: 'Inicial',    value: 'INICIAL'    },
    { label: 'Primaria',   value: 'PRIMARIA'   },
    { label: 'Secundaria', value: 'SECUNDARIA' },
  ];
  private gradosPorNivel: Record<string, { label: string; value: number }[]> = {
    INICIAL:    [3, 4, 5].map(n => ({ label: `${n} años`, value: n })),
    PRIMARIA:   [1, 2, 3, 4, 5, 6].map(n => ({ label: `${n}° grado`, value: n })),
    SECUNDARIA: [1, 2, 3, 4, 5].map(n => ({ label: `${n}° año`, value: n })),
  };

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.matriculaService.getAll().subscribe({
      next: (data) => { this.matriculas.set(data); this.loading.set(false); },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar las matrículas' });
        this.loading.set(false);
      }
    });
  }

  onSaved(result: MatriculaDTO[]) {
    this.showForm.set(false);
    this.messageService.add({
      severity: 'success',
      summary: 'Matrícula registrada',
      detail: `${result.length} alumno${result.length !== 1 ? 's' : ''} matriculado${result.length !== 1 ? 's' : ''} correctamente`
    });
    this.load();
  }

  verDetalle(m: MatriculaDTO) {
    this.detalle.set(m);
    this.showDetalle.set(true);
  }

  onPagarMatricula(m: MatriculaDTO) {
    this.pendingPago.set(m);
    this.showConfirmPago.set(true);
  }

  executePago() {
    if (!this.pendingPago()) return;
    this.matriculaService.pagar(this.pendingPago()!.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Matrícula pagada',
          detail: `Se generaron las mensualidades de ${this.pendingPago()?.estudianteNombre}`
        });
        this.pendingPago.set(null);
        this.load();
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar el pago' })
    });
  }

  onDelete(m: MatriculaDTO) {
    this.pendingMatricula.set(m);
    this.showConfirm.set(true);
  }

  executeDelete() {
    if (!this.pendingMatricula()) return;
    this.matriculaService.delete(this.pendingMatricula()!.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Matrícula eliminada' });
        this.pendingMatricula.set(null);
        this.load();
      },
      error: () => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar' })
    });
  }

  /** Siguiente grado: Inicial 5 años → 1° Primaria, 6° Primaria → 1° Secundaria. */
  static siguienteGrado(nivel: string, grado: number): { nivel: string; grado: number } | null {
    if (nivel === 'INICIAL')    return grado >= 5 ? { nivel: 'PRIMARIA', grado: 1 }   : { nivel, grado: grado + 1 };
    if (nivel === 'PRIMARIA')   return grado >= 6 ? { nivel: 'SECUNDARIA', grado: 1 } : { nivel, grado: grado + 1 };
    if (nivel === 'SECUNDARIA') return grado >= 5 ? null : { nivel, grado: grado + 1 };
    return null;
  }

  puedeRematricular(m: MatriculaDTO): boolean {
    return m.estado === 'ACTIVA' && MatriculasComponent.siguienteGrado(m.nivel, m.grado) !== null;
  }

  gradosDe(nivel: string) {
    return this.gradosPorNivel[nivel] ?? [];
  }

  onRematricular(m: MatriculaDTO) {
    const sig = MatriculasComponent.siguienteGrado(m.nivel, m.grado);
    this.rematricula = {
      estudianteId: m.estudianteId,
      anio: (m.anio ?? new Date().getFullYear()) + 1,
      nivel: sig?.nivel ?? m.nivel,
      grado: sig?.grado ?? m.grado,
      seccion: '',
      montoMatricula: m.montoMatricula,
      montoMensualidad: m.montoMensualidad,
      diaPago: 15,
    };
    this.rematriculaDe.set(m);
    this.showRematricula.set(true);
  }

  onNivelRematriculaChange() {
    const grados = this.gradosDe(this.rematricula.nivel);
    if (!grados.some(g => g.value === this.rematricula.grado)) {
      this.rematricula.grado = grados[0]?.value ?? 1;
    }
  }

  executeRematricula() {
    const r = this.rematricula;
    if (!r.anio || !r.nivel || !r.grado || r.montoMatricula == null || r.montoMensualidad == null) {
      this.messageService.add({ severity: 'warn', summary: 'Faltan datos', detail: 'Completa año, nivel, grado y montos' });
      return;
    }
    this.guardandoRematricula.set(true);
    this.matriculaService.rematricular({ ...r, seccion: r.seccion?.trim() || undefined }).subscribe({
      next: (nueva) => {
        this.guardandoRematricula.set(false);
        this.showRematricula.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Rematrícula registrada',
          detail: `${nueva.estudianteNombre} pasa a ${nueva.grado}° ${this.nivelLabel(nueva.nivel)} en ${nueva.anio}`
        });
        this.load();
      },
      error: (err) => {
        this.guardandoRematricula.set(false);
        this.messageService.add({
          severity: 'error', summary: 'Error',
          detail: err?.error?.message || 'No se pudo registrar la rematrícula'
        });
      }
    });
  }

  private rematriculaVacia(): RematriculaRequest {
    return { estudianteId: 0, anio: new Date().getFullYear(), nivel: 'PRIMARIA', grado: 1,
             montoMatricula: 0, montoMensualidad: 0, diaPago: 15 };
  }

  estadoLabel(estado: string): string {
    return ({ ACTIVA: 'Activa', INACTIVA: 'Inactiva', FINALIZADA: 'Finalizada' } as any)[estado] ?? estado;
  }

  nivelLabel(nivel: string): string {
    return ({ INICIAL: 'Inicial', PRIMARIA: 'Primaria', SECUNDARIA: 'Secundaria' } as any)[nivel] ?? nivel;
  }

  initials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
  }

  estadoSeverity(estado: string): any {
    return ({ ACTIVA: 'success', INACTIVA: 'warn', FINALIZADA: 'secondary' } as any)[estado] ?? 'info';
  }
}
