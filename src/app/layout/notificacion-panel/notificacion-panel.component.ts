import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificacionService, NotificacionDTO } from '../../core/services/notificacion.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-notificacion-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notif-host">
      <button class="icon-btn" (click)="toggle()" title="Notificaciones">
        <i class="pi pi-bell"></i>
        @if (svc.noLeidasCount() > 0) {
          <span class="notif-badge">{{ svc.noLeidasCount() > 99 ? '99+' : svc.noLeidasCount() }}</span>
        }
      </button>

      @if (open()) {
        <div class="notif-backdrop" (click)="close()"></div>
        <div class="notif-panel">
          <div class="panel-header">
            <span class="panel-title">Notificaciones</span>
            @if (svc.noLeidasCount() > 0) {
              <button class="mark-all-btn" (click)="marcarTodas()">Marcar todas leídas</button>
            }
          </div>

          <div class="panel-list">
            @for (n of svc.notificaciones(); track n.id) {
              <div class="notif-item" [class.no-leida]="!n.leida" (click)="leer(n)">
                <div class="notif-icon-wrap">
                  <i class="pi {{ svc.tipoIcon(n.tipo) }}"></i>
                </div>
                <div class="notif-body">
                  <p class="notif-msg">{{ n.mensaje }}</p>
                  <span class="notif-ts">{{ formatTs(n.timestamp) }}</span>
                </div>
                @if (!n.leida) {
                  <span class="notif-dot"></span>
                }
              </div>
            } @empty {
              <div class="notif-empty">
                <i class="pi pi-bell-slash"></i>
                <span>Sin notificaciones</span>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .notif-host { position: relative; display: flex; align-items: center; }

    .icon-btn {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: none;
      background: transparent;
      border-radius: 8px;
      color: var(--ink-3);
      cursor: pointer;
      font-size: 1rem;
      transition: background 0.15s, color 0.15s;
    }
    .icon-btn:hover { background: var(--hover-bg); color: var(--ink); }

    .notif-badge {
      position: absolute;
      top: 4px;
      right: 4px;
      min-width: 16px;
      height: 16px;
      padding: 0 3px;
      background: #ef4444;
      color: white;
      border-radius: 999px;
      font-size: 0.6rem;
      font-weight: 700;
      line-height: 16px;
      text-align: center;
      pointer-events: none;
    }

    .notif-backdrop {
      position: fixed;
      inset: 0;
      z-index: 999;
    }

    .notif-panel {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 360px;
      max-height: 480px;
      background: var(--card-bg);
      border: 1px solid var(--line);
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,.12);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.875rem 1rem;
      border-bottom: 1px solid var(--line);
      flex-shrink: 0;
    }

    .panel-title {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--ink);
    }

    .mark-all-btn {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 0.75rem;
      color: var(--accent);
      font-family: inherit;
      padding: 0;
    }
    .mark-all-btn:hover { text-decoration: underline; }

    .panel-list {
      overflow-y: auto;
      flex: 1;
    }

    .notif-item {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.875rem 1rem;
      border-bottom: 1px solid var(--line);
      cursor: pointer;
      transition: background 0.1s;
      position: relative;
    }
    .notif-item:last-child { border-bottom: none; }
    .notif-item:hover { background: var(--hover-bg); }
    .notif-item.no-leida { background: color-mix(in srgb, var(--accent) 5%, transparent); }

    .notif-icon-wrap {
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--accent);
      font-size: 0.875rem;
    }

    .notif-body { flex: 1; min-width: 0; }

    .notif-msg {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--ink);
      line-height: 1.45;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .notif-ts {
      font-size: 0.72rem;
      color: var(--ink-4);
      margin-top: 0.2rem;
      display: block;
    }

    .notif-dot {
      flex-shrink: 0;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--accent);
      margin-top: 4px;
    }

    .notif-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 2.5rem 1rem;
      color: var(--ink-4);
      font-size: 0.875rem;
    }
    .notif-empty i { font-size: 1.75rem; color: var(--line); }
  `]
})
export class NotificacionPanelComponent implements OnInit {
  svc  = inject(NotificacionService);
  open = signal(false);

  ngOnInit(): void {
    this.svc.init();
  }

  toggle(): void {
    this.open.update(v => !v);
  }

  close(): void {
    this.open.set(false);
  }

  leer(n: NotificacionDTO): void {
    if (!n.leida && n.id != null) {
      this.svc.marcarComoLeida(n.id);
    }
  }

  marcarTodas(): void {
    this.svc.marcarTodasComoLeidas();
  }

  formatTs(ts: unknown): string {
    if (!ts) return '';
    try {
      if (Array.isArray(ts)) {
        const [y, mo, d, h = 0, m = 0] = ts as number[];
        return new Date(y, mo - 1, d, h, m)
          .toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      }
      return new Date(ts as string)
        .toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }
}
