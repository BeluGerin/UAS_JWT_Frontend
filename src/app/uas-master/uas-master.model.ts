export interface MasterItem {
  id: number;
  kode: string;
  nama: string;
  kategori: string;
  harga: number;
  ppn: number;
  total: number;
  stok: number;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
}

export interface MasterInput {
  kode: string;
  nama: string;
  kategori: string;
  harga: number;
  stok: number;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
}