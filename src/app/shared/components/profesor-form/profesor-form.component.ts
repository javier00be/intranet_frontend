import { Component, EventEmitter, Input, OnInit, Output, inject, signal , ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { PasswordModule } from 'primeng/password';
import { Profesor, ProfesorFormOutput } from '../../../core/services/profesor.service';
import { DniService } from '../../../core/services/dni.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-profesor-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, InputMaskModule, PasswordModule],
  template: `
    <form [formGroup]="profeForm" (ngSubmit)="onSubmit()" class="app-form" novalidate>
      <div class="form-section">

        @if (!editMode) {
          <div class="field">
            <label for="prf-dni">
              <span class="label-main">DNI
                @if (dniLoading()) {
                  <i class="pi pi-spin pi-spinner" style="color:var(--accent);font-size:0.75rem"></i>
                }
              </span>
              <span class="hint">completa los nombres solo</span>
            </label>
            <p-inputmask inputId="prf-dni" mask="99999999" formControlName="dni"
              placeholder="45678901" (onComplete)="buscarDni()" />
          </div>

          <div class="field-row">
            <div class="field">
              <label for="prf-nombre">Nombres <span class="req">*</span></label>
              <input pInputText id="prf-nombre" formControlName="nombre" />
            </div>
            <div class="field">
              <label for="prf-apellido">Apellidos <span class="req">*</span></label>
              <input pInputText id="prf-apellido" formControlName="apellido" />
            </div>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="prf-email">Correo electrónico <span class="req">*</span></label>
              <input pInputText id="prf-email" type="email" formControlName="email" placeholder="ejemplo@colegio.edu" />
            </div>
            <div class="field">
              <label for="prf-pass">Contraseña temporal <span class="req">*</span></label>
              <p-password inputId="prf-pass" formControlName="password" [feedback]="false" [toggleMask]="true"
                styleClass="w-full" inputStyleClass="w-full" />
            </div>
          </div>
        } @else {
          <div class="form-info">
            <span class="avatar">{{ iniciales() }}</span>
            <div>
              <strong>{{ profesor?.usuario?.nombre }} {{ profesor?.usuario?.apellido }}</strong>
              <span>{{ profesor?.usuario?.email }}</span>
            </div>
          </div>
        }

        <div class="field">
          <label for="prf-tel">Teléfono <span class="req">*</span></label>
          <p-inputmask inputId="prf-tel" mask="999-999-999" formControlName="telefono" placeholder="999-999-999" />
        </div>

        @if (intentoEnviar() && profeForm.invalid) {
          <p class="form-alert"><i class="pi pi-exclamation-circle"></i> Completa los campos marcados.</p>
        }
      </div>

      <div class="form-footer">
        <p-button label="Cancelar" severity="secondary" [text]="true" (click)="onCancel()" />
        <p-button [label]="editMode ? 'Guardar cambios' : 'Registrar profesor'" type="submit" />
      </div>
    </form>
  `
})
export class ProfesorFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dniService = inject(DniService);

  @Input() profesor: Profesor | null = null;
  @Output() save = new EventEmitter<ProfesorFormOutput>();
  @Output() cancel = new EventEmitter<void>();

  editMode = false;
  dniLoading = signal(false);
  intentoEnviar = signal(false);
  profeForm!: FormGroup;

  ngOnInit() {
    this.editMode = !!this.profesor;

    if (this.editMode) {
      this.profeForm = this.fb.group({
        telefono: [this.profesor!.telefono ?? '', [Validators.required]]
      });
    } else {
      this.profeForm = this.fb.group({
        dni:          [''],
        nombre:       ['', [Validators.required]],
        apellido:     ['', [Validators.required]],
        email:        ['', [Validators.required, Validators.email]],
        password:     ['', [Validators.required, Validators.minLength(6)]],
        telefono:     ['', [Validators.required]]
      });
    }
  }

  buscarDni(): void {
    const dni = this.profeForm.get('dni')?.value?.replace(/_/g, '');
    if (dni?.length !== 8) return;
    this.dniLoading.set(true);
    this.dniService.buscar(dni).subscribe({
      next: (data) => {
        this.profeForm.patchValue({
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
    const n = this.profesor?.usuario?.nombre?.[0] ?? '';
    const a = this.profesor?.usuario?.apellido?.[0] ?? '';
    return (n + a).toUpperCase() || 'PR';
  }

  onSubmit() {
    this.intentoEnviar.set(true);
    if (this.profeForm.invalid) {
      this.profeForm.markAllAsTouched();
      return;
    }
    const { dni, ...rest } = this.profeForm.value;
    this.save.emit(rest as ProfesorFormOutput);
  }

  onCancel() {
    this.cancel.emit();
  }
}
