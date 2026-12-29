import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { PadreFormComponent } from './padre-form.component';
import { Padre } from '../../../core/services/padre.service';

function crear(padre: Padre | null) {
  TestBed.configureTestingModule({
    imports: [PadreFormComponent],
    providers: [provideHttpClient(), provideNoopAnimations()]
  });
  const fixture = TestBed.createComponent(PadreFormComponent);
  fixture.componentInstance.padre = padre;
  fixture.detectChanges();
  return fixture;
}

describe('PadreFormComponent', () => {
  it('es un formulario real con botón de envío, así Enter lo envía', () => {
    const fixture = crear(null);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('form')).toBeTruthy();
    expect(el.querySelector('form button[type="submit"]')).toBeTruthy();
  });

  it('al enviar vacío no guarda y avisa qué falta', () => {
    const fixture = crear(null);
    const guardado: unknown[] = [];
    fixture.componentInstance.save.subscribe(v => guardado.push(v));
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(guardado.length).toBe(0);
    expect(fixture.nativeElement.querySelector('.form-alert')).toBeTruthy();
  });

  it('al editar con teléfono válido guarda el cambio', () => {
    const fixture = crear({ id: 1, usuario: { id: 2, nombre: 'Roberto', apellido: 'Pérez' }, telefono: '987-222-001' } as Padre);
    const guardado: any[] = [];
    fixture.componentInstance.save.subscribe(v => guardado.push(v));
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    expect(guardado).toEqual([{ telefono: '987-222-001' }]);
  });
});
