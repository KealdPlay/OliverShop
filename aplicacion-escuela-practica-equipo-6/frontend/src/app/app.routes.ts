import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./components/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'registro',
    loadComponent: () => import('./components/registro/registro').then(m => m.RegistroComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./components/catalogo/catalogo').then(m => m.CatalogoComponent)
  },
  {
    path: 'carrito',
    canActivate: [authGuard],
    loadComponent: () => import('./components/carrito/carrito').then(m => m.CarritoComponent)
  },
  {
    path: 'pago-exitoso',
    canActivate: [authGuard],
    loadComponent: () => import('./components/pago-exitoso/pago-exitoso').then(m => m.PagoExitosoComponent)
  },
  {
    path: 'pago-cancelado',
    canActivate: [authGuard],
    loadComponent: () => import('./components/pago-cancelado/pago-cancelado').then(m => m.PagoCanceladoComponent)
  },
  {
    path: 'admin/productos',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./components/admin-productos/admin-productos').then(m => m.AdminProductosComponent)
  },
  {
    path: 'admin/cierre',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./components/cierre-dia/cierre-dia').then(m => m.CierreDiaComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
