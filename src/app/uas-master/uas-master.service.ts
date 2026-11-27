import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MasterInput, MasterItem } from './uas-master.model';

const API = 'https://localhost:7001/api/master';

@Injectable({ providedIn: 'root' })
export class UasMasterService {
  private http = inject(HttpClient);

  getAll(): Observable<MasterItem[]> {
    return this.http.get<MasterItem[]>(API);
  }

  create(data: MasterInput): Observable<MasterItem> {
    return this.http.post<MasterItem>(API, data);
  }

  update(id: number, data: MasterInput): Observable<MasterItem> {
    return this.http.put<MasterItem>(`${API}/${id}`, data);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${API}/${id}`);
  }

  bulkDelete(ids: number[]): Observable<unknown> {
    return this.http.post(`${API}/bulk-delete`, { ids });
  }
}