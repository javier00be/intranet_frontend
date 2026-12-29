import { Component, EventEmitter, Input, OnInit, Output, inject, signal , ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { PasswordModule } from 'primeng/password';
import { Padre, PadreFormOutput } from '../../../core/services/padre.service';
import { DniService } from '../../../core/services/dni.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-padre-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, InputMaskModule, PasswordModule],
  template: `
    <form [formGroup]="padreForm" (ngSubmit)="onSubmit()" class="app-form" novalidate>
      <div class="form-section">

        @if (!editMode) {
          <div class="field">
            <label for="pf-dni">
              <span class="label-main">DNI
                @if (dniLoading()) {
                  <i class="pi pi-spin pi-spinner" style="color:var(--accent);font-size:0.75rem"></i>
                }
              </span>
              <span class="hint">completa los nombres solo</span>
            </label>
            <p-inputmask inputId="pf-dni" mask="99999999" formControlName="dni"
              placeholder="45678901" (onComplete)="buscarDni()" />
          </div>

          <div class="field-row">
            <div class="field">
              <label for="pf-nombre">Nombres <span class="req">*</span></label>
              <input pInputText id="pf-nombre" formControlName="nombre" />
            </div>
            <div class="field">
              <label for="pf-apellido">Apellidos <span class="req">*</span></label>
              <input pInputText id="pf-apellido" formControlName="apellido" />
            </div>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="pf-email">Correo electrónico <span class="req">*</span></label>
              <input pInputText id="pf-email" type="email" formControlName="email" placeholder="ejemplo@correo.com" />
            </div>
            <div class="field">
              <label for="pf-pass">Contraseña temporal <span class="req">*</span></label>
              <p-password inputId="pf-pass" formControlName="password" [feedback]="false" [toggleMask]="true"
                styleClass="w-full" inputStyleClass="w-full" />
            </div>
          </div>
        } @else {
          <div class="form-info">
            <span class="avatar">{{ iniciales() }}</span>
            <div>
              <strong>{{ padre?.usuario?.nombre }} {{ padre?.usuario?.apellido }}</strong>
              <span>{{ padre?.usuario?.email }}</span>
            </div>
          </div>
        }

        <div class="field">
          <label for="pf-tel">Teléfono <span class="req">*</span></label>
          <p-inputmask inputId="pf-tel" mask="999-999-999" formControlName="telefono" placeholder="999-999-999" />
        </div>

        @if (intentoEnviar() && padreForm.invalid) {
          <p class="form-alert"><i class="pi pi-exclamation-circle"></i> Completa los campos marcados.</p>
        }
      </div>

      <div class="form-footer">
        <p-button label="Cancelar" severity="secondary" [text]="true" (click)="onCancel()" />
        <p-button [label]="editMode ? 'Guardar cambios' : 'Registrar padre'" type="submit" />
      </div>
    </form>
  `
})
export class PadreFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dniService = inject(DniService);

  @Input() padre: Padre | null = null;
  @Output() save = new EventEmitter<PadreFormOutput>();
  @Output() cancel = new EventEmitter<void>();

  editMode = false;
  dniLoading = signal(false);
  intentoEnviar = signal(false);
  padreForm!: FormGroup;

  ngOnInit() {
    this.editMode = !!this.padre;

    if (this.editMode) {
      this.padreForm = this.fb.group({
        telefono: [this.padre!.telefono ?? '', [Validators.required]]
      });
    } else {
      this.padreForm = this.fb.group({
        dni:      [''],
        nombre:   ['', [Validators.required]],
        apellido: ['', [Validators.required]],
        email:    ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        telefono: ['', [Validators.required]]
      });
    }
  }

  buscarDni(): void {
    const dni = this.padreForm.get('dni')?.value?.replace(/_/g, '');
    if (dni?.length !== 8) return;
    this.dniLoading.set(true);
    this.dniService.buscar(dni).subscribe({
      next: (data) => {
        this.padreForm.patchValue({
          nombre:   this.dniService.toTitleCase(data.nombres),
          apellido: this.dniService.toTitleCase(data.apellidoPaterno)
                  + ' ' + this.dniService.toTitleCase(data.apellidoMaterno)
        });
        this.dniLoading.set(false);
      },
      error: () => this.dniLoading.set(false)
    });
  }

  iniciales(): string {
    const n = this.padre?.usuario?.nombre?.[0] ?? '';
    const a = this.padre?.usuario?.apellido?.[0] ?? '';
    return (n + a).toUpperCase() || 'PF';
  }

  onSubmit() {
    this.intentoEnviar.set(true);
    if (this.padreForm.invalid) {
      this.padreForm.markAllAsTouched();
      return;
    }
    const { dni, ...rest } = this.padreForm.value;
    this.save.emit(rest as PadreFormOutput);
  }

  onCancel() {
    this.cancel.emit();
  }
}
