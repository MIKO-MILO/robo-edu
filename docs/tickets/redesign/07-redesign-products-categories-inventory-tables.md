# 07: Redesign — Halaman Products, Categories, Product Types & Inventory

**What to build:** Terapkan design system baru ke empat halaman yang memiliki tabel daftar item katalog: Products, Categories, Product Types, dan Inventory. Semua memiliki pola serupa (header + filter + tabel + pagination) sehingga dikelompokkan dalam satu tiket.

**Blocked by:** 01, 02

**Status:** ready-for-agent

## `/admin/products`

### Halaman (`app/(admin)/admin/products/page.tsx`)
- Header: `AdminPageHeader` dengan tombol "Tambah Produk" (`AdminButton variant="primary"`) di slot action
- Error state: pola baru (hapus `border-2 border-[#3D2900] neo-shadow`)

### `ProductFilters` (`components/admin/products/product-filters.tsx`)
- Toolbar: `AdminCard` compact
- Search: `AdminInput`; filter kategori + tipe + status: `AdminSelect`

### `ProductTable` (`components/admin/products/product-table.tsx`)
- Gunakan `AdminTableShell`
- Tambah kolom **No.**
- Badge status produk: `AdminStatusDotBadge` (ACTIVE/DRAFT/INACTIVE/OUT_OF_STOCK)
- Kolom Aksi: tombol **Edit** (standalone, `AdminButton`) + `AdminActionMenu` dengan item:
  - "Edit Produk" (Pencil)
  - "Ubah Status" — submenu atau item dinamis sesuai status saat ini
  - Separator + "Hapus Produk" (Trash2, destructive) — via `ConfirmModal` yang sudah ada
- Hapus `font-heading` dari nama produk, harga, dsb

---

## `/admin/categories`

### Halaman (`app/(admin)/admin/categories/page.tsx`)
- Header: `AdminPageHeader` dengan tombol "Tambah Kategori" di slot action
- Error state: pola baru

### `CategoryTable` (`components/admin/categories/category-table.tsx`)
- Gunakan `AdminTableShell`
- Tambah kolom **No.**
- Badge status (Aktif/Nonaktif): `AdminStatusDotBadge`
- Kolom Aksi: `AdminActionMenu` dengan item:
  - "Edit Kategori" (Pencil)
  - "Aktifkan" / "Nonaktifkan" (ToggleLeft / ToggleRight) — sesuai status saat ini
  - Separator + "Hapus" (Trash2, destructive) — via `ConfirmDeleteDialog`
- Hapus `font-heading` dari nama kategori di sel tabel dan heading card section `category-form.tsx`
- Hapus `border-2 border-[#3D2900]` dari halaman edit kategori

---

## `/admin/product-types`

### Halaman + Tabel (`app/(admin)/admin/product-types/`)
- Pola identik dengan categories
- Header: `AdminPageHeader` dengan tombol Tambah
- Tabel: `AdminTableShell`, kolom No., badge status dot-pill, `AdminActionMenu` (Edit, Hapus)
- Hapus `border-2 border-[#3D2900]` dari halaman create dan edit

---

## `/admin/inventory`

### Halaman (`app/(admin)/admin/inventory/page.tsx`)
- Header: `AdminPageHeader`
- Error state: pola baru (hapus `border-2 border-[#3D2900] neo-shadow`)

### `LowStockBanner` (`components/admin/inventory/`)
- Ganti dengan `AdminCard` yang menggunakan background `bg-danger-bg/30` dan border `border-danger/20`
- Hapus `neo-shadow-icon` dari badge stok

### `InventoryFilters`
- Toolbar: `AdminCard` compact; `AdminInput` + `AdminSelect`

### `InventoryTable` (`components/admin/inventory/inventory-table.tsx`)
- Gunakan `AdminTableShell`
- Tambah kolom **No.**
- Badge stok level: `AdminStatusDotBadge` (normal = hijau, low = kuning, critical = merah)
- Kolom Aksi: `AdminActionMenu` dengan item:
  - "Adjust Stok" (buka `StockAdjustDialog`)
  - "Edit Varian" (Pencil, navigate ke edit produk)
- `StockAdjustDialog`: tidak ada perubahan logika, hanya sesuaikan button: `AdminButton`

## Acceptance Criteria

- [ ] `/admin/products`: `AdminTableShell`, kolom No., badge dot-pill, `AdminActionMenu` (Edit, Ubah Status, Hapus dengan dialog)
- [ ] `/admin/categories` dan `/admin/product-types`: `AdminTableShell`, kolom No., badge dot-pill, `AdminActionMenu`
- [ ] `/admin/inventory`: `AdminTableShell`, kolom No., `LowStockBanner` tanpa neo-shadow, `AdminActionMenu` (Adjust Stok)
- [ ] Halaman create dan edit untuk categories dan product-types: hapus `border-2 border-[#3D2900]` dari error state dan tombol
- [ ] Tidak ada `font-heading`, `neo-shadow`, atau `border-2 border-[#3D2900]` di keempat halaman dan komponen terkait
- [ ] TypeScript tidak ada error baru
