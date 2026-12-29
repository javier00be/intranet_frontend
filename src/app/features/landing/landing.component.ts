import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ColegioService } from '../../core/services/colegio.service';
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

  /** Identidad de esta copia (public/colegio.json). */
  readonly colegio = inject(ColegioService).colegio;
  readonly anioActual = new Date().getFullYear();

  /** Menú de secciones abierto en celular. */
  readonly menuAbierto = signal(false);

  readonly whatsappUrl = computed(() => {
    const c = this.colegio();
    return c.contacto.whatsapp ? `https://wa.me/${c.contacto.whatsapp}?text=${encodeURIComponent(
      `Hola, quisiera información sobre la admisión ${c.anioAdmision} en el ${c.nombre}.`)}` : null;
  });
  readonly telefonoUrl = computed(() => {
    const t = this.colegio().contacto.telefono;
    return t ? `tel:${t.replace(/[^0-9+]/g, '')}` : null;
  });
  readonly mapaUrl = computed(() => {
    const q = this.colegio().contacto.mapaConsulta;
    return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
  });
  /** WhatsApp en formato legible: 51900111222 → +51 900 111 222 */
  readonly whatsappTexto = computed(() =>
    this.colegio().contacto.whatsapp.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '+$1 $2 $3 $4'));
  /** Fondo de la portada: la foto del colegio si tiene una. */
  readonly fondoPortada = computed(() => {
    const f = this.colegio().fotoPortada;
    return f ? `url(${f})` : null;
  });

  cerrarMenu() { this.menuAbierto.set(false); }

  /** Si ya hay sesión, el botón principal lleva a su panel en vez del login. */
  readonly rutaPanel = computed(() => {
    const user = this.authService.user();
    return this.authService.isLoggedIn() && user ? PANEL_POR_ROL[user.rol] ?? null : null;
  });
}
