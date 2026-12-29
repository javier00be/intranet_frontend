import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LandingComponent } from './landing.component';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models';
import { ColegioService } from '../../core/services/colegio.service';
import { COLEGIO_POR_DEFECTO, ColegioConfig } from '../../core/config/colegio.config';

const COLEGIO_PRUEBA: ColegioConfig = {
  ...COLEGIO_POR_DEFECTO,
  nombre: 'Colegio de Prueba',
  nombreCorto: 'Prueba',
  niveles: ['Inicial', 'Primaria', 'Secundaria'].map(nombre => ({ nombre, edades: '', descripcion: '', icono: 'pi-book' })),
  valores: ['Respeto', 'Esfuerzo'].map(nombre => ({ nombre, descripcion: '', icono: 'pi-star' })),
  contacto: { ...COLEGIO_POR_DEFECTO.contacto, direccion: 'Calle Falsa 123', whatsapp: '51900000000' }
};

function crear(logueado: boolean, user: Partial<User> | null, config: ColegioConfig = COLEGIO_PRUEBA) {
  TestBed.configureTestingModule({
    imports: [LandingComponent],
    providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { isLoggedIn: () => logueado, user: () => user } }
    ]
  });
  TestBed.inject(ColegioService).usar(config);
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
    expect(el.textContent).toContain('Colegio de Prueba');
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

  it('muestra la dirección y el WhatsApp configurados para el colegio', () => {
    const el: HTMLElement = crear(false, null).nativeElement;
    expect(el.textContent).toContain('Calle Falsa 123');
    const wa = Array.from(el.querySelectorAll('a')).find(a => a.getAttribute('href')?.startsWith('https://wa.me/51900000000'));
    expect(wa).toBeTruthy();
  });

  it('sin WhatsApp no muestra el botón flotante y en la demo muestra la franja', () => {
    const demo = { ...COLEGIO_PRUEBA, demo: true, contacto: { ...COLEGIO_PRUEBA.contacto, whatsapp: '' } };
    const el: HTMLElement = crear(false, null, demo).nativeElement;
    expect(el.querySelector('.lp-wa-float')).toBeNull();
    expect(el.querySelector('.demo-banner')?.textContent).toContain('colegio ficticio');
  });

  it('muestra los valores del colegio', () => {
    const el: HTMLElement = crear(false, null).nativeElement;
    for (const v of ['Respeto', 'Esfuerzo']) {
      expect(el.textContent).toContain(v);
    }
  });
});
