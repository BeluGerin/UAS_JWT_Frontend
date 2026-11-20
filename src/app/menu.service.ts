import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Menu {
  id: number;
  menu_name: string;
  url_menu: string;
  parent_id: number;
  is_active: number;
  children?: Menu[];
}

const BASE = 'http://localhost/Unit_test';

@Injectable({ providedIn: 'root' })
export class MenuService {
  private http = inject(HttpClient);

  /** Ambil menu dari table_menu, lalu ubah jadi pohon parent → children. */
  getMenus(): Observable<Menu[]> {
    return this.http.get<Menu[]>(`${BASE}/api-menu.php`).pipe(
      map(rows => this.buildTree(rows))
    );
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE}/api-users.php`);
  }

  getBarang(): Observable<any[]> {
    return this.http.get<any[]>(`${BASE}/api-barang.php`);
  }

  saveUser(data: any): Observable<any> {
    return this.http.post<any>(`${BASE}/api-user-action.php`, data);
  }

  saveBarang(data: any): Observable<any> {
    return this.http.post<any>(`${BASE}/api-barang-action.php`, data);
  }

  private buildTree(rows: Menu[]): Menu[] {
    if (!Array.isArray(rows)) return [];

    const items = rows
      .map(r => ({
        ...r,
        id: Number(r.id),
        parent_id: Number(r.parent_id),
        is_active: Number(r.is_active),
      }))
      .filter(r => r.is_active === 1)
      .sort((a, b) => a.id - b.id);

    const byId = new Map<number, Menu>();
    items.forEach(r => byId.set(r.id, { ...r, children: [] }));

    const roots: Menu[] = [];
    byId.forEach(node => {
      if (node.parent_id === 0) {
        roots.push(node);
      } else {
        byId.get(node.parent_id)?.children?.push(node);
      }
    });

    return roots;
  }
}