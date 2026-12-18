import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError, EMPTY } from 'rxjs';
import { MessageService } from 'primeng/api';
import { JwtService } from '../services/jwt.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const jwtService     = inject(JwtService);
  const router         = inject(Router);
  const messageService = inject(MessageService);
  const token          = jwtService.getToken();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        jwtService.removeToken();
        router.navigate(['/auth/login']);
        return EMPTY;
      }

      if (error.status === 403) {
        messageService.add({
          severity: 'error',
          summary: 'Sin permisos',
          detail: 'No tenés acceso a este recurso.',
          life: 4000
        });
      }

      return throwError(() => error);
    })
  );
};
