import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AnioLectivoDTO {
  id?: number;
  anio: number;
  fechaInicio?: string;
  fechaFin?: string;
  estado?: 'PLANIFICACION' | 'ACTIVO' | 'CERRADO';
  descripcion?: string;
}

@Injectable({ providedIn: 'root' })
export class AnioLectivoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/anios-lectivos`;

  getAll(): Observable<AnioLectivoDTO[]> {
    return this.http.get<AnioLectivoDTO[]>(this.base);
  }

  getActivo(): Observable<AnioLectivoDTO> {
    return this.http.get<AnioLectivoDTO>(`${this.base}/activo`);
  }

  create(dto: AnioLectivoDTO): Observable<AnioLectivoDTO> {
    return this.http.post<AnioLectivoDTO>(this.base, dto);
  }

  activar(id: number): Observable<AnioLectivoDTO> {
    return this.http.patch<AnioLectivoDTO>(`${this.base}/${id}/activar`, {});
  }

  cerrar(id: number): Observable<AnioLectivoDTO> {
    return this.http.patch<AnioLectivoDTO>(`${this.base}/${id}/cerrar`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
