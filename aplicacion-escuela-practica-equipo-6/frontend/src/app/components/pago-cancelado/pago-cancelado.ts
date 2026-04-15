import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pago-cancelado',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pago-cancelado.html',
  styleUrl: './pago-cancelado.css'
})
export class PagoCanceladoComponent {
  private router = inject(Router);

  volverAlCarrito() {
    this.router.navigate(['/carrito']);
  }

  volverAlCatalogo() {
    this.router.navigate(['/']);
  }
}
