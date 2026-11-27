import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlamatService, Wilayah } from '../cascade-dropdown/alamat.service';
import { MasterInput, MasterItem } from './uas-master.model';
import { UasMasterService } from './uas-master.service';

@Component({
  selector: 'app-uas-master',
  imports: [FormsModule, DecimalPipe],
  templateUrl: './uas-master.html',
  styles: [`.sortable { cursor: pointer; user-select: none; }`],
})
export class UasMaster implements OnInit {
  private api = inject(UasMasterService);
  private wilayah = inject(AlamatService);

  // Data tabel
  rows = signal<MasterItem[]>([]);
  pesan = signal('');
  editId = signal<number | null>(null);

  // Filter, sorting, dan pilihan
  q = signal('');
  sortKey = signal<keyof MasterItem>('nama');
  sortDir = signal<'asc' | 'desc'>('asc');
  selected = signal<Set<number>>(new Set());

  // Data cascade
  provinsiList = signal<Wilayah[]>([]);
  kabupatenList = signal<Wilayah[]>([]);
  kecamatanList = signal<Wilayah[]>([]);
  provinsiId: number | null = null;
  kabupatenId: number | null = null;
  kecamatanId: number | null = null;

  // Form
  form: MasterInput = this.kosong();
  readonly PPN = 0.025;

  // Tabel yang sudah difilter dan diurutkan
  view = computed(() => {
    const q = this.q().trim().toLowerCase();
    const key = this.sortKey();
    const dir = this.sortDir() === 'asc' ? 1 : -1;

    return this.rows()
      .filter(r =>
        !q || `${r.kode} ${r.nama} ${r.kategori} ${r.provinsi} ${r.kabupaten} ${r.kecamatan}`
          .toLowerCase().includes(q))
      .sort((a, b) => String(a[key]).localeCompare(String(b[key]), 'id', { numeric: true }) * dir);
  });

  allChecked = computed(() => this.view().length > 0 && this.view().every(r => this.selected().has(r.id)));
  totalPpn = computed(() => this.view().reduce((s, r) => s + r.ppn, 0));
  totalNilai = computed(() => this.view().reduce((s, r) => s + r.total, 0));

  ngOnInit(): void {
    this.load();
    this.wilayah.getProvinsi().subscribe(d => this.provinsiList.set(d));
  }

  load(): void {
    this.api.getAll().subscribe({
      next: d => {
        this.rows.set(d);
        this.selected.set(new Set());
      },
      error: () => this.pesan.set('Gagal mengambil data. Pastikan backend 7001 berjalan.'),
    });
  }

  // ---- Cascade: setiap pilihan mengisi pilihan berikutnya ----
  onProvinsi(id: number | null): void {
    this.provinsiId = id;
    this.kabupatenId = null;
    this.kecamatanId = null;
    this.kabupatenList.set([]);
    this.kecamatanList.set([]);
    this.form.provinsi = this.namaDari(this.provinsiList(), id);
    this.form.kabupaten = '';
    this.form.kecamatan = '';
    if (id) this.wilayah.getKabupaten(id).subscribe(d => this.kabupatenList.set(d));
  }

  onKabupaten(id: number | null): void {
    this.kabupatenId = id;
    this.kecamatanId = null;
    this.kecamatanList.set([]);
    this.form.kabupaten = this.namaDari(this.kabupatenList(), id);
    this.form.kecamatan = '';
    if (id) this.wilayah.getKecamatan(id).subscribe(d => this.kecamatanList.set(d));
  }

  onKecamatan(id: number | null): void {
    this.kecamatanId = id;
    this.form.kecamatan = this.namaDari(this.kecamatanList(), id);
  }

  // ---- CRUD ----
  simpan(): void {
    if (!this.form.kode || !this.form.nama || this.form.harga <= 0 || !this.form.kecamatan) {
      this.pesan.set('Kode, nama, harga (> 0), dan lokasi wajib diisi.');
      return;
    }

    const id = this.editId();
    const req = id === null ? this.api.create(this.form) : this.api.update(id, this.form);

    req.subscribe({
      next: () => {
        this.pesan.set(id === null ? 'Data ditambahkan.' : 'Data diperbarui.');
        this.resetForm();
        this.load();
      },
      error: err => this.pesan.set(err.error?.message ?? 'Gagal menyimpan.'),
    });
  }

  edit(r: MasterItem): void {
    this.editId.set(r.id);
    this.form = {
      kode: r.kode, nama: r.nama, kategori: r.kategori, harga: r.harga,
      stok: r.stok, provinsi: r.provinsi, kabupaten: r.kabupaten, kecamatan: r.kecamatan,
    };

    // Isi ulang dropdown cascade dari nama yang tersimpan
    const prov = this.provinsiList().find(p => p.nama === r.provinsi);
    if (!prov) return;
    this.provinsiId = prov.id;
    this.wilayah.getKabupaten(prov.id).subscribe(kabs => {
      this.kabupatenList.set(kabs);
      const kab = kabs.find(k => k.nama === r.kabupaten);
      if (!kab) return;
      this.kabupatenId = kab.id;
      this.wilayah.getKecamatan(kab.id).subscribe(kecs => {
        this.kecamatanList.set(kecs);
        this.kecamatanId = kecs.find(c => c.nama === r.kecamatan)?.id ?? null;
      });
    });
  }

  hapus(id: number): void {
    if (!confirm('Yakin ingin menghapus data ini?')) return;
    this.api.remove(id).subscribe(() => {
      this.pesan.set('Data dihapus.');
      this.load();
    });
  }

  hapusTerpilih(): void {
    const ids = [...this.selected()];
    if (ids.length === 0) return;
    if (!confirm(`Hapus ${ids.length} data yang dipilih?`)) return;
    this.api.bulkDelete(ids).subscribe(() => {
      this.pesan.set(`${ids.length} data dihapus.`);
      this.load();
    });
  }

  resetForm(): void {
    this.editId.set(null);
    this.form = this.kosong();
    this.provinsiId = null;
    this.kabupatenId = null;
    this.kecamatanId = null;
    this.kabupatenList.set([]);
    this.kecamatanList.set([]);
  }

  // ---- Sorting dan pilihan ----
  sort(key: keyof MasterItem): void {
    if (this.sortKey() === key) {
      this.sortDir.update(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }

  toggle(id: number): void {
    this.selected.update(s => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  toggleAll(checked: boolean): void {
    const ids = this.view().map(r => r.id);
    this.selected.update(s => {
      const n = new Set(s);
      ids.forEach(id => (checked ? n.add(id) : n.delete(id)));
      return n;
    });
  }

  private kosong(): MasterInput {
    return { kode: '', nama: '', kategori: '', harga: 0, stok: 0, provinsi: '', kabupaten: '', kecamatan: '' };
  }

  private namaDari(list: Wilayah[], id: number | null): string {
    return list.find(w => w.id === id)?.nama ?? '';
  }
}