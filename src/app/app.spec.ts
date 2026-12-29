import { TestBed } from '@angular/core/testing';
import { NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { App } from './app';
import { AuthService } from './core/services/auth.service';

describe('App — nunca una página vacía', () => {
  let events: Subject<unknown>;
  let router: { events: Subject<unknown>; navigateByUrl: ReturnType<typeof vi.fn> };
  let auth: { logout: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    events = new Subject();
    router = { events, navigateByUrl: vi.fn() };
    auth = { logout: vi.fn() };
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: Router, useValue: router },
        { provide: AuthService, useValue: auth }
      ]
    });
    TestBed.overrideComponent(App, { set: { template: '' } });
  });

  function crear() {
    return TestBed.createComponent(App).componentInstance as any;
  }

  it('muestra "cargando" hasta que termina la primera navegación', () => {
    const app = crear();
    expect(app.navegando()).toBe(true);
    events.next(new NavigationStart(1, '/'));
    events.next(new NavigationEnd(1, '/', '/auth/login'));
    expect(app.navegando()).toBe(false);
    expect(app.errorCarga()).toBe(false);
  });

  it('muestra el aviso de error cuando una pantalla no carga', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const app = crear();
    events.next(new NavigationStart(1, '/director/dashboard'));
    events.next(new NavigationError(1, '/director/dashboard', new Error('chunk')));
    expect(app.errorCarga()).toBe(true);
    expect(app.navegando()).toBe(false);
  });

  it('"Ir al inicio de sesión" cierra la sesión y abre el login', () => {
    const app = crear();
    app.errorCarga.set(true);
    app.irAlLogin();
    expect(auth.logout).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/auth/login');
    expect(app.errorCarga()).toBe(false);
  });
});
