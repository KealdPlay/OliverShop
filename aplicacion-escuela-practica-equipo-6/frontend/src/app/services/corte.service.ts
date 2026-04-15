import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface ProductoVendido {
  id_producto: number;
  nombre: string;
  cantidad: number;
  subtotal: number;
}

export interface VentaResumen {
  id_venta: number;
  fecha: string;
  metodo_pago: string;
  total: number;
  impuesto: number;
}

export interface ResumenTurno {
  fecha_apertura: string | null;
  num_ventas: number;
  total_efectivo: number;
  total_tarjeta: number;
  total_general: number;
  productos: ProductoVendido[];
  ventas: VentaResumen[];
}

export interface CorteRegistrado {
  id_corte: number;
  id_usuario: number;
  fecha_apertura: string;
  fecha_cierre: string;
  total_efectivo: number;
  total_tarjeta: number;
  total_general: number;
  num_ventas: number;
}

@Injectable({ providedIn: 'root' })
export class CorteService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  async getResumenTurno(): Promise<ResumenTurno> {
    return firstValueFrom(
      this.http.get<ResumenTurno>(
        `${environment.apiUrl}/cortes/resumen`,
        { headers: this.auth.getAuthHeaders() }
      )
    );
  }

  async realizarCorte(): Promise<{ message: string; corte: CorteRegistrado }> {
    return firstValueFrom(
      this.http.post<{ message: string; corte: CorteRegistrado }>(
        `${environment.apiUrl}/cortes`,
        {},
        { headers: this.auth.getAuthHeaders() }
      )
    );
  }

  async getHistorial(): Promise<CorteRegistrado[]> {
    return firstValueFrom(
      this.http.get<CorteRegistrado[]>(
        `${environment.apiUrl}/cortes/historial`,
        { headers: this.auth.getAuthHeaders() }
      )
    );
  }
}
