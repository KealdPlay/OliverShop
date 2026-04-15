import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CarritoService } from '../../services/car.service';
import { PagoService } from '../../services/pago.service';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrito.html',
  styleUrl: './carrito.css'
})
export class CarritoComponent {
  private router = inject(Router);
  carrito = inject(CarritoService);
  private pago = inject(PagoService);

  loading = signal(false);
  error = signal('');

  incrementar(id_producto: number, cantidadActual: number) {
    this.carrito.actualizarCantidad(id_producto, cantidadActual + 1);
  }

  decrementar(id_producto: number, cantidadActual: number) {
    this.carrito.actualizarCantidad(id_producto, cantidadActual - 1);
  }

  eliminar(id_producto: number) {
    this.carrito.eliminar(id_producto);
  }

  vaciarCarrito() {
    this.carrito.vaciar();
  }

  volverAlCatalogo() {
    this.router.navigate(['/']);
  }

  async pagar() {
    this.error.set('');
    this.loading.set(true);
    try {
      await this.pago.iniciarPago();
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al procesar el pago. Verifica la configuración de Stripe.');
      this.loading.set(false);
    }
  }

  async pagarEnEfectivo() {
    this.error.set('');
    this.loading.set(true);
    try {
      const res = await this.pago.registrarVentaEfectivo();
      console.log('Caja Abierta');
      this.carrito.vaciar();
      this.router.navigate(['/pago-exitoso'], { queryParams: { id_venta: res.id_venta } });
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al procesar el pago en efectivo.');
      this.loading.set(false);
    }
  }
}
