import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CarritoService } from './car.service';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PagoService {
  private http = inject(HttpClient);
  private carrito = inject(CarritoService);
  private auth = inject(AuthService);

  async iniciarPago(): Promise<void> {
    const payload = {
      items: this.carrito.items(),
      subtotal: this.carrito.subtotal(),
      iva: this.carrito.iva(),
      total: this.carrito.total(),
      descripcion: 'Venta POS Oliver Shop'
    };

    const res = await firstValueFrom(
      this.http.post<{ url: string; sessionId: string }>(
        `${environment.apiUrl}/stripe/crear-sesion`,
        payload,
        { headers: this.auth.getAuthHeaders() }
      )
    );

    // Redirect to Stripe Checkout
    window.location.href = res.url;
  }

  async registrarVentaEfectivo(): Promise<any> {
    const user = this.auth.user();
    const payload = {
      id_usuario: user?.id_usuario,
      metodo_pago: 'efectivo',
      recibido: this.carrito.total(),
      items: this.carrito.items().map(i => ({
        id_producto: i.id_producto,
        cantidad: i.cantidad
      }))
    };

    return firstValueFrom(
      this.http.post(
        `${environment.apiUrl}/ventas`,
        payload,
        { headers: this.auth.getAuthHeaders() }
      )
    );
  }

  async confirmarPago(sessionId: string): Promise<{ message: string; venta?: any; id_venta?: number }> {
    return firstValueFrom(
      this.http.get<{ message: string; venta?: any; id_venta?: number }>(
        `${environment.apiUrl}/stripe/confirmar-pago?session_id=${sessionId}`,
        { headers: this.auth.getAuthHeaders() }
      )
    );
  }

  descargarTicketProxy(id_venta: number): void {
    window.location.href = `${environment.apiUrl}/ventas/${id_venta}/ticket`;
  }
}
