# 02: Cleanup — Hapus Neo-Brutalism dari Seluruh Admin Panel

**What to build:** Lakukan sweep menyeluruh untuk menghapus semua penggunaan neo-brutalism di kode admin yang sudah tidak sesuai dengan desain baru. Ini adalah tiket "make the change easy" — membersihkan debt style sebelum tiket redesign per-halaman dijalankan. Setelah tiket ini selesai, tidak ada `font-heading`, `neo-shadow`, `border-2 border-[#3D2900]`, atau `neo` prop yang tertinggal di komponen dan halaman admin.

**Blocked by:** 01 — komponen atomic baru harus tersedia sebelum call site lama bisa dimigrasikan

**Status:** ready-for-agent

## Scope

### 1. `font-heading` → `font-body` di komponen admin

Ganti semua `font-heading` di dalam `components/admin/` dengan `font-body` + weight/size yang setara:

| Pola lama | Pengganti |
|---|---|
| `font-heading font-bold text-2xl` | `font-body font-extrabold text-2xl tracking-tight` |
| `font-heading font-bold text-xl` | `font-body font-extrabold text-xl tracking-tight` |
| `font-heading font-bold text-lg` | `font-body font-bold text-lg` |
| `font-heading font-bold text-base` | `font-body font-bold text-base` |
| `font-heading font-bold text-sm` | `font-body font-semibold text-sm` |
| `font-heading text-xs font-bold uppercase tracking-wider` | `font-body text-xs font-bold uppercase tracking-wide` |
| `font-heading font-bold text-2xl text-foreground leading-tight` (nilai KPI) | `font-body font-extrabold text-2xl text-foreground leading-tight` |

File yang terdampak (berdasarkan hasil grep):
- `components/admin/categories/category-table.tsx`
- `components/admin/categories/category-form.tsx`
- `components/admin/complaints/complaint-*.tsx` (semua sub-komponen)
- `components/admin/customers/customer-*.tsx` (kpi-card, filters, detail-header, dsb)
- `components/admin/membership/membership-approval-card.tsx`
- `components/admin/complaints/complaint-stats.tsx`
- `components/admin/search-bar.tsx`
- `components/admin/landing-featured-toggle.tsx`
- `components/admin/confirm-delete-dialog.tsx`
- `components/admin/data-table.tsx`
- `components/admin/status-badge.tsx` (thead row masih pakai `font-heading`)
- `components/admin/orders/order-table.tsx` (thead row)
- `components/admin/complaints/complaint-table.tsx` (thead row)
- `components/admin/customers/customer-table.tsx` (thead row dan mobile card)

### 2. Hapus `neo-shadow`, `neo-shadow-hover`, `neo-shadow-icon` di komponen admin

Komponen yang menggunakan class ini dan perlu diganti:

| Komponen | Ganti dengan |
|---|---|
| `components/admin/dashboard/stat-card.tsx` | Sudah akan digantikan oleh `AdminStatCard` (tiket 05) — di tiket ini, hapus `neo-shadow` dan ganti sementara dengan soft shadow inline atau `shadow-sm` |
| `components/admin/dashboard/top-products-card.tsx` | Hapus `neo-shadow`, `border-2 border-border` → ganti dengan `AdminCard` atau soft shadow |
| `components/admin/dashboard/low-stock-card.tsx` | Sama seperti atas |
| `components/admin/dashboard/quick-actions.tsx` | Hapus `neo-shadow neo-shadow-hover border-2 border-border` dari link card |
| `components/admin/complaints/complaint-*.tsx` | Hapus `border-b-2 border-border` dari heading section card → `border-b border-border/20` |

### 3. Hapus `border-2 border-[#3D2900]` hardcoded di halaman admin

File halaman yang masih menggunakan hardcoded border neo-brutalism:

- `app/(admin)/admin/login/page.tsx` — error banner + card wrapper
- `app/(admin)/admin/products/page.tsx` — error state
- `app/(admin)/admin/products/create/page.tsx` — steps indicator + tombol
- `app/(admin)/admin/products/[id]/edit/page.tsx` — error state
- `app/(admin)/admin/categories/page.tsx` — error state
- `app/(admin)/admin/categories/[id]/edit/page.tsx` — error state
- `app/(admin)/admin/product-types/page.tsx` — error state
- `app/(admin)/admin/product-types/[id]/edit/page.tsx` — error state
- `app/(admin)/admin/inventory/page.tsx` — error state
- `app/(admin)/admin/orders/[id]/page.tsx` — voucher banner + shipment card
- `app/(admin)/admin/dashboard/page.tsx` — error state + badge heading

Pola pengganti untuk error state:
```
rounded-2xl border border-danger/20 bg-danger-bg/60 px-4 py-3 text-sm text-danger
```

Pola pengganti untuk info banner (voucher):
```
rounded-2xl bg-accent-yellow/20 border border-border/20 px-4 py-3 text-sm
```

### 4. Cleanup `neo` prop di `Button` calls dalam admin

Semua `<Button neo>` atau `<Button neo={true}>` di halaman dan komponen admin diganti dengan `<AdminButton>` (dari tiket 01) atau `<Button neo={false}>` eksplisit:

Lokasi utama:
- `app/(admin)/admin/dashboard/page.tsx` — tombol Refresh
- `app/(admin)/admin/products/page.tsx`, `create/page.tsx`, `[id]/edit/page.tsx`
- `app/(admin)/admin/categories/page.tsx`, `[id]/edit/page.tsx`
- `app/(admin)/admin/product-types/page.tsx`, `create/page.tsx`, `[id]/edit/page.tsx`
- `components/admin/vouchers/voucher-form.tsx`
- `components/admin/settings/payment-section.tsx` — `StatusBadge neo` calls
- Semua `StatusBadge ... neo` calls: ganti dengan `AdminStatusDotBadge` (tiket 01) atau hapus prop `neo`

### 5. Cleanup `neo` prop di `AdminInput` / `AdminTextarea`

Setelah prop `neo` dihapus dari kedua komponen (tiket 01), hapus semua sisa passing prop di call site:
- `components/admin/complaints/complaint-action-panel.tsx`
- Semua tempat yang masih passing `neo` ke `AdminInput` atau `AdminTextarea`

## Acceptance Criteria

- [ ] Zero occurrences of `font-heading` di `components/admin/**` dan `app/(admin)/**`
- [ ] Zero occurrences of `neo-shadow`, `neo-shadow-hover`, `neo-shadow-icon` di `components/admin/**` dan `app/(admin)/**` (kecuali file prototype)
- [ ] Zero occurrences of `border-2 border-[#3D2900]` hardcoded di `app/(admin)/**`
- [ ] Zero occurrences of `neo` prop on `Button` yang bernilai `true` di komponen admin (baik eksplisit maupun default)
- [ ] `StatusBadge` calls di admin tidak lagi menggunakan prop `neo`
- [ ] TypeScript tidak ada error baru
- [ ] Semua halaman admin masih render tanpa visual broken (tidak ada layout collapse atau teks hilang)
- [ ] File prototype (`prototype-*.tsx`) dikecualikan dari sweep ini — boleh tetap ada neo-shadow untuk referensi
