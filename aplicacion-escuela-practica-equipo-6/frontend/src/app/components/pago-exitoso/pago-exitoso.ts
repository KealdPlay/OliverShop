import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { PagoService } from '../../services/pago.service';
import { CarritoService } from '../../services/car.service';

@Component({
  selector: 'app-pago-exitoso',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pago-exitoso.html',
  styleUrl: './pago-exitoso.css'
})
export class PagoExitosoComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private pago = inject(PagoService);
  private carrito = inject(CarritoService);

  status = signal<'loading' | 'success' | 'error'>('loading');
  message = signal('Verificando pago...');
  idVentaDescarga = signal<number | null>(null);

  async ngOnInit() {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    const idVenta = this.route.snapshot.queryParamMap.get('id_venta');

    if (sessionId) {
      try {
        const res = await this.pago.confirmarPago(sessionId);
        this.status.set('success');
        this.message.set(res.message || '¡Pago realizado exitosamente!');
        if (res.id_venta) {
          this.idVentaDescarga.set(res.id_venta);
          this.pago.descargarTicketProxy(res.id_venta);
        }
        this.carrito.vaciar();
      } catch (err: any) {
        console.error('Error confirmando pago:', err);
        this.status.set('error');
        this.message.set(err?.error?.message || 'Error al confirmar el pago. Contacta al administrador.');
      }
    } else if (idVenta) {
      this.status.set('success');
      this.message.set('¡Pago en efectivo completado!');
      this.idVentaDescarga.set(Number(idVenta));
      this.pago.descargarTicketProxy(Number(idVenta));
      this.carrito.vaciar();
    } else {
      this.status.set('success');
      this.message.set('¡Pago completado!');
      this.carrito.vaciar();
    }
  }

  volverAlCatalogo() {
    this.router.navigate(['/']);
  }

  descargarTicket() {
    const id = this.idVentaDescarga();
    if (id) {
      this.pago.descargarTicketProxy(id);
    }
  }
}
