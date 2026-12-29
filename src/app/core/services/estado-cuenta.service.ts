import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type EstadoMovimiento = 'PAGADO' | 'EN_REVISION' | 'PENDIENTE' | 'VENCIDO';

export interface MovimientoCuenta {
  id: number;
  tipo: 'MATRICULA' | 'PENSION';
  concepto: string;
  monto: number;
  estado: EstadoMovimiento;
  fechaVencimiento?: string;
  fechaPago?: string;
}

export interface EstadoCuenta {
  estudianteId: number;
  estudianteNombre: string;
  nivel?: string;
  grado?: number;
  seccion?: string;
  anio?: number;
  movimientos: MovimientoCuenta[];
  totalPagado: number;
  totalPendiente: number;
  totalVencido: number;
  totalEnRevision: number;
  proximoVencimiento?: string;
  cuotasVencidas: number;
}

export interface ResultadoRecordatorio { estudiantes: number; familias: number; }

@Injectable({ providedIn: 'root' })
export class EstadoCuentaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/estado-cuenta`;

  /** Director: todos los estudiantes, con lo vencido primero. */
  resumen(): Observable<EstadoCuenta[]> {
    return this.http.get<EstadoCuenta[]>(this.apiUrl);
  }

  deEstudiante(estudianteId: number): Observable<EstadoCuenta> {
    return this.http.get<EstadoCuenta>(`${this.apiUrl}/estudiante/${estudianteId}`);
  }

  /** Sin ids, se avisa a todas las familias con cuotas vencidas. */
  enviarRecordatorios(estudianteIds: number[] = []): Observable<ResultadoRecordatorio> {
    return this.http.post<ResultadoRecordatorio>(`${this.apiUrl}/recordatorios`, { estudianteIds });
  }
}
