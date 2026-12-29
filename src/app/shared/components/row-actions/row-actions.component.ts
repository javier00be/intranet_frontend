import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';

/** Una acción del menú "⋯" de una fila. */
export interface AccionFila {
  label: string;
  icon: string;          // clase pi-* (se dibuja con el set de líneas finas)
  run: () => void;
  peligro?: boolean;     // se muestra en rojo y separada al final
  oculto?: boolean;      // no se muestra en esta fila
}

/**
 * Menú de acciones por fila: un solo botón discreto "⋯" que abre la lista
 * de acciones con su nombre. Reemplaza las filas de íconos sueltos.
 */
@Component({
  selector: 'app-row-actions',
  standalone: true,
  imports: [MenuModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="row-actions-trigger" [attr.aria-label]="'Acciones de ' + nombre()"
      aria-haspopup="menu" (click)="menu.toggle($event)">
      <i class="pi pi-ellipsis-h"></i>
    </button>
    <p-menu #menu [model]="items()" [popup]="true" appendTo="body" styleClass="row-actions-menu" />
  `,
  styles: [`
    :host { display: inline-flex; }
    .row-actions-trigger {
      width: 32px; height: 32px; padding: 0;
      display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid transparent; border-radius: 6px;
      background: transparent; color: var(--ink-3, #64748b);
      font-size: 16px; cursor: pointer;
      transition: background .15s, color .15s, border-color .15s;
    }
    .row-actions-trigger:hover { background: var(--bg-2, #f1f5f9); color: var(--ink, #0f172a); border-color: var(--line, #e2e8f0); }
    .row-actions-trigger:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
  `]
})
export class RowActionsComponent {
  readonly acciones = input.required<AccionFila[]>();
  /** Nombre del registro, para lectores de pantalla. */
  readonly nombre = input<string>('');

  protected readonly items = computed<MenuItem[]>(() => {
    const visibles = this.acciones().filter(a => !a.oculto);
    const normales = visibles.filter(a => !a.peligro);
    const peligro = visibles.filter(a => a.peligro);
    const aItem = (a: AccionFila): MenuItem => ({
      label: a.label,
      icon: a.icon,
      styleClass: a.peligro ? 'row-action-danger' : undefined,
      command: () => a.run()
    });
    const items = normales.map(aItem);
    if (normales.length && peligro.length) items.push({ separator: true });
    return [...items, ...peligro.map(aItem)];
  });
}
