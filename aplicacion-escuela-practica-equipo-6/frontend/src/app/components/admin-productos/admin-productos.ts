import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductosService, Producto } from '../../services/productos.service';

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-productos.html',
  styleUrl: './admin-productos.css'
})
export class AdminProductosComponent implements OnInit {
  private productosService = inject(ProductosService);
  private router = inject(Router);

  productos = signal<Producto[]>([]);
  loading = signal(false);
  loadingLista = signal(true);
  error = signal('');
  exito = signal('');

  form = {
    nombre: '',
    codigo_barras: '',
    precio: null as number | null,
    stock: null as number | null,
    categoria: ''
  };

  async ngOnInit() {
    await this.cargarProductos();
  }

  async cargarProductos() {
    this.loadingLista.set(true);
    try {
      const datos = await this.productosService.getProductos(true);
      this.productos.set(datos);
    } catch {
      // silently fail on list load
    } finally {
      this.loadingLista.set(false);
    }
  }

  async agregarProducto() {
    const { nombre, codigo_barras, precio, stock, categoria } = this.form;
    if (!nombre || !codigo_barras || precio === null || stock === null || !categoria) {
      this.error.set('Todos los campos son obligatorios.');
      return;
    }
    if (Number(precio) <= 0) {
      this.error.set('El precio debe ser mayor a 0.');
      return;
    }
    if (Number(stock) <= 0) {
      this.error.set('El stock inicial debe ser de al menos 1 unidad.');
      return;
    }

    this.error.set('');
    this.exito.set('');
    this.loading.set(true);

    try {
      await this.productosService.crearProducto({
        nombre,
        codigo_barras,
        precio: Number(precio),
        stock: Number(stock),
        categoria
      });
      this.exito.set(`Producto "${nombre}" agregado exitosamente.`);
      this.form = { nombre: '', codigo_barras: '', precio: null, stock: null, categoria: '' };
      await this.cargarProductos();
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al crear el producto.');
    } finally {
      this.loading.set(false);
    }
  }

  volverAlCatalogo() {
    this.router.navigate(['/']);
  }

  async sumarStock(p: Producto) {
    const cantStr = prompt(`¿Cuánto stock desea añadir a ${p.nombre}?`);
    if (!cantStr) return;
    
    const cantidad = parseInt(cantStr, 10);
    if (isNaN(cantidad) || cantidad <= 0) {
      alert('La cantidad a añadir debe ser mayor a 0.');
      return;
    }

    const nuevoStock = p.stock + cantidad;
    
    this.loading.set(true);
    this.error.set('');
    this.exito.set('');
    
    try {
      await this.productosService.actualizarProducto(p.id_producto, { stock: nuevoStock });
      this.exito.set(`Se añadieron ${cantidad} unidades al stock de ${p.nombre}.`);
      await this.cargarProductos();
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al actualizar el stock.');
    } finally {
      this.loading.set(false);
    }
  }

  async toggleEstado(p: Producto) {
    this.loading.set(true);
    this.error.set('');
    this.exito.set('');

    try {
      const nuevoEstado = !p.activo;
      await this.productosService.actualizarProducto(p.id_producto, { activo: nuevoEstado });
      this.exito.set(`Producto "${p.nombre}" ha sido ${nuevoEstado ? 'activado' : 'desactivado'}.`);
      await this.cargarProductos();
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al cambiar el estado del producto.');
    } finally {
      this.loading.set(false);
    }
  }
}

