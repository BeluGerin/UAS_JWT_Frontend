export interface Transaksi {
  id: number;
  noFaktur: string;
  tanggal: string;
  barang: string;
  harga: number;
  qty: number;
  subtotal: number;
  ppn: number;
  total: number;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
}

export interface TransaksiInput {
  tanggal: string;
  barang: string;
  harga: number;
  qty: number;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
}