import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../auth.service';
import { Menu, MenuService } from '../menu.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-wrapper">
      <!-- HEADER -->
      <nav class="app-header navbar navbar-expand bg-body">
        <div class="container-fluid">
          <ul class="navbar-nav">
            <li class="nav-item">
              <button type="button" class="nav-link btn btn-link" (click)="toggleSidebar()" title="Sembunyikan menu">
                <i class="bi bi-list"></i>
              </button>
            </li>
            <li class="nav-item d-none d-md-block">
              <a class="nav-link" routerLink="/dashboard">Home</a>
            </li>
          </ul>

          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <button type="button" class="nav-link btn btn-link" (click)="toggleTheme()" title="Ganti tema">
                <i class="bi" [class.bi-moon-stars]="!dark()" [class.bi-sun]="dark()"></i>
              </button>
            </li>
            <li class="nav-item">
              <button type="button" class="nav-link btn btn-link" (click)="fullscreen()" title="Layar penuh">
                <i class="bi bi-arrows-fullscreen"></i>
              </button>
            </li>
            <li class="nav-item position-relative">
              <button type="button" class="nav-link btn btn-link" (click)="userOpen.set(!userOpen())">
                <i class="bi bi-person-circle"></i> {{ userName() }}
              </button>
              @if (userOpen()) {
                <div class="dropdown-menu dropdown-menu-end show position-absolute end-0">
                  <button type="button" class="dropdown-item" (click)="logout()">
                    <i class="bi bi-box-arrow-right"></i> Logout
                  </button>
                </div>
              }
            </li>
          </ul>
        </div>
      </nav>

      <!-- SIDEBAR (menu dari table_menu) -->
      <aside class="app-sidebar bg-body-secondary shadow" data-bs-theme="dark">
        <div class="sidebar-brand">
          <a class="brand-link" routerLink="/dashboard">
            <span class="brand-text fw-light">Sidebar Menu</span>
          </a>
        </div>

        <div class="sidebar-wrapper">
          <nav class="mt-2">
            <ul class="nav sidebar-menu flex-column" role="menu">
              @for (menu of menus(); track menu.id) {
                <li class="nav-item" [class.menu-open]="isOpen(menu.id)">
                  @if (menu.children?.length) {
                    <a href="#" class="nav-link" (click)="$event.preventDefault(); toggle(menu.id)">
                      <p>
                        {{ menu.menu_name }}
                        <span class="nav-arrow">{{ isOpen(menu.id) ? '▾' : '▸' }}</span>
                      </p>
                    </a>

                    <ul class="nav nav-treeview">
                      @for (sub of menu.children ?? []; track sub.id) {
                        <li class="nav-item">
                          @if (isNavigable(sub.url_menu)) {
                            <a class="nav-link" [routerLink]="sub.url_menu" routerLinkActive="active">
                              <p>{{ sub.menu_name }}</p>
                            </a>
                          } @else {
                            <a class="nav-link disabled" aria-disabled="true"><p>{{ sub.menu_name }}</p></a>
                          }
                        </li>
                      }
                    </ul>
                  } @else if (isNavigable(menu.url_menu)) {
                    <a class="nav-link" [routerLink]="menu.url_menu" routerLinkActive="active">
                      <p>{{ menu.menu_name }}</p>
                    </a>
                  } @else {
                    <a class="nav-link disabled" aria-disabled="true"><p>{{ menu.menu_name }}</p></a>
                  }
                </li>
              }
            </ul>
          </nav>
        </div>
      </aside>

      <!-- KONTEN -->
      <main class="app-main">
        <div class="app-content pt-3">
          <div class="container-fluid">
            <router-outlet />
          </div>
        </div>
      </main>

      <!-- FOOTER -->
      <footer class="app-footer">
        <div class="float-end d-none d-sm-inline">Tugas Unit Test</div>
        <strong>Belajar Angular &copy; 2026</strong>
      </footer>
    </div>
  `,
})
export class LayoutComponent {
  private menuService = inject(MenuService);
  private auth = inject(AuthService);
  private router = inject(Router);

  menus = signal<Menu[]>([]);
  private open = signal<Set<number>>(new Set());

  dark = signal(false);
  userOpen = signal(false);
  userName = signal('User');

  constructor() {
    this.menuService.getMenus().subscribe(m => this.menus.set(m));
    this.auth.profile().subscribe({
      next: p => this.userName.set(p.name),
      error: () => this.userName.set('User'),
    });
  }

  isNavigable(url: string | null | undefined): boolean {
    return !!url && url !== '#';
  }

  isOpen(id: number): boolean {
    return this.open().has(id);
  }

  toggle(id: number): void {
    this.open.update(s => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  toggleSidebar(): void {
    document.body.classList.toggle('sidebar-collapse');
  }

  toggleTheme(): void {
    this.dark.update(v => !v);
    document.documentElement.setAttribute('data-bs-theme', this.dark() ? 'dark' : 'light');
  }

  fullscreen(): void {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}