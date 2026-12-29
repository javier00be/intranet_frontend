import { Component, EventEmitter, Output, inject , ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { Pago } from '../../../core/services/pago.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-pago-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, DatePickerModule],
  template: `
    <form [formGroup]="pagoForm" (ngSubmit)="onSubmit()" class="app-form" novalidate>
      <div class="form-section">
        <div class="field">
          <label>Estudiante <span class="req">*</span></label>
          <p-select [options]="estudiantes" formControlName="estudianteId" placeholder="Seleccionar estudiante" appendTo="body" styleClass="w-full" />
        </div>

        <div class="field">
          <label>Concepto <span class="req">*</span></label>
          <p-select [options]="conceptos" formControlName="concepto" placeholder="Seleccionar concepto" appendTo="body" styleClass="w-full" />
        </div>

        <div class="field-row">
          <div class="field">
            <label for="pg-monto">Monto (S/) <span class="req">*</span></label>
            <input pInputText id="pg-monto" type="number" formControlName="monto" placeholder="0.00" />
          </div>
          <div class="field">
            <label>Fecha de pago <span class="req">*</span></label>
            <p-datepicker formControlName="fechaPago" dateFormat="dd/mm/yy" appendTo="body" styleClass="w-full" />
          </div>
        </div>

        <div class="field">
          <label>Método de pago <span class="req">*</span></label>
          <p-select [options]="metodos" formControlName="metodoPago" placeholder="Seleccionar método" appendTo="body" styleClass="w-full" />
        </div>
      </div>

      <div class="form-footer">
        <p-button label="Cancelar" severity="secondary" [text]="true" (click)="onCancel()" />
        <p-button label="Registrar pago" type="submit" />
      </div>
    </form>
  `
})
export class PagoFormComponent {
  private fb = inject(FormBuilder);

  @Output() save = new EventEmitter<Pago>();
  @Output() cancel = new EventEmitter<void>();

  pagoForm: FormGroup = this.fb.group({
    estudianteId: [null, [Validators.required]],
    concepto: ['', [Validators.required]],
    monto: [null, [Validators.required, Validators.min(0)]],
    fechaPago: [new Date(), [Validators.required]],
    metodoPago: ['Transferencia', [Validators.required]],
    estado: ['PENDIENTE']
  });

  estudiantes = [
    { label: 'Estudiante #1', value: 1 },
    { label: 'Estudiante #2', value: 2 },
    { label: 'Estudiante #3', value: 3 }
  ];

  conceptos = [
    { label: 'Matrícula', value: 'Matrícula' },
    { label: 'Pensión Mensual', value: 'Pensión Mensual' },
    { label: 'Derecho de Examen', value: 'Derecho de Examen' },
    { label: 'Material Didáctico', value: 'Material Didáctico' }
  ];

  metodos = [
    { label: 'Efectivo', value: 'Efectivo' },
    { label: 'Transferencia', value: 'Transferencia' },
    { label: 'Tarjeta Crédito/Débito', value: 'Tarjeta' }
  ];

  onSubmit() {
    if (this.pagoForm.invalid) {
      this.pagoForm.markAllAsTouched();
      return;
    }
    {
      const value = this.pagoForm.value;
      const pago: Pago = {
        estudianteId: value.estudianteId,
        concepto: value.concepto,
        monto: value.monto,
        fechaPago: value.fechaPago instanceof Date ? value.fechaPago.toISOString() : value.fechaPago,
        metodoPago: value.metodoPago,
        estado: value.estado
      };
      this.save.emit(pago);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
