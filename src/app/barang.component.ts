import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuService } from './menu.service';

const KOSONG = { id: null, nama_barang: '', stok: '', harga: '' };

@Component({
  selector: 'app-barang',
  imports: [FormsModule],
  template: `
    <h2>Data Barang</h2>

    <div class="form-card">
      <h4>{{ isEdit ? 'Edit Barang' : 'Tambah Barang Baru' }}</h4>
      <input placeholder="Nama Barang" [(ngModel)]="form.nama_barang">
      <input type="number" placeholder="Stok" [(ngModel)]="form.stok">
      <input type="number" placeholder="Harga" [(ngModel)]="form.harga">
      <button class="btn-save" (click)="save()">{{ isEdit ? 'Update' : 'Simpan' }}</button>
      @if (isEdit) {
        <button class="btn-cancel" (click)="reset()">Batal</button>
      }
    </div>

    <table class="data-table">
      <thead>
        <tr><th>ID</th><th>Nama Barang</th><th>Stok</th><th>Harga</th><th>Aksi</th></tr>
      </thead>
      <tbody>
        @for (item of list; track item.id) {
          <tr>
            <td>{{ item.id }}</td>
            <td>{{ item.nama_barang }}</td>
            <td>{{ item.stok }}</td>
            <td>Rp {{ item.harga }}</td>
            <td>
              <button class="btn-edit" (click)="edit(item)">Edit</button>
              <button class="btn-delete" (click)="remove(item.id)">Hapus</button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class BarangComponent implements OnInit {
  private api = inject(MenuService);
  list: any[] = [];
  form: any = { ...KOSONG };
  isEdit = false;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.getBarang().subscribe(d => (this.list = d));
  }

  save(): void {
    const action = this.isEdit ? 'edit' : 'add';
    this.api.saveBarang({ ...this.form, action }).subscribe(() => {
      this.load();
      this.reset();
    });
  }

  edit(item: any): void {
    this.form = { ...item };
    this.isEdit = true;
  }

  remove(id: number): void {
    if (confirm('Yakin ingin menghapus barang ini?')) {
      this.api.saveBarang({ id, action: 'delete' }).subscribe(() => this.load());
    }
  }

  reset(): void {
    this.form = { ...KOSONG };
    this.isEdit = false;
  }
}