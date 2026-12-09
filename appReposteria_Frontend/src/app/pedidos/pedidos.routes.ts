import { Routes } from '@angular/router';

export const PEDIDOS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pedidos-list.page').then((m) => m.PedidosListPage) },
  { path: 'nuevo', loadComponent: () => import('./pedidos-form.page').then((m) => m.PedidosFormPage) },
  { path: ':id/editar', loadComponent: () => import('./pedidos-form.page').then((m) => m.PedidosFormPage) },
];
