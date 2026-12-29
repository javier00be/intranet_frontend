import { ChangeDetectionStrategy, Component, computed, inject, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ReportesService } from '../../../core/services/reportes.service';
import { NIVELES } from '../../utils/filtros';
import { GRADOS_POR_NIVEL, etiquetaGrado, periodosDelAnio } from './periodos';

/** Ventana para descargar las notas de una sección listas para el SIAGIE. */
@Component({
  selector: 'app-exportar-siagie',
  standalone: true,
  imports: [FormsModule, DialogModule, SelectModule, ButtonModule, InputTextModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-dialog header="Exportar notas para el SIAGIE" [(visible)]="visible" [modal]="true" appendTo="body"
      [style]="{ width: '520px' }" [draggable]="false">
      <form class="app-form" (ngSubmit)="descargar()">
        <p class="form-info">
          Descarga un archivo de Excel (CSV) con una fila por alumno, ordenados por apellidos, y el promedio de
          cada curso en el periodo, en número (0 a 20) y en letra (AD, A, B, C). Copia las notas en la plantilla
          que descargas del SIAGIE para esa sección.
        </p>
        <div class="field-row">
          <div class="field">
            <label for="siagie-nivel">Nivel <span class="req">*</span></label>
            <p-select inputId="siagie-nivel" name="nivel" [options]="niveles" optionLabel="label" optionValue="value"
              [ngModel]="nivel()" (ngModelChange)="cambiarNivel($event)" placeholder="Elige el nivel" appendTo="body" />
          </div>
          <div class="field">
            <label for="siagie-grado">Grado <span class="req">*</span></label>
            <p-select inputId="siagie-grado" name="grado" [options]="grados()" optionLabel="label" optionValue="value"
              [ngModel]="grado()" (ngModelChange)="grado.set($event)" placeholder="Elige el grado" appendTo="body"
              [disabled]="!nivel()" />
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="siagie-seccion">Sección</label>
            <input pInputText id="siagie-seccion" name="seccion" maxlength="3" placeholder="Todas"
              [ngModel]="seccion()" (ngModelChange)="seccion.set($event)" />
          </div>
          <div class="field">
            <label for="siagie-periodo">Periodo</label>
            <p-select inputId="siagie-periodo" name="periodo" [options]="periodos" optionLabel="label" optionValue="value"
              [ngModel]="periodo()" (ngModelChange)="periodo.set($event)" appendTo="body" />
          </div>
        </div>
        <div class="form-footer">
          <p-button type="button" label="Cancelar" severity="secondary" [text]="true" (click)="visible.set(false)" />
          <p-button type="submit" label="Descargar" icon="pi pi-download" [loading]="descargando()" [disabled]="!nivel() || !grado()" />
        </div>
      </form>
    </p-dialog>
  `
})
export class ExportarSiagieComponent {
  private reportes = inject(ReportesService);
  private messages = inject(MessageService);

  readonly visible = model(false);
  readonly niveles = NIVELES;
  readonly periodos = periodosDelAnio(new Date().getFullYear());

  readonly nivel = signal<string | null>(null);
  readonly grado = signal<number | null>(null);
  readonly seccion = signal('');
  readonly periodo = signal('anio');
  readonly descargando = signal(false);

  readonly grados = computed(() => {
    const n = this.nivel();
    return n ? GRADOS_POR_NIVEL[n].map(g => ({ label: etiquetaGrado(n, g), value: g })) : [];
  });

  cambiarNivel(n: string | null) {
    this.nivel.set(n);
    this.grado.set(null);
  }

  descargar() {
    const nivel = this.nivel(), grado = this.grado();
    if (!nivel || !grado) return;
    const p = this.periodos.find(x => x.value === this.periodo())!;
    this.descargando.set(true);
    this.reportes.exportarNotasSiagie({
      nivel, grado, seccion: this.seccion().trim() || null,
      desde: p.desde, hasta: p.hasta, periodo: p.value === 'anio' ? null : p.label
    }).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const sec = this.seccion().trim() ? `-${this.seccion().trim().toLowerCase()}` : '';
        a.download = `notas-siagie-${nivel.toLowerCase()}-${grado}${sec}.csv`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 100);
        this.descargando.set(false);
        this.visible.set(false);
      },
      error: () => {
        this.descargando.set(false);
        this.messages.add({ severity: 'error', summary: 'No se pudo exportar', detail: 'Inténtalo de nuevo en un momento.' });
      }
    });
  }
}
