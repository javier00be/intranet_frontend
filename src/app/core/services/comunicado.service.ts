import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type ComunicadoTipo = 'CIRCULAR' | 'AVISO' | 'COMUNICADO';
export type ComunicadoAudiencia = 'TODOS' | 'PADRES' | 'PROFESORES' | 'ESTUDIANTES';

export interface ComunicadoDTO {
  id?: number;
  titulo: string;
  contenido?: string;
  tipo?: ComunicadoTipo;
  audiencia?: ComunicadoAudiencia;
  autorId?: number;
  autorNombre?: string;
  fechaPublicacion?: string;
  activo?: boolean;
  /** Aviso solo para un grupo (vacío = todo el colegio). */
  nivel?: string | null;
  grado?: number | null;
  seccion?: string | null;
  /** Solo al publicar: a cuántas familias se les avisó. */
  familiasAvisadas?: number;
}

@Injectable({ providedIn: 'root' })
export class ComunicadoService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/comunicados`;

  getAll(): Observable<ComunicadoDTO[]> {
    return this.http.get<ComunicadoDTO[]>(this.base);
  }

  create(dto: ComunicadoDTO): Observable<ComunicadoDTO> {
    return this.http.post<ComunicadoDTO>(this.base, dto);
  }

  update(id: number, dto: ComunicadoDTO): Observable<ComunicadoDTO> {
    return this.http.put<ComunicadoDTO>(`${this.base}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
