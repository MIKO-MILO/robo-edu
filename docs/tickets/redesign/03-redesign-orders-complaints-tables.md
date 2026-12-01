# 03: Redesign — Halaman Orders & Complaints (tabel + stats + filter)

**What to build:** Terapkan design system baru (Warm Minimal, Outfit, `AdminTableShell`, `AdminStatCard`, `AdminActionMenu`) ke halaman `/admin/orders` dan `/admin/complaints`. Kedua halaman ini dipilih bersama karena strukturnya mirip: stats grid + filter toolbar + tabel + pagination, dengan 1–2 aksi per baris.

**Blocked by:** 01, 02

**Status:** done (implemented 2026-11-30)

## Implementation Notes

- `/admin/orders`:
  - `app/(admin)/admin/orders/page.tsx` menggunakan `AdminPageHeader` dan error state baru `rounded-2xl border border-danger/20 bg-danger-bg/60 text-danger`.
  - `OrderStatsGrid` diganti dengan 4 `AdminStatCard`: Total Pesanan (`blue`), Menunggu Dibayar (`yellow`), Perlu Diproses (`purple`), Selesai (`green`).
  - `OrderFilters` dibungkus `AdminCard` compact, `AdminInput`, dan pill tab status `rounded-full` Outfit.
  - `OrderTable` menggunakan `AdminTableShell` dengan kolom `No.` otomatis, badge status `AdminStatusDotBadge`, tombol Detail standalone + `AdminActionMenu` ("Edit Status" -> `OrderStatusDialog`), dan slot pagination terintegrasi di footer.
  - `OrderStatusDialog` dibersihkan dari shadow lama.
- `/admin/complaints`:
  - `app/(admin)/admin/complaints/page.tsx` menggunakan `AdminPageHeader` dan error state baru.
  - `ComplaintStatsGrid` diganti dengan 4 `AdminStatCard`: Total Klaim (`blue`), Terbuka (`peach`), Sedang Ditinjau (`yellow`), Terselesaikan (`green`).
  - `ComplaintFilters` dibungkus `AdminCard` compact dengan `AdminInput` dan `AdminSelect`.
  - `ComplaintTable` menggunakan `AdminTableShell` dengan kolom `No.` otomatis, `AdminStatusDotBadge`, tombol Detail standalone + `AdminActionMenu` ("Lihat Detail", "Update Status"), dan slot pagination di footer.
- Verifikasi: `npx tsc --noEmit` clean (0 error); grep untuk `font-heading|neo-shadow|border-[#3D2900]` pada seluruh file orders & complaints = 0 match.

## `/admin/orders`

### Halaman (`app/(admin)/admin/orders/page.tsx`)
- Header menggunakan `AdminPageHeader` dengan slot action kosong (tidak ada tombol tambah di orders)
- Error state menggunakan pola baru: `rounded-2xl border border-danger/20 bg-danger-bg/60`

### `OrderStatsGrid` (`components/admin/orders/order-stats.tsx`)
- Ganti card KPI dengan `AdminStatCard` dari tiket 01
- 4 card: Total Pesanan, Menunggu Dibayar, Perlu Diproses (status `paid`), Selesai
- Warna pastel per card: biru, kuning, hijau, ungu

### `OrderFilters` (`components/admin/orders/order-filters.tsx`)
- Wrapper toolbar: `AdminCard` dengan padding compact
- Search input: `AdminInput` tanpa `neo` prop
- Filter tab status: pill button group (bukan dropdown) — pertahankan pola yang sudah ada tapi sesuaikan style (rounded-full, Outfit)

### `OrderTable` (`components/admin/orders/order-table.tsx`)
- Gunakan `AdminTableShell` sebagai wrapper
- Tambah kolom **No.** di paling kiri
- Header kolom: `font-body text-[11px] font-bold text-muted-foreground uppercase tracking-wide`
- Badge status: ganti `StatusBadge ... neo` dengan `AdminStatusDotBadge`
- Kolom Aksi: tombol **Detail** (standalone) + `AdminActionMenu` dengan item: "Edit Status" (buka `OrderStatusDialog`)
- Hapus semua `font-heading` dari nama order dan total
- `OrderStatusDialog` — tidak ada perubahan logika, hanya sesuaikan button: `neo={false}`

### Pagination
- Ganti pola button pagination manual dengan komponen `Pagination` yang sudah ada, dibungkus di dalam table footer slot `AdminTableShell`

---

## `/admin/complaints`

### Halaman (`app/(admin)/admin/complaints/page.tsx`)
- Header: `AdminPageHeader`
- Error state: pola baru

### `ComplaintStatsGrid` (`components/admin/complaints/complaint-stats.tsx`)
- Ganti dengan `AdminStatCard` × 4: Total, Terbuka, Sedang Ditinjau, Terselesaikan
- Catatan: stats hanya dari halaman saat ini (bukan grand total) — pertahankan behavior yang ada, hanya ganti tampilan

### `ComplaintFilters` (`components/admin/complaints/complaint-filters.tsx`)
- Toolbar: `AdminCard` compact
- Search: `AdminInput` tanpa `neo`
- Filter status: `AdminSelect` tanpa `neo`

### `ComplaintTable` (`components/admin/complaints/complaint-table.tsx`)
- Gunakan `AdminTableShell`
- Tambah kolom **No.**
- Badge status: `AdminStatusDotBadge`
- Kolom Aksi: tombol **Detail** (standalone) + `AdminActionMenu` dengan item: "Lihat Detail", "Update Status"
- Hapus `font-heading` dari thead dan empty state
- Hapus `border-2 border-border` dari container tabel lama
- Hapus `neo` prop dari `StatusBadge` calls

## Acceptance Criteria

- [x] `/admin/orders` menampilkan stats grid dengan 4 `AdminStatCard`
- [x] Tabel orders menggunakan `AdminTableShell`, ada kolom No., badge dot-pill, `AdminActionMenu` di kolom aksi
- [x] `/admin/complaints` menampilkan stats grid dengan 4 `AdminStatCard`
- [x] Tabel complaints menggunakan `AdminTableShell`, ada kolom No., badge dot-pill, `AdminActionMenu` di kolom aksi
- [x] Tidak ada `font-heading`, `neo-shadow`, atau `border-2 border-[#3D2900]` yang tertinggal di kedua halaman dan komponen terkaitnya
- [x] Semua fungsi (filter, search, pagination, update status) tetap berjalan seperti sebelumnya
- [x] TypeScript tidak ada error baru
