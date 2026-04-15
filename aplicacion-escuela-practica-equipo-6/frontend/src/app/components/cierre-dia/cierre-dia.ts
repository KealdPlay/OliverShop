import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CorteService, ResumenTurno, CorteRegistrado } from '../../services/corte.service';

@Component({
  selector: 'app-cierre-dia',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cierre-dia.html',
  styleUrl: './cierre-dia.css'
})
export class CierreDiaComponent implements OnInit {
  private corteService = inject(CorteService);
  private router = inject(Router);

  resumen = signal<ResumenTurno | null>(null);
  historial = signal<CorteRegistrado[]>([]);
  loading = signal(true);
  loadingCorte = signal(false);
  loadingHistorial = signal(true);
  error = signal('');
  corteExitoso = signal<CorteRegistrado | null>(null);
  mostrarConfirmacion = signal(false);
  tab = signal<'turno' | 'historial'>('turno');

  async ngOnInit() {
    await Promise.all([this.cargarResumen(), this.cargarHistorial()]);
  }

  async cargarResumen() {
    this.loading.set(true);
    this.error.set('');
    try {
      const data = await this.corteService.getResumenTurno();
      this.resumen.set(data);
    } catch {
      this.error.set('Error al cargar resumen del turno.');
    } finally {
      this.loading.set(false);
    }
  }

  async cargarHistorial() {
    this.loadingHistorial.set(true);
    try {
      const data = await this.corteService.getHistorial();
      this.historial.set(data);
    } catch {
      // silent
    } finally {
      this.loadingHistorial.set(false);
    }
  }

  abrirConfirmacion() {
    this.mostrarConfirmacion.set(true);
  }

  cerrarConfirmacion() {
    this.mostrarConfirmacion.set(false);
  }

  async confirmarCorte() {
    this.mostrarConfirmacion.set(false);
    this.loadingCorte.set(true);
    this.error.set('');
    try {
      const result = await this.corteService.realizarCorte();
      this.corteExitoso.set(result.corte);
      // Refresh both views
      await Promise.all([this.cargarResumen(), this.cargarHistorial()]);
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al realizar corte de caja.');
    } finally {
      this.loadingCorte.set(false);
    }
  }

  formatMetodoPago(metodo: string): string {
    if (metodo === 'efectivo') return '💵 Efectivo';
    if (metodo.startsWith('stripe_')) return '💳 Tarjeta';
    return metodo;
  }

  formatFecha(fecha: string): string {
    if (!fecha) return '—';
    const d = new Date(fecha);
    return d.toLocaleString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatHora(fecha: string): string {
    if (!fecha) return '—';
    const d = new Date(fecha);
    return d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }

  volverAlCatalogo() {
    this.router.navigate(['/']);
  }
}
