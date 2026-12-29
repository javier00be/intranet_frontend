import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet
} from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  /** Hay una navegación en curso (por ejemplo, cargando una pantalla). */
  protected readonly navegando = signal(true);
  /** La última navegación falló: se muestra un aviso en vez de una página vacía. */
  protected readonly errorCarga = signal(false);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationStart) {
        this.errorCarga.set(false);
        this.navegando.set(true);
      } else if (event instanceof NavigationEnd || event instanceof NavigationCancel) {
        this.navegando.set(false);
      } else if (event instanceof NavigationError) {
        console.error('No se pudo abrir la página', event.error);
        this.navegando.set(false);
        this.errorCarga.set(true);
      }
    });
  }

  protected reintentar(): void {
    window.location.reload();
  }

  protected irAlLogin(): void {
    this.authService.logout();
    this.errorCarga.set(false);
    this.router.navigateByUrl('/auth/login');
  }
}
