# 01: Foundation — Atomic Admin UI Components & Design Token Cleanup

**What to build:** Buat lapisan komponen atom admin yang baru dan bersihkan token desain agar seluruh admin panel konsisten menggunakan style Warm Minimal (font Outfit, soft shadow, rounded-3xl, tanpa neo-brutalism). Tiket ini adalah blockers utama semua tiket redesign selanjutnya.

**Blocked by:** None (can start immediately)

**Status:** done (implemented 2026-11-30)

## Implementation Notes

- `globals.css`: semua 8 sidebar vars (`:root`) diganti hex selaras token proyek — `--sidebar: #F3EFE4`, `--sidebar-foreground: #3D2900`, `--sidebar-primary: #2483D0`, `--sidebar-accent: #ECEAE6`, `--sidebar-border: #3D2900`, `--sidebar-ring: #2483D0`. Blok `.dark` sengaja dibiarkan oklch (dark mode belum dipakai).
- `components/admin/ui/` dibuat dengan 7 komponen + `index.ts` (barrel export).
- `AdminButton` = `forwardRef` wrapper `Button` dengan default `neo={false}`; `Button` asli tidak diubah.
- `AdminActionMenu` memakai `render=` prop Base UI (bukan `asChild`); label section "Aksi" sebagai `<div>` biasa.
- `AdminTableShell` generik (`<T>`) dengan `renderRow(row, displayNo)`, kolom `No.` otomatis (`(page - 1) * pageSize + idx + 1`), skeleton, empty state `Inbox`, footer slot, plus helper `AdminTableRow`/`AdminTableCell`.
- `AdminStatusDotBadge` men-cover semua enum status (Product, Order, Payment, Membership, Review, Complaint, Shipment, EmailLog) + fallback muted untuk status tak dikenal.
- Cleanup call site `neo`: dicek via grep — `neo={false}` di `voucher-form.tsx` dan `complaint-action-panel.tsx` ternyata dipasang pada `Button`/`StatusBadge`, bukan `AdminInput`/`AdminTextarea`, jadi tidak ada call site form yang perlu diubah. Variant `neo` dihapus dari CVA kedua form component.
- Verifikasi: `npx tsc --noEmit` clean; grep `font-heading|neo-shadow|shadow-xs|border-2` di `components/admin/ui/` = 0 match; `StatusBadge` dan `StatCard` lama tidak tersentuh.


## A. Design Token Cleanup (`globals.css`)

Perbaiki CSS variables sidebar agar selaras dengan token kustom proyek (saat ini masih default Shadcn oklch):

```css
/* dari */
--sidebar: oklch(0.985 0 0);
--sidebar-border: oklch(0.922 0 0);
/* ke */
--sidebar: #F3EFE4;   /* = --color-background */
--sidebar-border: #3D2900;  /* = --color-border */
```

## B. Atomic Admin Components (`components/admin/ui/`)

Buat file-file berikut — semua menggunakan Outfit (`font-body`) tanpa `font-heading`, tanpa `neo-shadow`, tanpa `border-2 border-border` sebagai default.

### `admin-card.tsx`
Wrapper card standar admin:
- Background `bg-card`, `rounded-3xl`
- Shadow: `0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)` (inline style atau utility)
- Tanpa border default; border opsional via prop
- Slot: `title`, `description`, `action` (kanan atas), `children`

### `admin-page-header.tsx`
Header halaman standar:
- Judul: `font-body font-extrabold text-2xl text-foreground tracking-tight`
- Sub-judul: `font-body text-xs text-muted-foreground`
- Slot `action` untuk tombol di kanan (tambah, export, dll)

### `admin-stat-card.tsx`
KPI card dengan desain baru (menggantikan `StatCard` di dashboard dan pattern yang tersebar):
- Background pastel per variant (green, blue, yellow, pink, purple, peach) — full background, bukan card putih dengan icon pastel
- Icon: `rounded-full` ukuran 40px dengan warna pastel
- Value: `font-body font-extrabold text-2xl`
- Label: `font-body text-xs font-semibold text-muted-foreground`
- Trend badge opsional (TrendingUp/Down)
- Tombol expand kecil di pojok kanan atas (opsional)

### `admin-action-menu.tsx`
Reusable dropdown aksi titik tiga:
- Trigger: tombol `MoreHorizontal` ukuran `size-8`, `rounded-xl`, border tipis
- Menggunakan `DropdownMenu` dari `components/ui/dropdown-menu`
- Props: `items: ActionMenuItem[]` di mana tiap item punya `label`, `icon`, `onSelect`, `variant?: "default" | "destructive"`, `disabled?`
- Separator otomatis sebelum item `destructive`
- Label section "Aksi" sebagai `div` biasa (bukan `DropdownMenuLabel` — lihat known constraint Base UI)

### `admin-table-shell.tsx`
Wrapper container tabel standar:
- Container: `rounded-3xl bg-card overflow-hidden` + soft shadow
- `<thead>` row: `border-b border-border/15 bg-background/60`
- Header cell: `font-body text-[11px] font-bold text-muted-foreground uppercase tracking-wide`
- Body row: `hover:bg-muted/20 transition-colors`
- Divider row: `divide-y divide-border/10`
- Slot kolom `No.` otomatis (urut sesuai halaman + page size)
- Table footer: slot untuk info count + pagination dengan bg `background/40`
- Loading skeleton: `animate-pulse` rows
- Empty state: slot `emptyMessage` + ikon `Inbox`

### `admin-status-dot-badge.tsx`
Badge status dengan dot warna di kiri (menggantikan pola saat ini yang campur `neo` prop dan non-neo):
- Format: `● Label` — dot `size-1.5 rounded-full` + teks
- Variant warna: `published` (hijau), `hidden` (abu), `active` (hijau), `inactive` (abu), `open` (merah), `in_review` (kuning), `resolved` (hijau), `paid` (biru), `pending` (kuning), `processing` (ungu), `shipped` (biru muda), dll
- Tidak menggunakan `neo` prop — tidak ada `shadow-xs` atau `border-border`
- Backward-compatible export: `AdminStatusDotBadge` (baru); komponen `StatusBadge` lama tetap ada selama migrasi berlangsung

## C. Remove Neo-Brutalism dari `Button` default admin

`Button` component (`components/ui/button.tsx`) saat ini memiliki `neo: true` sebagai default variant. Ini menyebabkan semua tombol admin yang tidak secara eksplisit mengatur `neo={false}` mendapat hard shadow dan border tebal.

Buat `AdminButton` wrapper di `components/admin/ui/admin-button.tsx`:
- Re-export `Button` dengan default `neo={false}`
- Dipakai di semua komponen admin baru sebagai pengganti `Button` dari `components/ui/button`
- `Button` asli di `components/ui/button.tsx` **tidak diubah** (masih dipakai guest UI)

## D. Remove Neo-Brutalism dari `AdminInput` dan `AdminTextarea`

Di `components/admin/form/input.tsx` dan `components/admin/form/textarea.tsx`, variant `neo: { true: "shadow-sm" }` tidak lagi relevan karena shadow konvensional `shadow-sm` juga tidak dipakai di desain baru.

- Hapus variant `neo` dari `adminInputVariants` dan `adminTextareaVariants`
- Hapus prop `neo` dari interface dan destructuring
- Semua call site yang passing `neo` atau `neo={false}` di komponen form admin perlu dicleanup (ada di: `voucher-form.tsx`, `complaint-action-panel.tsx`, dll)

## Acceptance Criteria

- [x] `globals.css` sidebar vars diperbaiki — sidebar background krem, bukan putih oklch
- [x] `AdminCard`, `AdminPageHeader`, `AdminStatCard`, `AdminActionMenu`, `AdminTableShell`, `AdminStatusDotBadge`, `AdminButton` tersedia di `components/admin/ui/`
- [x] Semua komponen baru menggunakan `font-body` (Outfit) — tidak ada `font-heading` di dalamnya
- [x] Tidak ada `neo-shadow`, `neo-shadow-hover`, `neo-shadow-icon` di komponen-komponen baru
- [x] `AdminButton` default `neo={false}` tanpa mengubah `Button` asli
- [x] `AdminInput` dan `AdminTextarea` tidak lagi punya prop `neo`
- [x] TypeScript tidak ada error baru
- [x] Komponen lama (`StatCard`, `StatusBadge` dengan `neo` prop, dsb) tetap ada dan berfungsi — tidak ada breaking change di tiket ini

## Post-implementation Update (Icon Migration)

Codebase bermigrasi dari `lucide-react` ke `@hugeicons/react` (adapter Lucide-compatible di `components/ui/icons.tsx`). Semua komponen atomic di `components/admin/ui/` sudah di-update:
- `admin-action-menu.tsx` → `MoreHorizontal` dari `@/components/ui/icons`
- `admin-stat-card.tsx` → `TrendingUp`, `TrendingDown`, `ZoomIn` dari `@/components/ui/icons` (`Maximize2` tidak tersedia di adapter; `ZoomIn` dipakai sebagai ikon expand)
- `admin-table-shell.tsx` → `Inbox` dari `@/components/ui/icons`
