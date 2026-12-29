import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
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

  /** Menú de secciones abierto en celular. */
  readonly menuAbierto = signal(false);

  readonly whatsappUrl = `https://wa.me/${COLEGIO.contacto.whatsapp}?text=${encodeURIComponent(
    `Hola, quisiera información sobre la admisión ${COLEGIO.anioAdmision} en el ${COLEGIO.nombre}.`)}`;
  readonly telefonoUrl = `tel:${COLEGIO.contacto.telefono.replace(/[^0-9+]/g, '')}`;
  readonly mapaUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(COLEGIO.contacto.mapaConsulta)}`;
  /** WhatsApp en formato legible: +51 914 792 707 */
  readonly whatsappTexto = COLEGIO.contacto.whatsapp.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4');

  cerrarMenu() { this.menuAbierto.set(false); }

  /** Si ya hay sesión, el botón principal lleva a su panel en vez del login. */
  readonly rutaPanel = computed(() => {
    const user = this.authService.user();
    return this.authService.isLoggedIn() && user ? PANEL_POR_ROL[user.rol] ?? null : null;
  });
}
