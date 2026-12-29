import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Filas grises animadas que ocupan el lugar de una tabla mientras cargan los datos. */
@Component({
  selector: 'app-table-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ts" role="status" aria-label="Cargando">
      <div class="ts-head">
        @for (c of columnas; track $index) { <span class="sk" [style.width.%]="c"></span> }
      </div>
      @for (f of filasArr; track $index) {
        <div class="ts-row">
          @if (avatar) { <span class="sk sk-av"></span> }
          @for (c of columnas; track $index; let i = $index) {
            <span class="sk" [style.width.%]="c * (i === 0 ? 0.9 : 0.7)"></span>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .ts { display: flex; flex-direction: column; }
    .ts-head, .ts-row { display: flex; align-items: center; gap: 24px; padding: 0 16px; }
    .ts-head { height: 44px; background: var(--bg-2); border-bottom: 1px solid var(--line); }
    .ts-head .sk { height: 10px; }
    .ts-row { height: 60px; border-bottom: 1px solid var(--line); }
    .ts-row:last-child { border-bottom: 0; }
    .sk {
      display: block; height: 12px; border-radius: 4px; flex-shrink: 0;
      background: linear-gradient(90deg, var(--bg-3) 25%, var(--bg-2) 50%, var(--bg-3) 75%);
      background-size: 200% 100%; animation: ts-shimmer 1.3s ease-in-out infinite;
    }
    .sk-av { width: 36px !important; height: 36px; border-radius: 999px; }
    @keyframes ts-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { .sk { animation: none; } }
  `]
})
export class TableSkeletonComponent {
  /** Cuántas filas mostrar. */
  @Input() filas = 5;
  /** Ancho aproximado de cada columna, en porcentaje. */
  @Input() columnas: number[] = [30, 18, 18, 12];
  /** Muestra un círculo al inicio de cada fila (para tablas con foto o iniciales). */
  @Input() avatar = true;

  get filasArr(): number[] { return Array.from({ length: this.filas }, (_, i) => i); }
}
