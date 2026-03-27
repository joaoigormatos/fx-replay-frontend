import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'trades', pathMatch: 'full' },
  { path: 'trades', loadComponent: () => import('./pages/trade-list/trade-list').then(m => m.TradeList) },
  { path: 'trades/new', loadComponent: () => import('./pages/trade-new/trade-new').then(m => m.TradeNew) },
  { path: 'trades/:id', loadComponent: () => import('./pages/trade-detail/trade-detail').then(m => m.TradeDetail) },
];
