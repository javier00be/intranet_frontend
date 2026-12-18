import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface HorarioDTO {
  id?: number;
  cursoId?: number;
  cursoNombre?: string;
  dia?: number;
  horaInicio?: string;
  horaFin?: string;
  salon?: string;
}

export const DIA_LABEL: Record<number, string> = {
  1: 'Lunes', 2: 'Martes', 3: 'Miércoles',
  4: 'Jueves', 5: 'Viernes', 6: 'Sábado', 7: 'Domingo'
};

export const DIAS = [1, 2, 3, 4, 5, 6, 7];

@Injectable({ providedIn: 'root' })
export class HorarioService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/horarios`;

  getAll(): Observable<HorarioDTO[]> {
    return this.http.get<HorarioDTO[]>(this.base);
  }

  getByCurso(cursoId: number): Observable<HorarioDTO[]> {
    return this.http.get<HorarioDTO[]>(this.base, { params: { cursoId: cursoId.toString() } });
  }

  getByDia(dia: number): Observable<HorarioDTO[]> {
    return this.http.get<HorarioDTO[]>(this.base, { params: { dia: dia.toString() } });
  }

  create(dto: HorarioDTO): Observable<HorarioDTO> {
    return this.http.post<HorarioDTO>(this.base, dto);
  }

  update(id: number, dto: HorarioDTO): Observable<HorarioDTO> {
    return this.http.put<HorarioDTO>(`${this.base}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
