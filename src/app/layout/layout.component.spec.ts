import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MessageService } from 'primeng/api';
import { LayoutComponent } from './layout.component';
import { AuthService } from '../core/services/auth.service';
import { NotificacionService } from '../core/services/notificacion.service';

describe('Layout — Cerrar sesión para todos los perfiles', () => {
  const roles = ['director', 'profesor', 'padre', 'estudiante'] as const;

  function crear(rol: string) {
    const auth = {
      user: signal({ nombre: 'Ana', apellido: 'Torres', rol, email: 'ana@horizonte.demo' }),
      logout: vi.fn()
    };
    const notif = {
      desconectar: vi.fn(),
      init: vi.fn(),
      notificaciones: signal([]),
      noLeidasCount: signal(0),
      marcarComoLeida: vi.fn(),
      marcarTodasComoLeidas: vi.fn(),
      tipoIcon: vi.fn(() => 'pi-bell')
    };
    TestBed.configureTestingModule({
      imports: [LayoutComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        MessageService,
        { provide: AuthService, useValue: auth },
        { provide: NotificacionService, useValue: notif }
      ]
    });
    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.detectChanges();
    return { fixture, auth, notif, el: fixture.nativeElement as HTMLElement };
  }

  for (const rol of roles) {
    it(`muestra Cerrar sesión en el menú y arriba para ${rol}`, () => {
      const { el } = crear(rol);
      expect(el.querySelector('.sidebar-footer .logout-btn')).not.toBeNull();
      expect(el.querySelector('.topbar .topbar-logout')).not.toBeNull();
    });
  }

  it('el botón de arriba cierra la sesión y abre el login', () => {
    const { el, auth, notif } = crear('padre');
    const router = TestBed.inject(Router);
    const nav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    (el.querySelector('.topbar-logout') as HTMLButtonElement).click();
    expect(notif.desconectar).toHaveBeenCalled();
    expect(auth.logout).toHaveBeenCalled();
    expect(nav).toHaveBeenCalledWith(['/auth/login']);
  });

  it('el botón del menú lateral también cierra la sesión', () => {
    const { el, auth } = crear('estudiante');
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    (el.querySelector('.logout-btn') as HTMLButtonElement).click();
    expect(auth.logout).toHaveBeenCalled();
  });

  it('tocar el nombre ya no cierra la sesión por accidente', () => {
    const { el, auth } = crear('profesor');
    (el.querySelector('.user-info') as HTMLElement).click();
    expect(auth.logout).not.toHaveBeenCalled();
  });

  describe('menú colapsado', () => {
    afterEach(() => vi.unstubAllGlobals());

    function conPantalla(movil: boolean) {
      vi.stubGlobal('matchMedia', (q: string) => ({
        matches: movil, media: q, addEventListener: () => {}, removeEventListener: () => {}
      }));
    }

    it('en el celular el menú siempre muestra textos y Cerrar sesión, aunque se haya colapsado', () => {
      conPantalla(true);
      const { fixture, el } = crear('profesor');
      fixture.componentInstance.sidebarCollapsed.set(true);
      fixture.detectChanges();
      expect(el.querySelector('.sidebar')!.classList.contains('collapsed')).toBe(false);
      expect(el.querySelector('.logout-btn')!.textContent).toContain('Cerrar sesión');
      expect(el.querySelector('.user-name')).not.toBeNull();
      expect(el.querySelectorAll('.sidebar-menu .menu-item span').length).toBeGreaterThan(0);
    });

    it('en computadora el menú colapsado deja el ícono de Cerrar sesión', () => {
      conPantalla(false);
      const { fixture, el, auth } = crear('padre');
      fixture.componentInstance.sidebarCollapsed.set(true);
      fixture.detectChanges();
      expect(el.querySelector('.sidebar')!.classList.contains('collapsed')).toBe(true);
      const btn = el.querySelector('.logout-btn') as HTMLButtonElement;
      expect(btn.querySelector('.pi-sign-out')).not.toBeNull();
      vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
      btn.click();
      expect(auth.logout).toHaveBeenCalled();
    });
  });
});
