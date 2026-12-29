import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LandingComponent } from './landing.component';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models';

function crear(logueado: boolean, user: Partial<User> | null) {
  TestBed.configureTestingModule({
    imports: [LandingComponent],
    providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { isLoggedIn: () => logueado, user: () => user } }
    ]
  });
  const fixture = TestBed.createComponent(LandingComponent);
  fixture.detectChanges();
  return fixture;
}

describe('LandingComponent', () => {
  it('sin sesión muestra el botón Ingresar que lleva al login', () => {
    const fixture = crear(false, null);
    const el: HTMLElement = fixture.nativeElement;
    const ingresar = Array.from(el.querySelectorAll('a')).find(a => a.textContent?.includes('Ingresar'));
    expect(ingresar).toBeTruthy();
    expect(ingresar!.getAttribute('href')).toBe('/auth/login');
    expect(el.textContent).toContain('Colegio Albert Einstein');
  });

  it('con sesión de director muestra "Ir a mi panel" hacia su panel', () => {
    const fixture = crear(true, { rol: 'director' } as User);
    const el: HTMLElement = fixture.nativeElement;
    const panel = Array.from(el.querySelectorAll('a')).find(a => a.textContent?.includes('Ir a mi panel'));
    expect(panel).toBeTruthy();
    expect(panel!.getAttribute('href')).toBe('/director/dashboard');
  });

  it('muestra los tres niveles educativos', () => {
    const el: HTMLElement = crear(false, null).nativeElement;
    for (const nivel of ['Inicial', 'Primaria', 'Secundaria']) {
      expect(el.textContent).toContain(nivel);
    }
  });
});
