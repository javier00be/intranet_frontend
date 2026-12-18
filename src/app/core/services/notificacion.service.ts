import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { environment } from '../../../environments/environment';
import { JwtService } from './jwt.service';

export interface NotificacionDTO {
  id?: number;
  tipo?: string;
  mensaje?: string;
  leida?: boolean;
  timestamp?: unknown;
  datos?: Record<string, unknown>;
}

const TIPO_ICON: Record<string, string> = {
  CALIFICACION:  'pi-star',
  PAGO:          'pi-wallet',
  TAREA:         'pi-file',
  ASISTENCIA:    'pi-calendar',
  COMUNICADO:    'pi-megaphone',
};

@Injectable({ providedIn: 'root' })
export class NotificacionService {
  private http       = inject(HttpClient);
  private jwtService = inject(JwtService);
  private base       = `${environment.apiUrl}/api/notificaciones`;
  private stomp?: Client;

  private _notificaciones = signal<NotificacionDTO[]>([]);
  private _noLeidasCount  = signal(0);
  private _loaded         = signal(false);

  notificaciones = this._notificaciones.asReadonly();
  noLeidasCount  = this._noLeidasCount.asReadonly();

  tipoIcon(tipo?: string): string {
    return tipo ? (TIPO_ICON[tipo] ?? 'pi-bell') : 'pi-bell';
  }

  init(): void {
    if (this._loaded()) return;
    this._loaded.set(true);
    this.cargar();
    this.conectar();
  }

  desconectar(): void {
    this.stomp?.deactivate();
    this._loaded.set(false);
    this._notificaciones.set([]);
    this._noLeidasCount.set(0);
  }

  marcarComoLeida(id: number): void {
    this.http.patch<void>(`${this.base}/${id}/leer`, {}).subscribe(() => {
      this._notificaciones.update(list =>
        list.map(n => n.id === id ? { ...n, leida: true } : n)
      );
      this._noLeidasCount.update(c => Math.max(0, c - 1));
    });
  }

  marcarTodasComoLeidas(): void {
    this.http.patch<void>(`${this.base}/leer-todas`, {}).subscribe(() => {
      this._notificaciones.update(list => list.map(n => ({ ...n, leida: true })));
      this._noLeidasCount.set(0);
    });
  }

  private cargar(): void {
    this.http.get<NotificacionDTO[]>(this.base).subscribe({
      next: data => {
        this._notificaciones.set(data);
        this._noLeidasCount.set(data.filter(n => !n.leida).length);
      },
      error: () => {}
    });
  }

  private conectar(): void {
    const token = this.jwtService.getToken();
    if (!token) return;

    this.stomp = new Client({
      webSocketFactory: () => new SockJS(`${environment.apiUrl}/ws`) as unknown as WebSocket,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 10000,
      onConnect: () => {
        this.stomp!.subscribe('/user/queue/notificaciones', frame => {
          try {
            const notif: NotificacionDTO = JSON.parse(frame.body);
            this._notificaciones.update(list => [notif, ...list]);
            if (!notif.leida) this._noLeidasCount.update(c => c + 1);
          } catch { /* ignored */ }
        });
      },
    });

    this.stomp.activate();
  }
}
