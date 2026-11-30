# 10: Redesign — Halaman Dashboard Admin

**What to build:** Terapkan design system baru ke halaman `/admin/dashboard`. Dashboard menggunakan komponen yang paling banyak neo-brutalism saat ini (`StatCard`, `TopProductsCard`, `LowStockCard`, `QuickActions`). Semua komponen ini perlu diganti atau diupdate mengikuti desain yang sudah disetujui melalui prototype dashboard (Pastel Pop + Outfit).

**Blocked by:** 01, 02

**Status:** ready-for-agent

## Referensi desain

Prototype yang sudah disetujui: `components/admin/dashboard/prototype-variants.tsx` → `VariantB` (Pastel Pop).

Poin-poin desain yang disetujui:
- KPI card: **full background pastel** per card (bukan card putih dengan icon pastel) — icon circle gelap di kiri atas, expand icon di kanan atas, value `font-body extrabold text-2xl`, sub-teks + trend badge
- Grafik penjualan: Recharts AreaChart, toggle 7h/30h/3bl, gradient biru
- Bento grid layout: 6 kolom, KPI row + grafik + order terbaru + produk terlaris + stok + complaint
- Semua font: Outfit (tidak ada `font-heading`)

## Halaman (`app/(admin)/admin/dashboard/page.tsx`)

- Hapus seluruh kode prototype gate (`if searchParams.get("prototype") === "1"`) setelah implementasi selesai — atau pertahankan sebagai dev-only tool
- Hapus import `VariantA`, `VariantB`, `VariantC`, `PrototypeSwitcher`
- Header: `AdminPageHeader` dengan tombol Refresh di slot action
- Badge "RoboEdu" di header: ganti `border border-secondary neo-shadow-icon` → tanpa neo-shadow, cukup `bg-accent-yellow text-secondary rounded-full`
- Error state: pola baru `border border-danger/20 bg-danger-bg/60`

## `StatCard` (`components/admin/dashboard/stat-card.tsx`)

Komponen ini sepenuhnya diganti oleh `AdminStatCard` dari tiket 01 yang menggunakan desain KPI baru (full pastel bg, icon circle). `StatCard` lama bisa dihapus setelah tidak ada lagi yang menggunakannya, atau ditandai `@deprecated`.

## `TopProductsCard` (`components/admin/dashboard/top-products-card.tsx`)

- Ganti container dari `border-2 border-border neo-shadow` → `AdminCard` atau soft shadow
- Hapus `neo-shadow-icon` dari icon header dan badge rank
- Rank badge #1: pertahankan `bg-accent-yellow text-secondary` tapi tanpa neo-shadow
- Header icon: ganti `border border-border neo-shadow-icon` → soft shadow atau tanpa shadow
- Progress bar: tetap `bg-primary`, pertahankan
- Hapus `font-heading` dari judul kartu dan nama produk

## `LowStockCard` (`components/admin/dashboard/low-stock-card.tsx`)

- Ganti container dari `border-2 border-border neo-shadow` → `AdminCard` soft shadow
- Hapus `neo-shadow-icon` dari icon header dan badge stok
- Badge stok: ganti `neo-shadow-icon` → tanpa shadow, cukup warna background
- Hapus `font-heading`

## `QuickActions` (`components/admin/dashboard/quick-actions.tsx`)

Ganti card per-item dari neo-brutalism ke warm minimal:
- Dari: `border-2 border-border bg-card neo-shadow neo-shadow-hover`
- Ke: `rounded-2xl bg-card hover:-translate-y-0.5 transition-all` + soft shadow
- Icon box: dari `border border-border neo-shadow-icon` → `rounded-xl` tanpa border tebal
- Hapus `font-heading` dari judul aksi

## Bento Layout Baru

Tambah komponen baru atau update halaman untuk menampilkan:
- **Grafik penjualan** (baru) — Recharts `AreaChart`, data dari `GET /api/admin/reports/sales?from=&to=`, toggle range 7h/30h/3bl
- **Order Terbaru** (baru) — fetch `GET /api/admin/orders?limit=6&sort=newest`, tampil di bento cell 2 kolom
- **Complaint Terbuka** (baru) — data dari `GET /api/admin/complaints?status=open&limit=3`

Ketiga komponen baru ini fetch data mandiri via React Query dengan staleTime 2 menit. Jika fetch gagal, tampilkan empty state sederhana tanpa error yang mengganggu keseluruhan dashboard.

## Acceptance Criteria

- [ ] Dashboard menggunakan bento grid 6 kolom: 6 KPI cards + grafik (4 col) + order terbaru (2 col) + produk terlaris (3 col) + stok menipis (2 col) + complaint open (1 col)
- [ ] KPI cards menggunakan `AdminStatCard` dengan full pastel bg per card
- [ ] Grafik penjualan dengan toggle range berfungsi (data real dari API)
- [ ] Order terbaru menampilkan 6 order terbaru dengan status badge dot-pill
- [ ] `TopProductsCard`, `LowStockCard`, `QuickActions` tidak lagi menggunakan neo-shadow atau border tebal
- [ ] Tidak ada `font-heading` di seluruh dashboard dan komponen terkaitnya
- [ ] Prototype gate dihapus (atau dibungkus NODE_ENV check yang bersih)
- [ ] TypeScript tidak ada error baru
