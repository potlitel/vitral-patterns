import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home-page').then((module) => module.HomePage),
  },
  {
    path: 'guia',
    loadComponent: () => import('./pages/guide-page').then((module) => module.GuidePage),
  },
  {
    path: 'patterns',
    loadComponent: () =>
      import('./pages/patterns-catalog-page').then((module) => module.PatternsCatalogPage),
  },
  {
    path: 'patterns/:id',
    loadComponent: () =>
      import('./pages/pattern-detail-page').then((module) => module.PatternDetailPage),
  },
  {
    path: 'laboratorio',
    loadComponent: () => import('./pages/lab-page').then((module) => module.LabPage),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found-page').then((module) => module.NotFoundPage),
  },
];
