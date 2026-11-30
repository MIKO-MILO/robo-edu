# 04: Redesign — Halaman Customers (tabel kompleks + mobile card + export CSV)

**What to build:** Terapkan design system baru ke halaman `/admin/customers`. Halaman ini adalah yang paling kompleks secara layout karena punya tabel desktop 8 kolom + card layout mobile, 3 badge per baris, stats card clickable, dan tombol Export CSV.

**Blocked by:** 01, 02

**Status:** ready-for-agent

## Halaman (`app/(admin)/admin/customers/page.tsx`)

- Header: `AdminPageHeader` dengan tombol Export CSV di slot `action`
- Tombol Export: `AdminButton` (tanpa neo), ikon `Download`, loading state dengan `Loader2`
- Error state: pola baru `border border-danger/20 bg-danger-bg/60`

## `CustomerStatsGrid` (`components/admin/customers/customer-stats.tsx`)

- Ganti `CustomerKpiCard` lama dengan `AdminStatCard` × 4
- 4 card: Total Pelanggan, Member Plus Aktif, Pengajuan Pending, Pelanggan Nonaktif
- Card Member Plus dan Pengajuan Pending tetap clickable (filter membership) — pertahankan `onClick` prop di `AdminStatCard`
- Hapus komentar "border neo-brutalist" dari JSDoc `customer-kpi-card.tsx`

## `CustomerFilters` (`components/admin/customers/customer-filters.tsx`)

- Toolbar: `AdminCard` compact
- Search: `AdminInput` tanpa `neo`
- Filter tab membership: pill button group, Outfit, `rounded-full`
- Filter status: `AdminSelect`
- Hapus semua `font-heading` dari label filter tab

## `CustomerTable` — Desktop (`components/admin/customers/customer-table.tsx`)

- Gunakan `AdminTableShell` sebagai wrapper
- Tambah kolom **No.** di paling kiri (total 9 kolom)
- Header: Outfit, tracking-wide, hapus `font-heading`
- Avatar inisial: tetap `rounded-full`, warna `bg-primary/10 text-primary` — tidak berubah
- Badge per baris: ganti semua `StatusBadge ... neo` dengan `AdminStatusDotBadge` (membership, status akun, last order status)
- Kolom Aksi: tombol **Detail** (standalone) + `AdminActionMenu` dengan item: "Lihat Profil", "Nonaktifkan Akun"
- Hapus `font-heading` dari nama customer, total belanja, dan semua teks lain

## `CustomerTable` — Mobile Card Layout

- Card wrapper: `rounded-3xl` + soft shadow (ganti `border-2 border-border shadow-xs`)
- Judul nama: `font-body font-bold` (hapus `font-heading`)
- Badges tetap ada, ganti dengan `AdminStatusDotBadge`
- Tombol Detail: `AdminButton`
- Label section ("Total Belanja", "Pesanan Terakhir"): hapus `font-heading uppercase tracking-wider`, ganti dengan `font-body text-[10px] text-muted-foreground`

## Pagination & Count Info

- Count info "Menampilkan N dari M pelanggan" tetap ada, Outfit
- `Pagination` komponen tetap, dibungkus di dalam table footer `AdminTableShell`

## Acceptance Criteria

- [ ] `/admin/customers` menampilkan `AdminStatCard` × 4 yang masih clickable untuk filter
- [ ] Tabel desktop menggunakan `AdminTableShell`, kolom No. ditambahkan, semua badge dot-pill
- [ ] Mobile card layout: `rounded-3xl` soft shadow, tanpa `border-2 border-border`, badge dot-pill
- [ ] Export CSV tetap berfungsi (download file, nama file tanggal, BOM UTF-8)
- [ ] `AdminActionMenu` di kolom aksi dengan item Lihat Profil dan Nonaktifkan Akun
- [ ] Tidak ada `font-heading`, `neo-shadow`, atau `border-2` di komponen customers dan halaman
- [ ] TypeScript tidak ada error baru
