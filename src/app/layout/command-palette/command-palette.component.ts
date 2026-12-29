import {
  ChangeDetectionStrategy, Component, ElementRef, HostListener, Input, computed, effect, inject, signal, viewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EstudianteService } from '../../core/services/estudiante.service';
import { ProfesorService } from '../../core/services/profesor.service';
import { PadreService } from '../../core/services/padre.service';
import { CursoService } from '../../core/services/curso.service';

/** Una página del menú que el buscador puede abrir. */
export interface PaginaBuscable {
  label: string;
  icon: string;
  routerLink: string;
  grupo?: string;
}

export interface ResultadoBusqueda {
  tipo: 'pagina' | 'estudiante' | 'profesor' | 'padre' | 'curso';
  titulo: string;
  detalle?: string;
  icon: string;
  link: string;
  query?: Record<string, string>;
}

const GRUPOS: { tipo: ResultadoBusqueda['tipo']; label: string; max: number }[] = [
  { tipo: 'pagina',     label: 'Páginas',     max: 8 },
  { tipo: 'estudiante', label: 'Estudiantes', max: 5 },
  { tipo: 'profesor',   label: 'Profesores',  max: 5 },
  { tipo: 'padre',      label: 'Padres',      max: 5 },
  { tipo: 'curso',      label: 'Cursos',      max: 5 }
];

const NIVEL: Record<string, string> = { INICIAL: 'Inicial', PRIMARIA: 'Primaria', SECUNDARIA: 'Secundaria' };

/** Quita tildes y pasa a minúsculas para comparar ("María" encuentra "maria"). */
export function normalizar(texto: string | undefined | null): string {
  return (texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** Busca en la lista: todas las palabras escritas deben aparecer en el título o el detalle. */
export function filtrarResultados(items: ResultadoBusqueda[], consulta: string): ResultadoBusqueda[] {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (!palabras.length) return items;
  return items.filter(it => {
    const texto = normalizar(it.titulo + ' ' + (it.detalle ?? ''));
    return palabras.every(p => texto.includes(p));
  });
}

@Component({
  selector: 'app-command-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (abierto()) {
      <div class="cp-overlay" (click)="cerrar()">
        <div class="cp-panel" role="dialog" aria-modal="true" aria-label="Buscar en la intranet" (click)="$event.stopPropagation()">
          <div class="cp-search">
            <i class="pi pi-search"></i>
            <input #campo type="text" [value]="consulta()" (input)="onInput($event)" (keydown)="onKeydown($event)"
              placeholder="Busca páginas, alumnos, profesores, padres o cursos…"
              aria-label="Buscar" autocomplete="off" spellcheck="false" />
            <kbd class="cp-esc">Esc</kbd>
          </div>

          <div class="cp-results" role="listbox">
            @if (cargando() && !resultados().length) {
              @for (i of [1,2,3,4]; track i) {
                <div class="cp-skel"><span class="sk sk-ico"></span><span class="sk sk-line"></span></div>
              }
            } @else if (!resultados().length) {
              <p class="cp-empty">No encontré nada con “{{ consulta() }}”.</p>
            } @else {
              @for (g of grupos(); track g.label) {
                <div class="cp-group">{{ g.label }}</div>
                @for (r of g.items; track r.tipo + r.link + r.titulo) {
                  <button type="button" class="cp-item" role="option"
                    [class.active]="indiceDe(r) === activo()"
                    [attr.aria-selected]="indiceDe(r) === activo()"
                    (mouseenter)="activo.set(indiceDe(r))"
                    (click)="abrir(r)">
                    <i class="pi {{ r.icon }}"></i>
                    <span class="cp-title">{{ r.titulo }}</span>
                    @if (r.detalle) { <span class="cp-detail">{{ r.detalle }}</span> }
                    <i class="pi pi-arrow-right cp-go"></i>
                  </button>
                }
              }
            }
          </div>

          <div class="cp-foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> moverte</span>
            <span><kbd>Enter</kbd> abrir</span>
            <span><kbd>Esc</kbd> cerrar</span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .cp-overlay {
      position: fixed; inset: 0; z-index: 3000;
      background: rgba(0,0,0,.55);
      display: flex; justify-content: center; align-items: flex-start;
      padding: 12vh 16px 16px;
      animation: cp-fade .12s ease both;
    }
    @keyframes cp-fade { from { opacity: 0; } to { opacity: 1; } }
    .cp-panel {
      width: 100%; max-width: 620px; max-height: 70vh;
      display: flex; flex-direction: column;
      background: var(--card-bg); border: 1px solid var(--line);
      border-radius: 12px; overflow: hidden;
      box-shadow: 0 20px 50px -12px rgba(0,0,0,.35);
    }
    .cp-search { display: flex; align-items: center; gap: 10px; padding: 0 16px; border-bottom: 1px solid var(--line); }
    .cp-search > i { color: var(--ink-3); font-size: 15px; }
    .cp-search input {
      flex: 1; height: 52px; border: 0; outline: 0; background: transparent;
      font: inherit; font-size: 15px; color: var(--ink);
    }
    .cp-search input::placeholder { color: var(--ink-4); }
    kbd {
      font-family: var(--font-ui); font-size: 11px; font-weight: 500; line-height: 1;
      padding: 3px 6px; border-radius: 4px; border: 1px solid var(--line); background: var(--bg-2); color: var(--ink-3);
      white-space: nowrap;
    }
    .cp-results { overflow-y: auto; padding: 6px; flex: 1; }
    .cp-group { padding: 10px 10px 4px; font-size: 11.5px; font-weight: 600; color: var(--ink-3); letter-spacing: .02em; }
    .cp-item {
      width: 100%; display: flex; align-items: center; gap: 10px;
      padding: 9px 10px; border: 0; border-radius: 6px; background: transparent;
      color: var(--ink); font: inherit; font-size: 14px; text-align: left; cursor: pointer;
    }
    .cp-item > i:first-child { width: 16px; color: var(--ink-3); font-size: 14px; }
    .cp-item.active { background: var(--accent-soft); }
    .cp-item.active > i:first-child, .cp-item.active .cp-go { color: var(--accent); }
    .cp-title { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cp-detail { color: var(--ink-3); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; }
    .cp-go { margin-left: auto; font-size: 12px; color: transparent; }
    .cp-empty { padding: 28px 16px; text-align: center; color: var(--ink-3); font-size: 14px; margin: 0; }
    .cp-skel { display: flex; align-items: center; gap: 10px; padding: 10px; }
    .sk { display: block; border-radius: 4px; background: linear-gradient(90deg, var(--bg-3), var(--bg-2), var(--bg-3)); background-size: 200% 100%; animation: sk 1.2s ease-in-out infinite; }
    .sk-ico { width: 16px; height: 16px; }
    .sk-line { height: 12px; flex: 1; max-width: 60%; }
    @keyframes sk { from { background-position: 200% 0; } to { background-position: -200% 0; } }
    .cp-foot {
      display: flex; gap: 16px; padding: 10px 16px; border-top: 1px solid var(--line);
      font-size: 12px; color: var(--ink-3); background: var(--bg-2);
    }
    .cp-foot span { display: inline-flex; align-items: center; gap: 4px; }
    @media (max-width: 640px) {
      .cp-overlay { padding: 8px; }
      .cp-panel { max-height: calc(100dvh - 16px); }
      .cp-foot { display: none; }
      .cp-detail { display: none; }
    }
  `]
})
export class CommandPaletteComponent {
  private router = inject(Router);
  private estudianteService = inject(EstudianteService);
  private profesorService = inject(ProfesorService);
  private padreService = inject(PadreService);
  private cursoService = inject(CursoService);

  /** Páginas del menú del usuario. */
  @Input() set paginas(v: PaginaBuscable[]) { this._paginas.set(v ?? []); }
  /** Solo el director busca también alumnos, profesores, padres y cursos. */
  @Input() buscarRegistros = false;

  private _paginas = signal<PaginaBuscable[]>([]);
  private registros = signal<ResultadoBusqueda[]>([]);
  private registrosCargados = false;

  abierto = signal(false);
  cargando = signal(false);
  consulta = signal('');
  activo = signal(0);

  private campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  private todos = computed<ResultadoBusqueda[]>(() => [
    ...this._paginas().map(p => ({
      tipo: 'pagina' as const, titulo: p.label, detalle: p.grupo, icon: 'pi-' + p.icon.replace(/^pi-/, ''), link: p.routerLink
    })),
    ...this.registros()
  ]);

  resultados = computed<ResultadoBusqueda[]>(() => {
    const encontrados = filtrarResultados(this.todos(), this.consulta());
    const hayConsulta = !!normalizar(this.consulta());
    // Sin texto solo se muestran las páginas, para no llenar la lista.
    return GRUPOS.flatMap(g => encontrados.filter(r => r.tipo === g.tipo && (hayConsulta || g.tipo === 'pagina')).slice(0, g.max));
  });

  grupos = computed(() =>
    GRUPOS.map(g => ({ label: g.label, items: this.resultados().filter(r => r.tipo === g.tipo) })).filter(g => g.items.length)
  );

  constructor() {
    effect(() => {
      if (this.abierto()) setTimeout(() => this.campo()?.nativeElement.focus());
    });
  }

  @HostListener('document:keydown', ['$event'])
  onGlobalKey(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      this.abierto() ? this.cerrar() : this.abrirPaleta();
    } else if (e.key === 'Escape' && this.abierto()) {
      e.preventDefault();
      this.cerrar();
    }
  }

  abrirPaleta(): void {
    this.consulta.set('');
    this.activo.set(0);
    this.abierto.set(true);
    this.cargarRegistros();
  }

  cerrar(): void {
    this.abierto.set(false);
  }

  onInput(e: Event): void {
    this.consulta.set((e.target as HTMLInputElement).value);
    this.activo.set(0);
  }

  onKeydown(e: KeyboardEvent): void {
    const total = this.resultados().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (total) this.activo.set((this.activo() + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (total) this.activo.set((this.activo() - 1 + total) % total);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const r = this.resultados()[this.activo()];
      if (r) this.abrir(r);
    }
  }

  indiceDe(r: ResultadoBusqueda): number {
    return this.resultados().indexOf(r);
  }

  abrir(r: ResultadoBusqueda): void {
    this.cerrar();
    this.router.navigate([r.link], r.query ? { queryParams: r.query } : {});
  }

  private cargarRegistros(): void {
    if (!this.buscarRegistros || this.registrosCargados) return;
    this.registrosCargados = true;
    this.cargando.set(true);
    const seguro = <T>(o: import('rxjs').Observable<T[]>) => o.pipe(catchError(() => of([] as T[])));
    forkJoin({
      estudiantes: seguro(this.estudianteService.getAll()),
      profesores: seguro(this.profesorService.getAll()),
      padres: seguro(this.padreService.getAll()),
      cursos: seguro(this.cursoService.getAll())
    }).subscribe(({ estudiantes, profesores, padres, cursos }) => {
      const nombre = (u?: { nombre?: string; apellido?: string }) => `${u?.nombre ?? ''} ${u?.apellido ?? ''}`.trim();
      this.registros.set([
        ...estudiantes.map(e => ({
          tipo: 'estudiante' as const, titulo: nombre(e.usuario) || 'Alumno ' + e.id,
          detalle: [e.grado ? `${e.grado}° ${NIVEL[e.nivel ?? ''] ?? ''}`.trim() : '', e.dni ? 'DNI ' + e.dni : ''].filter(Boolean).join(' · '),
          icon: 'pi-id-card', link: `/director/estudiantes/${e.id}`
        })),
        ...profesores.map(p => ({
          tipo: 'profesor' as const, titulo: nombre(p.usuario), detalle: p.usuario?.email,
          icon: 'pi-users', link: '/director/profesores', query: { buscar: nombre(p.usuario) }
        })),
        ...padres.map(p => ({
          tipo: 'padre' as const, titulo: nombre(p.usuario), detalle: p.usuario?.email,
          icon: 'pi-heart', link: '/director/padres', query: { buscar: nombre(p.usuario) }
        })),
        ...cursos.map(c => ({
          tipo: 'curso' as const, titulo: c.nombre,
          detalle: [NIVEL[c.nivel] ?? c.nivel, c.profesorNombres?.join(', ')].filter(Boolean).join(' · '),
          icon: 'pi-book', link: '/director/cursos', query: { buscar: c.nombre }
        }))
      ]);
      this.cargando.set(false);
    });
  }
}
