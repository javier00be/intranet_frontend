import { Component, EventEmitter, Input, Output , ChangeDetectionStrategy } from '@angular/core';
import { DialogModule } from 'primeng/dialog';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-modal',
  standalone: true,
  imports: [DialogModule],
  template: `
    <p-dialog
      appendTo="body"
      [(visible)]="visible"
      (visibleChange)="visibleChange.emit($event)"
      [modal]="true"
      [draggable]="false"
      [resizable]="false"
      [showHeader]="false"
      [closeOnEscape]="true"
      [style]="{ width: width }"
      [contentStyle]="{ padding: '0' }"
      styleClass="app-modal-dialog">

      <div class="shell">
        <div class="shell-header">
          <h2 class="shell-title">{{ title }}</h2>
          @if (subtitle) {
            <p class="shell-subtitle">{{ subtitle }}</p>
          }
          <button type="button" class="shell-close" aria-label="Cerrar" (click)="doClose()">
            <i class="pi pi-times"></i>
          </button>
        </div>
        <ng-content />
      </div>

    </p-dialog>
  `,
  styles: [`
    .shell { background: var(--card-bg); position: relative; }

    .shell-header {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 24px 56px 16px 24px;
    }

    .shell-title {
      font-family: var(--font-ui);
      font-size: 18px;
      font-weight: 600;
      line-height: 1.2;
      letter-spacing: -0.01em;
      color: var(--ink);
      margin: 0;
    }

    .shell-subtitle {
      font-size: 14px;
      color: var(--ink-3);
      margin: 0;
    }

    .shell-close {
      position: absolute;
      top: 16px;
      right: 16px;
      width: 28px;
      height: 28px;
      border-radius: 6px;
      border: 0;
      background: transparent;
      color: var(--ink-3);
      opacity: .75;
      cursor: pointer;
      display: grid;
      place-items: center;
      font-size: 14px;
      transition: opacity .15s, background .15s;
    }

    .shell-close:hover { opacity: 1; background: var(--bg-3); color: var(--ink); }
    .shell-close:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  `]
})
export class ModalComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() visible = false;
  @Input() width = '520px';
  @Output() visibleChange = new EventEmitter<boolean>();

  doClose() {
    this.visible = false;
    this.visibleChange.emit(false);
  }
}
