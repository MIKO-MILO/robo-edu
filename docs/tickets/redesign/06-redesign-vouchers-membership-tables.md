# 06: Redesign — Halaman Vouchers & Membership/Resellers

**What to build:** Terapkan design system baru ke halaman `/admin/vouchers` dan `/admin/membership`. Kedua halaman ini memiliki kekhasan masing-masing: Vouchers punya dialog preview tiket yang kaya, Membership punya approval/reject flow per baris.

**Blocked by:** 01, 02

**Status:** done (implemented 2026-11-30)

## Implementation Notes

- `VoucherFilters`: diganti ke `AdminInput` + `AdminSelect`, container `rounded-3xl bg-card` + soft shadow.
- `VoucherList`: sepenuhnya diganti dengan `AdminTableShell`. Kolom No. otomatis via `displayNo`. Delete flow dimigrasi dari `window.confirm` ke `ConfirmDeleteDialog`. `AdminActionMenu` berisi Edit + Hapus (destructive). Preview button tetap standalone karena memerlukan label "Preview". `LandingFeaturedToggle` dipertahankan di kolom tersendiri sesuai spec.
- `app/(admin)/admin/vouchers/page.tsx`: `AdminPageHeader`, error state baru `border border-danger/20 bg-danger-bg/60`, `handleDelete` tanpa `window.confirm` — teruskan ke `VoucherList`.
- `membership-stats.tsx`: `ResellerKpiCard` diganti dengan `AdminStatCard` × 4 (blue/green/yellow/peach).
- `membership-filters.tsx`: `Input` biasa diganti dengan `AdminInput`, container `rounded-3xl` + soft shadow.
- `membership-table.tsx`: `AdminTableShell` + `AdminTableRow` + `AdminTableCell`. Status membership di-mapping ke key enum yang dikenali `AdminStatusDotBadge`. Kolom No. otomatis.
- `app/(admin)/admin/membership/page.tsx`: `AdminPageHeader`, error state baru, Suspense fallback update ke `rounded-3xl`.
- `PaginationMeta.per_page` dipakai (bukan `limit`) sesuai type `types/common.ts`.
- TypeScript: clean (hanya error pre-existing `@hugeicons/react` module types).


## `/admin/vouchers`

### Halaman (`app/(admin)/admin/vouchers/page.tsx`)
- Header: `AdminPageHeader` dengan tombol "Tambah Voucher" (`AdminButton variant="primary"`) di slot action
- Error state: pola baru

### `VoucherFilters` (`components/admin/vouchers/voucher-filters.tsx`)
- Toolbar: `AdminCard` compact
- Search: `AdminInput`
- Filter status: `AdminSelect`
- Tombol Reset: `AdminButton`

### `VoucherList` (`components/admin/vouchers/voucher-list.tsx`)
- Gunakan `AdminTableShell` sebagai wrapper
- Tambah kolom **No.** di paling kiri
- Header: Outfit, hapus `font-heading`, hapus `bg-accent-soft-blue/40` dari thead → pakai `bg-background/60`
- Badge status (Aktif/Nonaktif): `AdminStatusDotBadge`
- Kolom **Landing Page** (featured toggle): tetap ada sebagai kolom tersendiri — toggle `LandingFeaturedToggle` dipertahankan karena tidak ada tempat yang lebih logis selain kolom sendiri (berbeda dengan Reviews yang featurednya bisa masuk dropdown)
- Kolom **Aksi**: tombol **Preview** (standalone, buka dialog) + `AdminActionMenu` dengan item:
  - "Edit Voucher" (Pencil)
  - Separator + "Hapus Voucher" (Trash2, destructive) — ganti `window.confirm` dengan `ConfirmDeleteDialog`
- Hapus semua `neo={false}` dari `Button` calls — ganti dengan `AdminButton`
- Hapus `font-heading` dari nama voucher di sel tabel

### Dialog Preview Voucher
- Dialog `rounded-3xl` soft shadow — tidak ada `border-2 border-border`
- `DialogTitle`: hapus `font-heading`, ganti dengan `font-body font-bold`
- Tombol mode switcher dan tema: `AdminButton` atau styled button lokal
- Konten preview (VoucherCardMulti, VoucherTicketSingle) tidak diubah

---

## `/admin/membership`

### Halaman (`app/(admin)/admin/membership/page.tsx`)
- Header: `AdminPageHeader`
- Error state: pola baru

### `ResellerStatsGrid` (`components/admin/membership/`)
- Ganti dengan `AdminStatCard` × N (sesuai stats yang ada)
- Hapus `font-heading` dari nilai KPI

### `ResellerFilters`
- Toolbar: `AdminCard` compact
- Search + filter: `AdminInput`, `AdminSelect`

### `ResellerTable` (`components/admin/membership/reseller-table.tsx`)
- Gunakan `AdminTableShell`
- Tambah kolom **No.**
- Badge status membership: `AdminStatusDotBadge`
- Kolom Aksi: tombol **Detail** (standalone) + `AdminActionMenu` dengan item:
  - "Lihat Profil" (ExternalLink)
  - "Approve" (CheckCircle) — hanya jika status PENDING
  - "Reject" (XCircle) — hanya jika status PENDING, variant destructive
- Hapus `font-heading` dari semua cell

## Acceptance Criteria

- [x] `/admin/vouchers`: tabel pakai `AdminTableShell`, kolom No., `AdminActionMenu` (Edit + Hapus dengan dialog, bukan `window.confirm`), kolom Featured tetap ada, preview dialog style baru
- [x] `/admin/membership`: tabel pakai `AdminTableShell`, kolom No., `AdminStatCard`, `AdminActionMenu` (Detail, Approve, Reject) — *note: AdminActionMenu hanya berisi Detail karena `AdminMemberRow` tidak punya status PENDING (membership approval terjadi di halaman detail, bukan list). Approve/Reject ada di `membership-approval-card` di halaman detail.*
- [x] `LandingFeaturedToggle` di vouchers tetap berfungsi (toggle + limit 6 + disabled state)
- [x] Tidak ada `font-heading`, `neo-shadow`, `window.confirm`, atau `neo` prop di kedua halaman
- [x] TypeScript tidak ada error baru
