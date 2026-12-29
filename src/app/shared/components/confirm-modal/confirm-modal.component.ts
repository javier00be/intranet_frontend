import { Component, EventEmitter, Input, Output , ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ButtonSeverity } from 'primeng/button';
import { ModalComponent } from '../modal/modal.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [FormsModule, ButtonModule, ModalComponent],
  template: `
    <app-modal [(visible)]="visible" [title]="title" width="420px" (visibleChange)="onVisibleChange($event)">
      @if (visible) {
        <form class="app-form" (ngSubmit)="onConfirm()">
          <div class="form-section">
            <div class="confirm-row">
              <span class="confirm-icon"><i class="pi pi-exclamation-triangle"></i></span>
              <p class="confirm-message">{{ message }}</p>
            </div>
          </div>
          <div class="form-footer">
            <p-button label="Cancelar" severity="secondary" [text]="true" (click)="onCancel()" />
            <p-button type="submit" [label]="confirmLabel" [severity]="confirmSeverity" />
          </div>
        </form>
      }
    </app-modal>
  `,
  styles: [`
    .confirm-row { display: flex; align-items: flex-start; gap: 12px; }
    .confirm-icon {
      width: 36px; height: 36px; border-radius: 999px; flex-shrink: 0;
      background: var(--err-bg); color: var(--err);
      display: grid; place-items: center; font-size: 15px;
    }
    .confirm-message { font-size: 14px; color: var(--ink-2); margin: 0; line-height: 1.55; padding-top: 7px; }
  `]
})
export class ConfirmModalComponent {
  @Input() visible = false;
  @Input() title = 'Confirmar acción';
  @Input() message = '¿Estás seguro de que querés continuar?';
  @Input() confirmLabel = 'Confirmar';
  @Input() confirmSeverity: ButtonSeverity = 'danger';
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm() {
    this.confirm.emit();
    this.close();
  }

  onCancel() {
    this.cancel.emit();
    this.close();
  }

  onVisibleChange(val: boolean) {
    if (!val) this.cancel.emit();
    this.visibleChange.emit(val);
  }

  private close() {
    this.visible = false;
    this.visibleChange.emit(false);
  }
}
