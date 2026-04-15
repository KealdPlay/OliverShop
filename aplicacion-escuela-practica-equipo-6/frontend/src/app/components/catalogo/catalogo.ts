import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductosService, Producto } from '../../services/productos.service';
import { CarritoService } from '../../services/car.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class CatalogoComponent implements OnInit {
  private productosService = inject(ProductosService);
  private carrito = inject(CarritoService);
  private auth = inject(AuthService);
  private router = inject(Router);

  productos = signal<Producto[]>([]);
  categorias = signal<string[]>([]);
  categoriaSeleccionada = signal<string>('');
  busqueda = signal('');
  loading = signal(true);
  error = signal('');

  readonly userName = this.auth.userName;
  readonly cantidadCarrito = this.carrito.cantidadTotal;
  readonly totalCarrito = this.carrito.total;
  readonly isAdmin = computed(() => this.auth.user()?.rol === 'Administrador');

  readonly productosFiltrados = computed(() => {
    let lista = this.productos();
    const cat = this.categoriaSeleccionada();
    const query = this.busqueda().toLowerCase();

    if (cat) {
      lista = lista.filter(p => p.categoria === cat);
    }
    if (query) {
      lista = lista.filter(p =>
        p.nombre.toLowerCase().includes(query) ||
        p.codigo_barras.includes(query)
      );
    }
    return lista.filter(p => p.activo);
  });

  async ngOnInit() {
    await this.cargarProductos();
  }

  async cargarProductos() {
    this.loading.set(true);
    this.error.set('');
    try {
      const datos = await this.productosService.getProductos();
      this.productos.set(datos);
      const cats = [...new Set(datos.map(p => p.categoria))].sort();
      this.categorias.set(cats);
    } catch (err: any) {
      this.error.set('Error al cargar productos. Verifica que el backend esté corriendo.');
    } finally {
      this.loading.set(false);
    }
  }

  agregarAlCarrito(producto: Producto) {
    this.carrito.agregar(producto);
  }

  irAlCarrito() {
    this.router.navigate(['/carrito']);
  }

  irAAdmin() {
    this.router.navigate(['/admin/productos']);
  }

  irACierre() {
    this.router.navigate(['/admin/cierre']);
  }

  cerrarSesion() {
    this.auth.logout();
  }
}
