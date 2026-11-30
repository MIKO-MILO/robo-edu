# 09: Redesign — Sidebar & TopBar Admin

**What to build:** Selaraskan Sidebar dan TopBar admin dengan design system baru. Ini bukan tiket tabel, tapi merupakan komponen structural yang terlihat di semua halaman — dan saat ini masih menggunakan banyak pola neo-brutalism (border-1px, nav item aktif dengan `border border-border`, topbar glassmorphism, font-heading di banyak tempat).

**Blocked by:** 01, 02

**Status:** ready-for-agent

## Sidebar (`components/admin/sidebar.tsx`)

### Brand header
- Background: `bg-background` (krem) → sudah benar, pertahankan
- Logo icon box: ganti `rounded-2xl bg-primary text-primary-100` → pertahankan (sudah bagus)
- Brand text: ganti `font-heading font-extrabold` → `font-body font-extrabold`
- Sub-label "Admin Panel": ganti `font-bold text-muted-foreground uppercase tracking-widest` → pertahankan style, hapus `font-heading`

### Nav item aktif
- Dari: `bg-primary text-primary-100 font-bold border border-border`
- Ke: `bg-primary text-primary-100 font-bold rounded-2xl` — tanpa border tebal, cukup bg warna
- Soft shadow opsional: `shadow-sm` atau soft shadow

### Nav item hover
- Pertahankan `hover:bg-muted/70 hover:translate-x-1` — ini sudah ringan dan cocok

### Toggle collapse button
- Ganti `border border-border` → `border border-border/30`
- Hapus `font-heading` jika ada

### User footer dropdown
- Trigger: ganti `bg-card border border-border hover:bg-muted/70 rounded-2xl` → soft shadow, `border border-border/20`
- Avatar inisial: pertahankan `bg-primary-100 text-primary border border-primary-300`
- Dropdown content: `rounded-3xl` sudah benar (dari komponen DropdownMenu)
- Text dalam dropdown: hapus `font-heading` jika ada

### CSS variables sidebar (dari tiket 01)
- `--sidebar: #F3EFE4` sudah ditangani di tiket 01 — pastikan sudah ter-apply

## TopBar (`components/admin/top-bar.tsx`)

### Container
- Dari: `bg-card/90 backdrop-blur-md border-b border-border` (glassmorphism)
- Ke: `bg-background border-b border-border/20` — solid, bersih, krem
- Hapus `backdrop-blur-md` dan `bg-card/90`

### Mobile menu button
- Ganti `rounded-2xl border border-border bg-background` → `rounded-xl border border-border/30 bg-card`

### Notification button
- Ganti `rounded-xl bg-muted/60` → `rounded-xl bg-muted/40 hover:bg-muted transition-colors`
- Dot merah notifikasi: tetap `bg-danger`

### Role badge
- Ganti `StatusBadge status="ACTIVE" customLabel={roleDisplay} neo` → `AdminStatusDotBadge` atau pill sederhana tanpa dot (hanya background + teks)

### Search bar
- `AdminSearchBar` — hapus `font-heading` dari section header result jika ada

## `AdminSearchBar` (`components/admin/search-bar.tsx`)

- Section header result: ganti `font-heading text-[10px] font-bold uppercase tracking-widest` → `font-body text-[10px] font-semibold uppercase tracking-widest`
- Pertahankan logika dan animasi — hanya style tipografi yang diubah

## Acceptance Criteria

- [ ] Sidebar: nav item aktif tanpa `border border-border` lama, font-body throughout
- [ ] Sidebar background krem konsisten (dari CSS vars tiket 01)
- [ ] TopBar: solid background krem, tanpa glassmorphism
- [ ] TopBar role badge menggunakan style baru (tanpa `neo`)
- [ ] Tidak ada `font-heading` di sidebar, topbar, dan search bar
- [ ] Semua link navigasi dan dropdown tetap berfungsi
- [ ] TypeScript tidak ada error baru
