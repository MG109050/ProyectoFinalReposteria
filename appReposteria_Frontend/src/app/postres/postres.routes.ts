import { Routes } from '@angular/router';

export const POSTRES_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./postres-list.page').then((m) => m.PostresListPage) },
  { path: 'nuevo', loadComponent: () => import('./postres-form.page').then((m) => m.PostresFormPage) },
  { path: ':id/editar', loadComponent: () => import('./postres-form.page').then((m) => m.PostresFormPage) },
];
