# 08: Redesign — Halaman Refunds

**What to build:** Terapkan design system baru ke halaman `/admin/refunds`. Halaman ini memiliki tabel inline (tidak pakai komponen Table terpisah) yang perlu dimigrasi ke `AdminTableShell`, plus filter dan badge status.

**Blocked by:** 01, 02

**Status:** ready-for-agent

## Halaman (`app/(admin)/admin/refunds/page.tsx`)

Halaman ini tidak memiliki komponen tabel terpisah — tabel dirender inline di dalam page. Dalam tiket ini:
1. Ekstrak tabel ke komponen `RefundTable` di `components/admin/refunds/refund-table.tsx`
2. Terapkan `AdminTableShell` ke komponen baru tersebut

### Header
- Ganti dengan `AdminPageHeader`
- Judul: "Daftar Refund", sub-judul: "Riwayat semua pengajuan refund lintas order"

### Filter Toolbar
- Jika sudah ada filter, bungkus dengan `AdminCard`
- Filter status: `AdminSelect`
- Pagination: tetap fungsional, dibungkus di table footer `AdminTableShell`

### `RefundTable` (komponen baru)
- Gunakan `AdminTableShell`
- Kolom: **No.**, No. Order, Customer, Nominal, Metode, Status, Tanggal, Aksi
- Badge status refund: `AdminStatusDotBadge` (PENDING = kuning, SUCCESS = hijau, FAILED = merah)
- Badge metode (Otomatis/Manual): `AdminStatusDotBadge` atau inline pill sederhana
- Kolom Aksi: `AdminActionMenu` dengan item:
  - "Lihat Order" (ExternalLink — navigate ke `/admin/orders/[orderId]`)
  - "Upload Bukti Transfer" (Upload) — hanya tampil jika method=MANUAL dan proof_url null
- Hapus `font-heading` dari semua teks
- Hapus `border-2 border-border` dari container tabel lama
- Hapus `neo` prop dari `StatusBadge` di tabel refund

### Error state
- Pola baru: `border border-danger/20 bg-danger-bg/60`

## Acceptance Criteria

- [ ] Komponen `RefundTable` baru di `components/admin/refunds/refund-table.tsx` menggunakan `AdminTableShell`
- [ ] Kolom No. ditambahkan
- [ ] Badge status dot-pill untuk status refund dan metode
- [ ] `AdminActionMenu` dengan item Lihat Order dan Upload Bukti (kondisional)
- [ ] Halaman `/admin/refunds` memanggil `RefundTable` baru — tabel tidak lagi inline di page
- [ ] Tidak ada `font-heading`, `neo-shadow`, `border-2 border-border` di halaman dan komponen refund
- [ ] TypeScript tidak ada error baru
