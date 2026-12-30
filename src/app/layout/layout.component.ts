import { Component, inject, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColegioService } from '../core/services/colegio.service';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { MenuModule } from 'primeng/menu';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { AuthService } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';
import { NotificacionService } from '../core/services/notificacion.service';
import { NotificacionPanelComponent } from './notificacion-panel/notificacion-panel.component';
import { CommandPaletteComponent, PaginaBuscable } from './command-palette/command-palette.component';

interface MenuItem {
  label: string;
  icon: string;
  routerLink?: string;
  items?: MenuItem[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonModule, AvatarModule, MenuModule, RippleModule, TooltipModule, ToastModule, NotificacionPanelComponent, CommandPaletteComponent],
  template: `
    <p-toast />
    <div class="layout" [class.dark-mode]="themeService.darkMode()">

      <!-- Mobile overlay -->
      <div class="sidebar-overlay" [class.active]="mobileMenuOpen()" (click)="closeMobileMenu()"></div>

      <!-- Sidebar -->
      <aside class="sidebar" [class.collapsed]="colapsado()" [class.mobile-open]="mobileMenuOpen()">
        <div class="sidebar-header">
          @if (!colapsado()) {
            <div class="logo">
              @if (colegio().logo; as logo) {
                <img class="escudo escudo-sidebar" [src]="logo" [alt]="'Escudo del ' + colegio().nombre" width="32" height="40" />
              }
              <div class="logo-text">
                {{ colegio().nombreCorto }}
                <small>Intranet · {{ anioActual }}</small>
              </div>
            </div>
          }
          <button class="toggle-btn" (click)="toggleSidebar()" [title]="colapsado() ? 'Expandir' : 'Colapsar'">
            <i class="pi" [class.pi-angle-left]="!colapsado()" [class.pi-angle-right]="colapsado()"></i>
          </button>
        </div>

        <nav class="sidebar-menu">
          @for (item of menuItems(); track item.label) {
            @if (!item.items) {
              <a
                [routerLink]="item.routerLink"
                routerLinkActive="active"
                class="menu-item"
                [pTooltip]="colapsado() ? item.label : ''"
                tooltipPosition="right">
                <i class="pi" [class]="item.icon"></i>
                @if (!colapsado()) {
                  <span>{{ item.label }}</span>
                }
              </a>
            } @else {
              <div class="menu-group">
                @if (!colapsado()) {
                  <div class="menu-section-title">{{ item.label }}</div>
                }
                @for (sub of item.items; track sub.label) {
                  <a
                    [routerLink]="sub.routerLink"
                    routerLinkActive="active"
                    class="menu-item"
                    [pTooltip]="colapsado() ? sub.label : ''"
                    tooltipPosition="right">
                    <i class="pi" [class]="sub.icon"></i>
                    @if (!colapsado()) {
                      <span>{{ sub.label }}</span>
                    }
                  </a>
                }
              </div>
            }
          }
        </nav>

        <div class="sidebar-footer">
          @if (authService.user(); as user) {
            <div class="user-info" [class.collapsed]="colapsado()">
              <p-avatar
                [label]="userInitials()"
                shape="circle"
                [style]="{ background: 'var(--accent)', color: 'white', fontWeight: '500' }" />
              @if (!colapsado()) {
                <div class="user-details">
                  <span class="user-name">{{ user.nombre }} {{ user.apellido }}</span>
                  <span class="user-role">{{ user.rol | titlecase }}</span>
                </div>
              }
            </div>
          }
          <button
            type="button"
            class="logout-btn"
            [class.collapsed]="colapsado()"
            (click)="logout()"
            [pTooltip]="colapsado() ? 'Cerrar sesión' : ''"
            tooltipPosition="right"
            aria-label="Cerrar sesión">
            <i class="pi pi-sign-out"></i>
            @if (!colapsado()) {
              <span>Cerrar sesión</span>
            }
          </button>
        </div>
      </aside>

      <!-- Main -->
      <main class="main-content">
        @if (colegio().demo) {
          <div class="demo-banner" role="note">
            <strong>Demo</strong>
            <span>{{ colegio().nombre }} es un colegio ficticio. Los datos son de ejemplo y se reinician cada noche.</span>
          </div>
        }
        <header class="topbar">
          <button class="icon-btn hamburger-btn" (click)="toggleMobileMenu()" title="Menú">
            <i class="pi pi-bars"></i>
          </button>

          <div class="topbar-title">
            <div class="page-title">{{ currentPageTitle() }}</div>
          </div>

          <button type="button" class="topbar-search" (click)="palette.abrirPaleta()" aria-label="Buscar en la intranet">
            <i class="pi pi-search"></i>
            <span class="topbar-search-text">Buscar…</span>
            <kbd class="topbar-kbd">{{ atajo }}</kbd>
          </button>

          <div class="topbar-actions">
            <button class="icon-btn" (click)="themeService.toggle()" [title]="themeService.darkMode() ? 'Modo claro' : 'Modo oscuro'">
              <i class="pi" [class.pi-sun]="themeService.darkMode()" [class.pi-moon]="!themeService.darkMode()"></i>
            </button>
            <app-notificacion-panel />
            @if (authService.user(); as user) {
              <div class="topbar-user" [title]="user.nombre + ' ' + user.apellido">
                <p-avatar
                  [label]="userInitials()"
                  shape="circle"
                  [style]="{ background: 'var(--accent)', color: 'white', fontWeight: '500', width: '32px', height: '32px', fontSize: '13px' }" />
                <div class="topbar-user-text">
                  <span class="topbar-user-name">{{ user.nombre }}</span>
                  <span class="topbar-user-role">{{ user.rol | titlecase }}</span>
                </div>
              </div>
            }
            <button type="button" class="topbar-logout" (click)="logout()" title="Cerrar sesión" aria-label="Cerrar sesión">
              <i class="pi pi-sign-out"></i>
              <span class="topbar-logout-text">Cerrar sesión</span>
            </button>
          </div>
        </header>

        <div class="content">
          <router-outlet />
        </div>
      </main>

    </div>

    <app-command-palette #palette [paginas]="paginasBuscables()" [buscarRegistros]="esDirector()" />
  `,
  styles: [``]
})
export class LayoutComponent {
  authService     = inject(AuthService);
  themeService    = inject(ThemeService);
  private router  = inject(Router);
  private notifSvc = inject(NotificacionService);
  readonly colegio = inject(ColegioService).colegio;
  readonly anioActual = new Date().getFullYear();

  sidebarCollapsed = signal(false);
  /** Pantallas de celular: el menú es un panel que se abre y siempre va completo. */
  private esMovil = signal(typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 768px)').matches);
  /** Colapsado solo en computadora; en el celular el menú siempre muestra textos y Cerrar sesión. */
  colapsado = computed(() => this.sidebarCollapsed() && !this.esMovil());
  mobileMenuOpen = signal(false);
  private currentUrl = signal(this.router.url);

  /** Atajo que se muestra en el buscador: ⌘K en Mac, Ctrl K en el resto. */
  readonly atajo = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K';

  /** Todas las páginas del menú, en una lista plana, para el buscador. */
  paginasBuscables = computed<PaginaBuscable[]>(() =>
    this.menuItems().flatMap(item => item.items
      ? item.items.filter(i => i.routerLink).map(i => ({ label: i.label, icon: i.icon, routerLink: i.routerLink!, grupo: item.label }))
      : item.routerLink ? [{ label: item.label, icon: item.icon, routerLink: item.routerLink }] : [])
  );

  esDirector = computed(() => this.authService.user()?.rol === 'director');

  constructor() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(max-width: 768px)');
      mq.addEventListener?.('change', e => this.esMovil.set(e.matches));
    }
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe(e => {
      this.currentUrl.set((e as NavigationEnd).urlAfterRedirects);
      this.mobileMenuOpen.set(false);
    });
  }

  menuItems = computed<MenuItem[]>(() => {
    const user = this.authService.user();
    const rol = user?.rol;
    
    if (rol === 'director') {
      return [
        { label: 'Inicio', icon: 'pi-home', routerLink: '/director/dashboard' },
        {
          label: 'Gestión escolar', icon: 'pi-building',
          items: [
            { label: 'Matrículas',  icon: 'pi-graduation-cap', routerLink: '/director/matriculas'  },
            { label: 'Estudiantes', icon: 'pi-id-card',        routerLink: '/director/estudiantes' },
            { label: 'Padres',      icon: 'pi-heart',          routerLink: '/director/padres'      },
            { label: 'Profesores',  icon: 'pi-users',          routerLink: '/director/profesores'  },
            { label: 'Cursos',      icon: 'pi-book',           routerLink: '/director/cursos'      }
          ]
        },
        {
          label: 'Finanzas', icon: 'pi-wallet',
          items: [
            { label: 'Pagos',    icon: 'pi-wallet',    routerLink: '/director/pagos'    },
            { label: 'Estado de cuenta', icon: 'pi-file-check', routerLink: '/director/estado-cuenta' },
            { label: 'Boletas y facturas', icon: 'pi-receipt', routerLink: '/director/comprobantes' },
            { label: 'Reportes', icon: 'pi-chart-bar', routerLink: '/director/reportes' }
          ]
        },
        {
          label: 'Comunicación', icon: 'pi-megaphone',
          items: [
            { label: 'Comunicados', icon: 'pi-megaphone', routerLink: '/director/comunicados' },
            { label: 'Calendario',  icon: 'pi-calendar',  routerLink: '/director/calendario'  }
          ]
        },
        {
          label: 'Configuración', icon: 'pi-cog',
          items: [
            { label: 'Horarios',      icon: 'pi-clock',         routerLink: '/director/horarios'       },
            { label: 'Años lectivos', icon: 'pi-calendar-plus', routerLink: '/director/anios-lectivos' }
          ]
        }
      ];
    }
    
    if (rol === 'profesor') {
      return [
        { label: 'Inicio',     icon: 'pi-home',      routerLink: '/profesor/dashboard'  },
        { label: 'Mis Cursos', icon: 'pi-book',       routerLink: '/profesor/cursos'     },
        { label: 'Alumnos',    icon: 'pi-users',      routerLink: '/profesor/alumnos'    },
        { label: 'Notas',        icon: 'pi-chart-bar',  routerLink: '/profesor/notas'        },
        { label: 'Tareas',       icon: 'pi-file',       routerLink: '/profesor/tareas'       },
        { label: 'Horarios',     icon: 'pi-clock',      routerLink: '/profesor/horarios'     },
        { label: 'Comunicados',  icon: 'pi-megaphone',  routerLink: '/profesor/comunicados'  },
        { label: 'Calendario', icon: 'pi-calendar',   routerLink: '/profesor/calendario' }
      ];
    }
    
    if (rol === 'padre') {
      return [
        { label: 'Inicio',      icon: 'pi-home',      routerLink: '/padre/dashboard'    },
        { label: 'Mis Hijos',   icon: 'pi-users',     routerLink: '/padre/hijos'        },
        { label: 'Calificaciones', icon: 'pi-star',   routerLink: '/padre/calificaciones' },
        { label: 'Asistencia',  icon: 'pi-calendar',  routerLink: '/padre/asistencia'   },
        { label: 'Pagos',        icon: 'pi-wallet',    routerLink: '/padre/pagos'        },
        { label: 'Comunicados', icon: 'pi-megaphone', routerLink: '/padre/comunicados'  },
        { label: 'Chat',        icon: 'pi-comments',  routerLink: '/padre/chat'         }
      ];
    }

    if (rol === 'estudiante') {
      return [
        { label: 'Inicio', icon: 'pi-home', routerLink: '/dashboard' },
        { label: 'Mis Cursos', icon: 'pi-book', routerLink: '/estudiante/cursos' },
        { label: 'Tareas', icon: 'pi-file', routerLink: '/estudiante/tareas' },
        { label: 'Calendario', icon: 'pi-calendar', routerLink: '/estudiante/calendario' },
        { label: 'Mis Notas',    icon: 'pi-chart-bar', routerLink: '/estudiante/notas'        },
        { label: 'Comunicados', icon: 'pi-megaphone', routerLink: '/estudiante/comunicados'  }
      ];
    }

    return [];
  });

  currentPageTitle = computed(() => {
    const url = this.currentUrl();
    const user = this.authService.user();
    
    if (url.includes('dashboard')) {
      const rol = user?.rol || '';
      const labels: Record<string, string> = {
        director: 'Panel de Dirección',
        profesor: 'Panel del Profesor',
        padre: 'Panel del Padre',
        estudiante: 'Panel del Estudiante'
      };
      return labels[rol] ?? 'Inicio';
    }
    if (url.includes('matriculas')) return 'Matrículas';
    if (url.includes('estado-cuenta')) return 'Estado de cuenta';
    if (url.includes('/director/comprobantes')) return 'Boletas y facturas';
    if (url.includes('pagos')) return 'Gestión de Pagos';
    if (url.includes('/director/cursos')) return 'Administración de Cursos';
    if (url.includes('profesores')) return 'Gestión de Profesores';
    if (url.includes('/director/padres')) return 'Gestión de Padres';
    if (url.includes('reportes')) return 'Reportes';
    if (url.includes('/director/estudiantes/')) return 'Historial del Alumno';
    if (url.includes('/director/estudiantes')) return 'Estudiantes';
    if (url.includes('/profesor/cursos')) return 'Mis Cursos';
    if (url.includes('/profesor/tareas')) return 'Gestión de Tareas';
    if (url.includes('/profesor/alumnos')) return 'Mis Alumnos';
    if (url.includes('/profesor/calendario')) return 'Calendario';
    if (url.includes('/profesor/notas')) return 'Registro de Notas';
    if (url.includes('comunicados')) return 'Comunicados';
    if (url.includes('/director/horarios')) return 'Gestión de Horarios';
    if (url.includes('/director/anios-lectivos')) return 'Gestión de Años Lectivos';
    if (url.includes('/director/calendario')) return 'Calendario Institucional';
    if (url.includes('/profesor/horarios')) return 'Mis Horarios';
    if (url.includes('/padre/hijos')) return 'Mis Hijos';
    if (url.includes('/padre/calificaciones')) return 'Notas de mis Hijos';
    if (url.includes('/padre/asistencia')) return 'Asistencia de mis Hijos';
    if (url.includes('/padre/pagos')) return 'Estado de Pagos';
    if (url.includes('/padre/chat')) return 'Chat con Profesores';
    if (url.includes('/estudiante/cursos')) return 'Mis Cursos';
    if (url.includes('/estudiante/tareas')) return 'Mis Tareas';
    if (url.includes('/estudiante/calendario')) return 'Calendario';
    if (url.includes('/estudiante/notas')) return 'Mis Notas';
    return 'Intranet Escolar';
  });

  userInitials = computed(() => {
    const user = this.authService.user();
    if (!user) return '?';
    return `${user.nombre?.[0] ?? ''}${user.apellido?.[0] ?? ''}`.toUpperCase();
  });

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  logout(): void {
    this.notifSvc.desconectar();
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}