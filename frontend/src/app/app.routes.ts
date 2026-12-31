import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Cars } from './pages/cars/cars';
import { CarDetail } from './pages/car-detail/car-detail';
import { Account } from './pages/account/account'
import { Admin } from './pages/admin/admin';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'cars', component: Cars },
  { path: 'cars/:id', component: CarDetail },
  { path: 'account', component: Account },
  { path: 'admin', component: Admin },
  { path: '**', redirectTo: '' },
];