import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import { dashboardRedirectGuard } from './core/guards/redirect.guard';

export const routes: Routes = [
  {
    // Página pública del colegio; desde aquí se entra al login o al panel
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/components/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () => import('./features/auth/components/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    loadComponent: () => import('./layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      // Rutas Director
      {
        path: 'director/dashboard',
        loadComponent: () => import('./features/director/dashboard/director-dashboard.component').then(m => m.DirectorDashboardComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/comprobantes',
        loadComponent: () => import('./features/director/comprobantes/comprobantes.component').then(m => m.ComprobantesComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/estado-cuenta',
        loadComponent: () => import('./features/director/estado-cuenta/estado-cuenta.component').then(m => m.EstadoCuentaComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/pagos',
        loadComponent: () => import('./features/director/pagos/pagos.component').then(m => m.PagosComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/cursos',
        loadComponent: () => import('./features/director/cursos/cursos.component').then(m => m.DirectorCursosComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/profesores',
        loadComponent: () => import('./features/director/profesores/profesores.component').then(m => m.ProfesoresComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/matriculas',
        loadComponent: () => import('./features/director/matriculas/matriculas.component').then(m => m.MatriculasComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/padres',
        loadComponent: () => import('./features/director/padres/padres.component').then(m => m.PadresComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/estudiantes',
        loadComponent: () => import('./features/director/estudiantes/estudiantes.component').then(m => m.DirectorEstudiantesComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/estudiantes/:id',
        loadComponent: () => import('./features/director/estudiantes/historial-estudiante/historial-estudiante.component').then(m => m.HistorialEstudianteComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/reportes',
        loadComponent: () => import('./features/director/reportes/reportes.component').then(m => m.ReportesComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/calendario',
        loadComponent: () => import('./features/director/calendario/director-calendario.component').then(m => m.DirectorCalendarioComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/anios-lectivos',
        loadComponent: () => import('./features/director/anios-lectivos/anios-lectivos.component').then(m => m.AniosLectivosComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/horarios',
        loadComponent: () => import('./features/director/horarios/horarios.component').then(m => m.DirectorHorariosComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },
      {
        path: 'director/comunicados',
        loadComponent: () => import('./features/comunicados/comunicados.component').then(m => m.ComunicadosComponent),
        canActivate: [roleGuard],
        data: { roles: ['director'] }
      },

      // Rutas Profesor
      {
        path: 'profesor/dashboard',
        loadComponent: () => import('./features/profesor/dashboard/profesor-dashboard.component').then(m => m.ProfesorDashboardComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },
      {
        path: 'profesor/cursos',
        loadComponent: () => import('./features/profesor/cursos/cursos.component').then(m => m.ProfesorCursosComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },
      {
        path: 'profesor/tareas',
        loadComponent: () => import('./features/profesor/tareas/tareas.component').then(m => m.TareasComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },
      {
        path: 'profesor/alumnos',
        loadComponent: () => import('./features/profesor/alumnos/alumnos.component').then(m => m.AlumnosComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },
      {
        path: 'profesor/horarios',
        loadComponent: () => import('./features/profesor/horarios/horarios.component').then(m => m.ProfesorHorariosComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },
      {
        path: 'profesor/comunicados',
        loadComponent: () => import('./features/comunicados/comunicados.component').then(m => m.ComunicadosComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },
      {
        path: 'profesor/calendario',
        loadComponent: () => import('./features/profesor/calendario/calendario.component').then(m => m.CalendarioComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },
      {
        path: 'profesor/notas',
        loadComponent: () => import('./features/profesor/notas/notas.component').then(m => m.NotasComponent),
        canActivate: [roleGuard],
        data: { roles: ['profesor'] }
      },

      // Rutas Padre
      {
        path: 'padre/dashboard',
        loadComponent: () => import('./features/padre/dashboard/padre-dashboard.component').then(m => m.PadreDashboardComponent),
        canActivate: [roleGuard],
        data: { roles: ['padre'] }
      },
      {
        path: 'padre/hijos',
        loadComponent: () => import('./features/padre/hijos/padre-hijos.component').then(m => m.PadreHijosComponent),
        canActivate: [roleGuard],
        data: { roles: ['padre'] }
      },
      {
        path: 'padre/calificaciones',
        loadComponent: () => import('./features/padre/calificaciones/padre-calificaciones.component').then(m => m.PadreCalificacionesComponent),
        canActivate: [roleGuard],
        data: { roles: ['padre'] }
      },
      {
        path: 'padre/asistencia',
        loadComponent: () => import('./features/padre/asistencia/padre-asistencia.component').then(m => m.PadreAsistenciaComponent),
        canActivate: [roleGuard],
        data: { roles: ['padre'] }
      },
      {
        path: 'padre/pagos',
        loadComponent: () => import('./features/padre/pagos/padre-pagos.component').then(m => m.PadrePagosComponent),
        canActivate: [roleGuard],
        data: { roles: ['padre'] }
      },
      {
        path: 'padre/comunicados',
        loadComponent: () => import('./features/comunicados/comunicados.component').then(m => m.ComunicadosComponent),
        canActivate: [roleGuard],
        data: { roles: ['padre'] }
      },
      {
        path: 'padre/chat',
        loadComponent: () => import('./features/padre/chat/padre-chat.component').then(m => m.PadreChatComponent),
        canActivate: [roleGuard],
        data: { roles: ['padre'] }
      },

      // Rutas Estudiante
      {
        path: 'estudiante/dashboard',
        loadComponent: () => import('./features/estudiante/dashboard/estudiante-dashboard.component').then(m => m.EstudianteDashboardComponent),
        canActivate: [roleGuard],
        data: { roles: ['estudiante'] }
      },
      {
        path: 'estudiante/cursos',
        loadComponent: () => import('./features/estudiante/cursos/cursos.component').then(m => m.EstudianteCursosComponent),
        canActivate: [roleGuard],
        data: { roles: ['estudiante'] }
      },
      {
        path: 'estudiante/tareas',
        loadComponent: () => import('./features/estudiante/tareas/tareas.component').then(m => m.EstudianteTareasComponent),
        canActivate: [roleGuard],
        data: { roles: ['estudiante'] }
      },
      {
        path: 'estudiante/calendario',
        loadComponent: () => import('./features/estudiante/calendario/estudiante-calendario.component').then(m => m.EstudianteCalendarioComponent),
        canActivate: [roleGuard],
        data: { roles: ['estudiante'] }
      },
      {
        path: 'estudiante/notas',
        loadComponent: () => import('./features/estudiante/notas/estudiante-notas.component').then(m => m.EstudianteNotasComponent),
        canActivate: [roleGuard],
        data: { roles: ['estudiante'] }
      },
      {
        path: 'estudiante/comunicados',
        loadComponent: () => import('./features/comunicados/comunicados.component').then(m => m.ComunicadosComponent),
        canActivate: [roleGuard],
        data: { roles: ['estudiante'] }
      }
    ]
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./features/auth/components/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];