import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaksi, TransaksiInput } from './transaksi.model';

const API = 'https://localhost:7001/api/transaksi';

@Injectable({ providedIn: 'root' })
export class TransaksiService {
  private http = inject(HttpClient);

  getAll(): Observable<Transaksi[]> {
    return this.http.get<Transaksi[]>(API);
  }

  create(data: TransaksiInput): Observable<Transaksi> {
    return this.http.post<Transaksi>(API, data);
  }

  update(id: number, data: TransaksiInput): Observable<Transaksi> {
    return this.http.put<Transaksi>(`${API}/${id}`, data);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${API}/${id}`);
  }

  bulkDelete(ids: number[]): Observable<unknown> {
    return this.http.post(`${API}/bulk-delete`, { ids });
  }
}