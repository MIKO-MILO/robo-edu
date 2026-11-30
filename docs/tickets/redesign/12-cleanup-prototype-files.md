# 12: Cleanup — Hapus File Prototype & Dead Code

**What to build:** Setelah semua tiket redesign selesai, lakukan cleanup final: hapus semua file prototype, hapus komponen lama yang sudah tidak dipakai, dan pastikan tidak ada impor yang menggantung. Ini adalah tiket "contract" dari pola expand–contract — dilakukan terakhir setelah semua call site sudah dimigrasikan.

**Blocked by:** 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11

**Status:** ready-for-agent

## A. Hapus file prototype

File-file ini dibuat selama sesi eksplorasi dan tidak boleh masuk production:

- `components/admin/dashboard/prototype-variants.tsx`
- `components/admin/dashboard/prototype-switcher.tsx`
- `components/admin/orders/prototype-order-detail.tsx`
- `components/admin/reviews/prototype-reviews-page.tsx`
- `app/(admin)/admin/dashboard/page.tsx` — hapus prototype gate code (import VariantA/B/C, PrototypeSwitcher, `if searchParams.get("prototype")`)
- `app/(admin)/admin/orders/prototype/` — hapus seluruh folder
- `app/(admin)/admin/reviews/prototype/` — hapus seluruh folder

## B. Hapus komponen lama yang sudah tidak dipakai

Setelah tiket 01–11 selesai, komponen berikut sudah digantikan oleh atomic components baru:

- `components/admin/dashboard/stat-card.tsx` — digantikan `AdminStatCard`
- `components/admin/customers/customer-kpi-card.tsx` — digantikan `AdminStatCard`

Sebelum menghapus, verifikasi dengan grep bahwa tidak ada lagi yang mengimpornya:
```bash
grep -r "stat-card\|StatCard\|customer-kpi-card\|CustomerKpiCard" components/ app/
```

## C. Verifikasi zero `font-heading` di seluruh admin

Setelah semua tiket selesai, jalankan:
```bash
grep -r "font-heading" app/(admin)/ components/admin/ --include="*.tsx"
```
Hasilnya harus zero. Jika masih ada, perbaiki sebelum merge.

## D. Verifikasi zero neo-brutalism di seluruh admin

```bash
grep -r "neo-shadow\|neo-shadow-hover\|neo-shadow-icon\|border-2 border-\[#3D2900\]" app/(admin)/ components/admin/ --include="*.tsx"
```
Hasilnya harus zero (kecuali komentar atau string non-className).

## E. Verifikasi zero `neo` prop bernilai true di admin

```bash
grep -rn " neo\b\| neo=" app/(admin)/ components/admin/ --include="*.tsx"
```
Pastikan tidak ada `neo` atau `neo={true}` yang tertinggal. `neo={false}` boleh tetap ada jika masih dipakai selama transisi, tapi idealnya sudah digantikan `AdminButton`.

## F. Cleanup impor yang tidak terpakai

Jalankan TypeScript check untuk memastikan tidak ada unused import:
```bash
npx tsc --noEmit
```

## Acceptance Criteria

- [ ] Semua file prototype dihapus dari `components/admin/` dan `app/(admin)/`
- [ ] Tidak ada route `/admin/*/prototype` yang masih aktif
- [ ] `StatCard` dan `CustomerKpiCard` lama dihapus setelah dipastikan zero usage
- [ ] Grep `font-heading` di admin → zero results
- [ ] Grep `neo-shadow` di admin → zero results
- [ ] Grep `border-2 border-[#3D2900]` di admin → zero results
- [ ] `npx tsc --noEmit` tanpa error
- [ ] Build production `npm run build` berhasil tanpa error
