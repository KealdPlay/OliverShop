import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface Producto {
  id_producto: number;
  nombre: string;
  codigo_barras: string;
  precio: number;
  stock: number;
  categoria: string;
  activo: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  async getProductos(all: boolean = false): Promise<Producto[]> {
    const url = all ? `${environment.apiUrl}/productos?all=true` : `${environment.apiUrl}/productos`;
    return firstValueFrom(
      this.http.get<Producto[]>(url, {
        headers: this.auth.getAuthHeaders()
      })
    );
  }

  async getCategorias(): Promise<string[]> {
    const productos = await this.getProductos();
    const categorias = [...new Set(productos.map(p => p.categoria))];
    return categorias.sort();
  }

  async crearProducto(data: Omit<Producto, 'id_producto' | 'activo'>): Promise<Producto> {
    return firstValueFrom(
      this.http.post<Producto>(`${environment.apiUrl}/productos`, data, {
        headers: this.auth.getAuthHeaders()
      })
    );
  }

  async actualizarProducto(id: number, data: Partial<Producto>): Promise<Producto> {
    return firstValueFrom(
      this.http.put<Producto>(`${environment.apiUrl}/productos/${id}`, data, {
        headers: this.auth.getAuthHeaders()
      })
    );
  }
}
