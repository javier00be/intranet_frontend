import { Component, OnInit, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableSkeletonComponent } from '../../../shared/components/table-skeleton/table-skeleton.component';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { SkeletonModule } from 'primeng/skeleton';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { SelectModule } from 'primeng/select';
import { NIVELES, OpcionFiltro, claveGrado, coincideTexto, opcionesGrado } from '../../../shared/utils/filtros';
import { EstudianteService, EstudianteDTO } from '../../../core/services/estudiante.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-director-estudiantes',
  standalone: true,
  imports: [
    TableSkeletonComponent, CommonModule, FormsModule, TableModule, ButtonModule,
    TagModule, AvatarModule, SkeletonModule, ToastModule, InputTextModule, SelectModule
  ],
  providers: [MessageService],
  templateUrl: './estudiantes.component.html',
  styleUrl: './estudiantes.component.scss'
})
export class DirectorEstudiantesComponent implements OnInit {
  private estudianteService = inject(EstudianteService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  loading = signal(true);
  estudiantes = signal<EstudianteDTO[]>([]);
  searchTerm = signal('');
  filtroNivel = signal<string | null>(null);
  filtroGrado = signal<string | null>(null);
  filtroSeccion = signal<string | null>(null);

  readonly niveles = NIVELES;
  /** Grados que existen en los datos (del nivel elegido, si hay uno). */
  readonly grados = computed<OpcionFiltro[]>(() => opcionesGrado(this.estudiantes(), this.filtroNivel()));
  /** Secciones que existen dentro del nivel y grado elegidos. */
  readonly secciones = computed<OpcionFiltro[]>(() => {
    const set = new Set<string>();
    for (const e of this.estudiantes()) {
      if (this.filtroNivel() && e.nivel !== this.filtroNivel()) continue;
      if (this.filtroGrado() && claveGrado(e.nivel, e.grado) !== this.filtroGrado()) continue;
      if (e.seccion) set.add(e.seccion);
    }
    return [...set].sort().map(x => ({ label: `Sección ${x}`, value: x }));
  });

  readonly hayFiltros = computed(() =>
    !!(this.searchTerm().trim() || this.filtroNivel() || this.filtroGrado() || this.filtroSeccion()));

  /** Todos los filtros se combinan: texto + nivel + grado + sección. */
  filteredEstudiantes = computed(() => {
    const nivel = this.filtroNivel(), grado = this.filtroGrado(), seccion = this.filtroSeccion();
    const texto = this.searchTerm();
    return this.estudiantes().filter(e =>
      (!nivel || e.nivel === nivel) &&
      (!grado || claveGrado(e.nivel, e.grado) === grado) &&
      (!seccion || e.seccion === seccion) &&
      coincideTexto(texto, [e.usuario?.nombre, e.usuario?.apellido, e.dni, e.usuario?.email])
    );
  });

  cambiarNivel(nivel: string | null) {
    this.filtroNivel.set(nivel);
    // Si el grado o la sección elegidos ya no existen en el nuevo nivel, se limpian.
    if (this.filtroGrado() && !this.grados().some(g => g.value === this.filtroGrado())) this.filtroGrado.set(null);
    if (this.filtroSeccion() && !this.secciones().some(x => x.value === this.filtroSeccion())) this.filtroSeccion.set(null);
  }

  cambiarGrado(grado: string | null) {
    this.filtroGrado.set(grado);
    if (grado && !this.filtroNivel()) this.filtroNivel.set(grado.split('-')[0]);
    if (this.filtroSeccion() && !this.secciones().some(x => x.value === this.filtroSeccion())) this.filtroSeccion.set(null);
  }

  limpiarFiltros() {
    this.searchTerm.set('');
    this.filtroNivel.set(null);
    this.filtroGrado.set(null);
    this.filtroSeccion.set(null);
  }

  ngOnInit() {
    this.estudianteService.getAll().subscribe({
      next: data => { this.estudiantes.set(data); this.loading.set(false); },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los estudiantes' });
        this.loading.set(false);
      }
    });
  }

  verHistorial(id: number) {
    this.router.navigate(['/director/estudiantes', id]);
  }

  initials(e: EstudianteDTO): string {
    return `${e.usuario?.nombre?.[0] ?? ''}${e.usuario?.apellido?.[0] ?? ''}`.toUpperCase() || '?';
  }

  nivelSeverity(nivel: string): 'warn' | 'info' | 'success' | 'secondary' {
    return ({ INICIAL: 'warn', PRIMARIA: 'info', SECUNDARIA: 'success' } as any)[nivel] ?? 'secondary';
  }

  nivelLabel(nivel: string): string {
    return ({ INICIAL: 'Inicial', PRIMARIA: 'Primaria', SECUNDARIA: 'Secundaria' } as any)[nivel] ?? nivel;
  }
}
