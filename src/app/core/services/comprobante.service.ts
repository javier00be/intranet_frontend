import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type EstadoComprobante = 'SIMULADO' | 'ACEPTADO' | 'PENDIENTE' | 'RECHAZADO' | 'ANULADO';

/** Boleta o factura electrónica emitida por un pago del colegio. */
export interface Comprobante {
  id: number;
  tipo: 'BOLETA' | 'FACTURA';
  serie: string;
  numero: number;
  numeroCompleto: string;
  fechaEmision: string;
  origenTipo: 'MATRICULA' | 'PENSION';
  origenId: number;
  estudianteId?: number;
  estudianteNombre?: string;
  clienteTipoDocumento: string;
  clienteNumeroDocumento?: string;
  clienteNombre: string;
  clienteDireccion?: string;
  clienteEmail?: string;
  descripcion: string;
  total: number;
  afectacionIgv: string;
  igv: number;
  estado: EstadoComprobante;
  proveedor: string;
  simulado: boolean;
  mensajeSunat?: string;
  enlacePdf?: string;
  enlaceXml?: string;
  codigoHash?: string;
  motivoAnulacion?: string;
  creadoEn: string;
}

/** Pago cobrado que aún no tiene boleta ni factura. */
export interface PagoPorFacturar {
  origenTipo: 'MATRICULA' | 'PENSION';
  origenId: number;
  estudianteId?: number;
  estudianteNombre: string;
  concepto: string;
  monto: number;
  fechaPago?: string;
  sugeridoTipoDocumento?: string;
  sugeridoNumeroDocumento?: string;
  sugeridoNombre?: string;
  sugeridoEmail?: string;
}

export interface EmitirComprobante {
  tipo: 'BOLETA' | 'FACTURA';
  origenTipo: 'MATRICULA' | 'PENSION';
  origenId: number;
  clienteTipoDocumento: string;
  clienteNumeroDocumento?: string;
  clienteNombre?: string;
  clienteDireccion?: string;
  clienteEmail?: string;
}

export interface InfoFacturacion {
  proveedor: string;
  simulado: boolean;
  serieBoleta: string;
  serieFactura: string;
  afectacionIgv: string;
}

@Injectable({ providedIn: 'root' })
export class ComprobanteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/comprobantes`;

  info(): Observable<InfoFacturacion> {
    return this.http.get<InfoFacturacion>(`${this.apiUrl}/info`);
  }

  listar(): Observable<Comprobante[]> {
    return this.http.get<Comprobante[]>(this.apiUrl);
  }

  porFacturar(): Observable<PagoPorFacturar[]> {
    return this.http.get<PagoPorFacturar[]>(`${this.apiUrl}/por-facturar`);
  }

  deEstudiante(estudianteId: number): Observable<Comprobante[]> {
    return this.http.get<Comprobante[]>(`${this.apiUrl}/estudiante/${estudianteId}`);
  }

  emitir(datos: EmitirComprobante): Observable<Comprobante> {
    return this.http.post<Comprobante>(this.apiUrl, datos);
  }

  actualizar(id: number): Observable<Comprobante> {
    return this.http.post<Comprobante>(`${this.apiUrl}/${id}/actualizar`, {});
  }

  anular(id: number, motivo: string): Observable<Comprobante> {
    return this.http.post<Comprobante>(`${this.apiUrl}/${id}/anular`, { motivo });
  }
}

export const ETIQUETA_ESTADO: Record<EstadoComprobante, string> = {
  SIMULADO: 'De prueba',
  ACEPTADO: 'Aceptado por SUNAT',
  PENDIENTE: 'Esperando a SUNAT',
  RECHAZADO: 'Rechazado',
  ANULADO: 'Anulado'
};

export const SEVERIDAD_ESTADO: Record<EstadoComprobante, 'success' | 'info' | 'warn' | 'danger' | 'secondary'> = {
  SIMULADO: 'info',
  ACEPTADO: 'success',
  PENDIENTE: 'warn',
  RECHAZADO: 'danger',
  ANULADO: 'secondary'
};

export const DOCUMENTOS_CLIENTE = [
  { label: 'DNI', value: '1' },
  { label: 'Carné de extranjería', value: '4' },
  { label: 'RUC', value: '6' },
  { label: 'Sin documento', value: '-' }
];

export function etiquetaDocumento(tipo: string): string {
  return DOCUMENTOS_CLIENTE.find(d => d.value === tipo)?.label ?? tipo;
}
