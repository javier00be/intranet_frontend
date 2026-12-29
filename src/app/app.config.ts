import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';
import Aura from '@primeng/themes/aura';
import { definePreset } from '@primeng/themes';

import { routes } from './app.routes';

/** Tema de marca: Aura con un solo color primario (esmeralda 700, con buen contraste), el mismo de toda la intranet. */
const IntranetPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{emerald.50}',
      100: '{emerald.100}',
      200: '{emerald.200}',
      300: '{emerald.300}',
      400: '{emerald.400}',
      500: '{emerald.500}',
      600: '{emerald.600}',
      700: '{emerald.700}',
      800: '{emerald.800}',
      900: '{emerald.900}',
      950: '{emerald.950}'
    },
    colorScheme: {
      light: {
        primary: { color: '{emerald.700}', contrastColor: '#ffffff', hoverColor: '{emerald.800}', activeColor: '{emerald.900}' }
      },
      dark: {
        primary: { color: '{emerald.400}', contrastColor: '{zinc.950}', hoverColor: '{emerald.300}', activeColor: '{emerald.200}' }
      }
    }
  }
});
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';
import { ColegioService } from './core/services/colegio.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Identidad del colegio de esta copia (public/colegio.json), antes de mostrar nada
    provideAppInitializer(() => inject(ColegioService).cargar()),
    provideRouter(routes),
    provideHttpClient(withInterceptors([jwtInterceptor])),
    MessageService,
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: IntranetPreset,
        options: {
          darkModeSelector: '.dark-mode'
        }
      }
    })
  ]
};
