# 05: Redesign — Halaman Reviews (tabel paling lengkap, `DataTable` generik)

**What to build:** Terapkan design system baru ke halaman `/admin/reviews` dan sekaligus update komponen `DataTable` generik. Reviews adalah halaman dengan fitur terlengkap: search + 2 filter + sort dropdown, stats card, sortable header, toggle status, featured toggle, hapus + ConfirmDeleteDialog, pagination. Desain baru mengacu pada prototype yang sudah disetujui di `/admin/reviews/prototype`.

**Blocked by:** 01, 02

**Status:** ready-for-agent

## `DataTable` generik (`components/admin/data-table.tsx`)

Karena `DataTable` dipakai oleh `ReviewTable` dan berpotensi dipakai halaman lain, update-nya berdampak luas. Perubahan:

- Toolbar container: ganti `border border-border shadow-sm` → `AdminCard` atau soft shadow inline, `rounded-3xl`
- Search `AdminInput`: hapus `neo` prop jika ada
- Filter chips: ganti `bg-primary-100 text-primary-900 border border-primary-300` → `bg-primary/8 text-primary-900 border border-primary/20`
- Tabel container: ganti `border border-border shadow-sm` → `AdminTableShell` (atau terapkan style `AdminTableShell` secara manual di sini)
- `thead` row: hapus `font-heading`, ganti dengan `font-body text-[11px] font-bold text-muted-foreground uppercase tracking-wide`
- Table footer: `bg-background/40`, soft shadow, Outfit

## `ReviewStatsCards` (`components/admin/reviews/review-components.tsx`)

- Ganti 4 card KPI dengan `AdminStatCard`
- Warna: Total (biru), Rata-rata Rating (kuning + bintang amber), Tampil (hijau), Disembunyikan (abu)
- Hapus `font-heading` dari nilai KPI

## `ReviewTable` (`components/admin/reviews/review-components.tsx`)

Referensi utama: prototype di `components/admin/reviews/prototype-reviews-page.tsx`.

- Tambah kolom **No.** (kolom pertama, via `AdminTableShell` atau column def manual)
- Kolom `Featured` standalone dihapus dari kolom tersendiri
- Kolom `Aksi`: tombol **Detail** (standalone, `AdminButton`) + `AdminActionMenu` dengan items:
  - "Edit Ulasan" (Pencil)
  - "Sembunyikan" / "Tampilkan" (EyeOff / Eye) — label dinamis sesuai status
  - "Tampilkan di Landing" / "Hapus dari Landing" (Bookmark / BookmarkCheck) — disabled jika bukan PUBLISHED
  - Separator + "Hapus Ulasan" (Trash2, destructive)
- Badge status: `AdminStatusDotBadge` (published = hijau dot, hidden = abu dot)
- Hapus semua `font-heading` dari sel-sel tabel
- Hapus `neo={false}` dari semua `Button` calls dalam `ReviewTable` — ganti dengan `AdminButton`

## Halaman (`app/(admin)/admin/reviews/page.tsx`)

- Header: `AdminPageHeader` dengan slot action untuk tombol Refresh
- Error banner: pola baru
- Pagination custom (prev/next buttons): sesuaikan style → `rounded-xl border border-border/30 bg-card`, Outfit
- `ConfirmDeleteDialog`: tidak ada perubahan logika, hapus `font-heading` dari `DialogTitle` (sudah ditangani tiket 02)
- Hapus `font-heading` dari semua teks di halaman

## Acceptance Criteria

- [ ] `DataTable` toolbar dan container menggunakan soft shadow, `rounded-3xl`, tanpa `border border-border shadow-sm` lama
- [ ] `DataTable` thead menggunakan Outfit, tidak ada `font-heading`
- [ ] `ReviewStatsCards` menggunakan `AdminStatCard` × 4
- [ ] Tabel reviews: kolom No. ada, kolom Featured standalone dihapus, `AdminActionMenu` di kolom aksi dengan semua 4 item + separator
- [ ] Badge status dot-pill di kolom Status
- [ ] Semua fitur interaktif tetap berfungsi: search, filter, sort, toggle status (optimistic), featured toggle, hapus dengan dialog, pagination
- [ ] Tidak ada `font-heading`, `neo-shadow`, atau `neo` prop yang tertinggal di halaman dan komponen reviews
- [ ] TypeScript tidak ada error baru
