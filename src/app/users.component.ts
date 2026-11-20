import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService } from './menu.service';

const KOSONG = { id: null, name: '', email: '', role: '' };

@Component({
  selector: 'app-users',
  imports: [FormsModule],
  template: `
    <h2>User Management</h2>

    <div class="form-card">
      <h4>{{ isEdit ? 'Edit User' : 'Tambah User Baru' }}</h4>
      <input placeholder="Nama" [(ngModel)]="form.name">
      <input type="email" placeholder="Email" [(ngModel)]="form.email">
      <input placeholder="Role" [(ngModel)]="form.role">
      <button class="btn-save" (click)="save()">{{ isEdit ? 'Update' : 'Simpan' }}</button>
      @if (isEdit) {
        <button class="btn-cancel" (click)="reset()">Batal</button>
      }
    </div>

    <table class="data-table">
      <thead>
        <tr><th>ID</th><th>Nama</th><th>Email</th><th>Role</th><th>Aksi</th></tr>
      </thead>
      <tbody>
        @for (u of list; track u.id) {
          <tr>
            <td>{{ u.id }}</td>
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.role }}</td>
            <td>
              <button class="btn-edit" (click)="edit(u)">Edit</button>
              <button class="btn-delete" (click)="remove(u.id)">Hapus</button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UsersComponent implements OnInit {
  private api = inject(MenuService);
  list: any[] = [];
  form: any = { ...KOSONG };
  isEdit = false;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getUsers().subscribe(d => (this.list = d));
  }

  save(): void {
    const action = this.isEdit ? 'edit' : 'add';
    this.api.saveUser({ ...this.form, action }).subscribe(() => {
      this.load();
      this.reset();
    });
  }

  edit(u: any): void {
    this.form = { ...u };
    this.isEdit = true;
  }

  remove(id: number): void {
    if (confirm('Yakin ingin menghapus user ini?')) {
      this.api.saveUser({ id, action: 'delete' }).subscribe(() => this.load());
    }
  }

  reset(): void {
    this.form = { ...KOSONG };
    this.isEdit = false;
  }
}