import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GradoPromedio  { label: string; promedio: number; }
export interface AsistenciaMes  { mes: string; porcentaje: number; }
export interface AlertaEstudiante { nombre: string; grado: string; promedio: number; }

export interface ReportesDTO {
  rendimientoGrado:  GradoPromedio[];
  pagosPagados:      number;
  pagosPendientes:   number;
  pagosVencidos:     number;
  asistenciaMensual: AsistenciaMes[];
  alertas:           AlertaEstudiante[];
}

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private http   = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/reportes`;

  getReportes(): Observable<ReportesDTO> {
    return this.http.get<ReportesDTO>(this.apiUrl);
  }

  /** Notas de una sección en CSV (abre en Excel), ordenadas para pasarlas al SIAGIE. */
  exportarNotasSiagie(f: { nivel: string; grado: number; seccion?: string | null; desde?: string | null; hasta?: string | null; periodo?: string | null }): Observable<Blob> {
    const params: Record<string, string> = { nivel: f.nivel, grado: String(f.grado) };
    if (f.seccion) params['seccion'] = f.seccion;
    if (f.desde) params['desde'] = f.desde;
    if (f.hasta) params['hasta'] = f.hasta;
    if (f.periodo) params['periodo'] = f.periodo;
    return this.http.get(`${this.apiUrl}/siagie`, { params, responseType: 'blob' });
  }

  getReportesPdf(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/pdf`, { responseType: 'blob' });
  }
}
