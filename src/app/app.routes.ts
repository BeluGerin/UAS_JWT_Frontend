import { Routes } from '@angular/router';
import { LoginComponent } from './login.component';
import { authGuard } from './auth.guard';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './dashboard.component';
import { UsersComponent } from './users.component';
import { BarangComponent } from './barang.component';
import { MasterDetailComponent } from './master-detail.component';
import { CascadeDropdown } from './cascade-dropdown/cascade-dropdown';
import { UasMaster } from './uas-master/uas-master';
import { TransaksiPage } from './transaksi/transaksi';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'barang', component: BarangComponent },
      { path: 'master-detail', component: MasterDetailComponent },
      { path: 'cascade', component: CascadeDropdown },
      { path: 'uas-master', component: UasMaster },
      { path: 'transaksi', component: TransaksiPage },
    ],
  },
  { path: '**', redirectTo: 'login' },
];