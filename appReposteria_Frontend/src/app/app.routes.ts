import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./home/home.page').then((m) => m.HomePage) },
  { path: 'postres', loadChildren: () => import('./postres/postres.routes').then((m) => m.POSTRES_ROUTES) },
  { path: 'clientes', loadChildren: () => import('./clientes/clientes.routes').then((m) => m.CLIENTES_ROUTES) },
  { path: 'avisos', loadChildren: () => import('./avisos/avisos.routes').then((m) => m.AVISOS_ROUTES) },
  { path: 'pedidos', loadChildren: () => import('./pedidos/pedidos.routes').then((m) => m.PEDIDOS_ROUTES) },
  { path: '**', loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage) },
];
