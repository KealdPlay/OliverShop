import { Injectable, signal, computed, effect } from '@angular/core';

export interface ItemCarrito {
  id_producto: number;
  nombre: string;
  precio: number;
  cantidad: number;
  stock?: number;
}

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private _items = signal<ItemCarrito[]>(
    JSON.parse(localStorage.getItem('ticket_venta') || '[]')
  );

  readonly items = this._items.asReadonly();

  readonly total = computed(() =>
    Number(this._items().reduce((acc, item) => acc + item.precio * item.cantidad, 0).toFixed(2))
  );

  readonly subtotal = computed(() =>
    Number((this.total() / 1.16).toFixed(2))
  );

  readonly iva = computed(() =>
    Number((this.total() - this.subtotal()).toFixed(2))
  );

  readonly cantidadTotal = computed(() =>
    this._items().reduce((acc, item) => acc + item.cantidad, 0)
  );

  readonly vacio = computed(() => this._items().length === 0);

  constructor() {
    effect(() => {
      localStorage.setItem('ticket_venta', JSON.stringify(this._items()));
    });
  }

  agregar(producto: { id_producto: number; nombre: string; precio: number; stock: number }): void {
    const items = [...this._items()];
    const idx = items.findIndex(i => i.id_producto === producto.id_producto);

    if (idx >= 0) {
      if (items[idx].cantidad < producto.stock) {
        items[idx] = { ...items[idx], cantidad: items[idx].cantidad + 1, stock: producto.stock };
      } else {
        alert('No hay suficiente stock disponible para agregar más unidades.');
      }
    } else {
      if (producto.stock > 0) {
        items.push({
          id_producto: producto.id_producto,
          nombre: producto.nombre,
          precio: Number(producto.precio),
          cantidad: 1,
          stock: producto.stock
        });
      } else {
        alert('Este producto no tiene stock disponible.');
      }
    }

    this._items.set(items);
  }

  actualizarCantidad(id_producto: number, cantidad: number): void {
    if (cantidad <= 0) {
      this.eliminar(id_producto);
      return;
    }
    const items = this._items().map(item => {
      if (item.id_producto === id_producto) {
        if (item.stock !== undefined && cantidad > item.stock) {
          alert('No puedes agregar más unidades que las disponibles en stock.');
          return item;
        }
        return { ...item, cantidad };
      }
      return item;
    });
    this._items.set(items);
  }

  eliminar(id_producto: number): void {
    this._items.set(this._items().filter(i => i.id_producto !== id_producto));
  }

  vaciar(): void {
    this._items.set([]);
  }
}
