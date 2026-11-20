import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuService } from './menu.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <h3 class="mb-3">Dashboard</h3>

    <div class="row">
      <div class="col-lg-4 col-6">
        <div class="small-box text-bg-primary">
          <div class="inner">
            <h3>{{ totalUsers() }}</h3>
            <p>Pengguna</p>
          </div>
          <a routerLink="/users" class="small-box-footer link-light link-underline-opacity-0">
            Lihat detail &rarr;
          </a>
        </div>
      </div>

      <div class="col-lg-4 col-6">
        <div class="small-box text-bg-success">
          <div class="inner">
            <h3>{{ totalBarang() }}</h3>
            <p>Data Barang</p>
          </div>
          <a routerLink="/barang" class="small-box-footer link-light link-underline-opacity-0">
            Lihat detail &rarr;
          </a>
        </div>
      </div>

      <div class="col-lg-4 col-6">
        <div class="small-box text-bg-warning">
          <div class="inner">
            <h3>{{ totalMenu() }}</h3>
            <p>Menu Aktif</p>
          </div>
          <a routerLink="/master-detail" class="small-box-footer link-dark link-underline-opacity-0">
            Lihat detail &rarr;
          </a>
        </div>
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-body">
        Selamat datang di sistem manajemen aplikasi Anda!
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private api = inject(MenuService);

  totalUsers = signal(0);
  totalBarang = signal(0);
  totalMenu = signal(0);

  ngOnInit(): void {
    this.api.getUsers().subscribe(d => this.totalUsers.set(Array.isArray(d) ? d.length : 0));
    this.api.getBarang().subscribe(d => this.totalBarang.set(Array.isArray(d) ? d.length : 0));
    this.api.getMenus().subscribe(tree =>
      this.totalMenu.set(tree.reduce((n, m) => n + 1 + (m.children?.length ?? 0), 0))
    );
  }
}