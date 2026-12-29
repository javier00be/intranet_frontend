import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COLEGIO } from '../../core/config/colegio.config';
import { AuthService } from '../../core/services/auth.service';

/** Ruta del panel de cada rol, la misma a la que lleva el login. */
const PANEL_POR_ROL: Record<string, string> = {
  director: '/director/dashboard',
  profesor: '/profesor/dashboard',
  padre: '/padre/dashboard',
  estudiante: '/estudiante/cursos'
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent {
  private readonly authService = inject(AuthService);

  readonly colegio = COLEGIO;
  readonly anioActual = new Date().getFullYear();

  /** Si ya hay sesión, el botón principal lleva a su panel en vez del login. */
  readonly rutaPanel = computed(() => {
    const user = this.authService.user();
    return this.authService.isLoggedIn() && user ? PANEL_POR_ROL[user.rol] ?? null : null;
  });
}
