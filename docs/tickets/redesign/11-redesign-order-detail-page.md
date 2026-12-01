# 11: Redesign — Halaman Order Detail & Complaint Detail

**What to build:** Terapkan design system baru ke halaman detail yang paling lengkap: `/admin/orders/[id]` dan `/admin/complaints/[id]`. Kedua halaman ini memiliki card-card informatif, form inline, timeline, dan dialog — semua masih menggunakan neo-brutalism. Desain baru mengacu pada prototype Warm Minimal yang sudah disetujui di `/admin/orders/prototype?variant=C`.

**Blocked by:** 01, 02

**Status:** done (implemented 2026-11-30)

## Implementation Notes

- **`OrderInfoCard`**: `rounded-2xl shadow-xs` → `rounded-3xl` + soft shadow inline (`0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)`). Added optional `accentColor` prop for 1-px top accent strip.
- **`OrderItemsCard`**: `border-t-2 border-border` → `border-t border-border/20` in price summary.
- **`OrderPaymentCard`**, **`OrderDetailHeader`**, **`OrderStatusDialog`**, **`OrderRefundPanel`**, **`ComplaintDetailHeader`**, **`ComplaintActionPanel`**: all `StatusBadge` → `AdminStatusDotBadge`.
- **`OrderStatusDialog`**: current-status strip `border border-border` → borderless `bg-muted/40 rounded-2xl`; status buttons `border-border/40` → `border-border/20 bg-background rounded-2xl`.
- **`OrderRefundPanel`**: info strip `border border-border bg-muted/30` → `bg-background` + inset shadow; history table `border border-border rounded-xl` → `rounded-2xl` + soft shadow.
- **`ComplaintActionPanel`** dialog: `rounded-2xl shadow-lg` → `rounded-3xl` + `boxShadow: 0 8px 48px rgba(61,41,0,0.15)`.
- **Order page**: Shipment section split into two separate `OrderInfoCard`s — "Tambah Checkpoint" (left column) and "Riwayat Pengiriman" (right sidebar). Timeline: vertical `w-px bg-border/20` line, first dot `bg-primary border-primary`, older dots `bg-background border-border/40`.
- Checkpoint form inputs now use `rounded-2xl border-border/20 focus:ring-primary/20` consistent with Warm Minimal form language.


## Referensi desain

Prototype yang sudah disetujui: `components/admin/orders/prototype-order-detail.tsx` → `VariantC` (Warm Minimal).

Poin-poin yang sudah disetujui dari prototype:
- Card: `rounded-3xl bg-card` + soft shadow, tanpa `border-2 border-border`
- Card title: `font-body font-extrabold text-sm tracking-tight`
- Accent strip tipis di atas card (1px berwarna per jenis card)
- Badge status: dot-pill
- Timeline: vertical line `bg-border/20`, dot `border-primary bg-primary` untuk entry terbaru
- Riwayat Pengiriman dipindah ke sidebar kanan (card baru setelah Pembayaran)
- Form Tambah Checkpoint tetap di kiri sebagai card tersendiri
- Form input: `border border-border/20 bg-card rounded-2xl focus:ring-2 focus:ring-primary/20`
- Dialog: `rounded-3xl` soft shadow `0 8px 48px rgba(61,41,0,0.15)`, tanpa border tebal
- Font: semua Outfit, tidak ada `font-heading`

---

## `/admin/orders/[id]`

### Halaman (`app/(admin)/admin/orders/[id]/page.tsx`)

- Header: `AdminPageHeader` dengan tombol "Update Status" di slot action
- Error state: pola baru
- Voucher banner: ganti `border-2 border-border bg-accent-yellow/20` → `border border-border/20 bg-accent-yellow/20 rounded-2xl`
- Semua `font-heading` dihapus

### `OrderInfoCard` (`components/admin/orders/order-info-card.tsx`)

Komponen wrapper card ini dipakai oleh semua sub-card order. Update:
- Dari: `p-5 rounded-2xl bg-card border-2 border-border shadow-xs`
- Ke: `rounded-3xl bg-card` + soft shadow inline
- Judul: `font-body font-extrabold text-sm` + icon accent
- Accent strip 1px atas card: tambahkan sebagai `div` absolute atau border-top colored

### `OrderDetailHeader` (`components/admin/orders/order-detail-header.tsx`)

- Tombol kembali: `AdminButton`
- Judul order number: `font-body font-extrabold text-xl tracking-tight`
- Badge status: `AdminStatusDotBadge`
- Tanggal: `font-body text-xs text-muted-foreground`

### `OrderItemsCard`, `OrderCustomerCard`, `OrderShippingCard`, `OrderPaymentCard`

- Semua menggunakan `OrderInfoCard` yang sudah diupdate → otomatis ter-update
- Hapus `font-heading` dari semua teks di dalam card-card ini
- Badge payment status: `AdminStatusDotBadge`

### `OrderRefundPanel` (`components/admin/orders/order-refund-panel.tsx`)

- Container card: pakai `OrderInfoCard` yang sudah diupdate
- Summary strip info (total/refunded/sisa): ganti `border border-border bg-muted/30 rounded-xl` → `rounded-2xl bg-background` + inset shadow
- Form input (nominal, alasan, file upload): ganti class input inline → Outfit, `rounded-2xl border border-border/20`
- Tabel riwayat refund: ganti `rounded-xl border border-border` → `rounded-2xl` + soft shadow
- Badge metode refund: ganti inline span biasa → `AdminStatusDotBadge` atau pill sederhana
- Tombol "Proses Refund": `AdminButton variant="primary"`
- Tombol "Penuh", "Unggah Bukti": `AdminButton variant="outline"`

### Shipment Section (di halaman, bukan komponen terpisah)

Sesuai hasil prototype: pisah menjadi dua bagian:
- **Card kiri baru**: "Tambah Checkpoint" — form dengan Select status + input lokasi + input deskripsi + tombol Tambah
- **Card sidebar kanan baru**: "Riwayat Pengiriman" — timeline vertikal

Kedua card menggunakan `OrderInfoCard` yang sudah diupdate.

Pindahan ini sudah divalidasi di prototype dan disetujui.

### `OrderStatusDialog` (`components/admin/orders/order-status-dialog.tsx`)

- Dialog: `rounded-3xl`, hapus class default shadcn yang ada neo
- Status current display: `bg-background rounded-2xl` soft shadow, tanpa `border border-border`
- Tombol status pilihan: `rounded-2xl bg-background hover:bg-muted` soft shadow, tanpa `border-2 border-border`
- Tombol Batal + Update: `AdminButton`
- Input resi + select kurir: `rounded-2xl border border-border/20`
- Hapus semua `font-heading`

---

## `/admin/complaints/[id]`

### Halaman (`app/(admin)/admin/complaints/[id]/page.tsx`)

- Error state: pola baru
- Loading skeleton: tetap, hanya sesuaikan `rounded`

### Sub-komponen complaint detail

Semua sub-komponen di `components/admin/complaints/`:

**`ComplaintDetailHeader`**
- Judul: `font-body font-extrabold text-xl` (hapus `font-heading`)
- Badge status: `AdminStatusDotBadge`

**`ComplaintDescriptionCard`, `ComplaintOrderInfoCard`, `ComplaintCustomerCard`**
- Card wrapper: ganti `border-b-2 border-border` dari heading section → `border-b border-border/15`
- Judul section: hapus `font-heading`, ganti `font-body font-bold text-base`
- Nilai harga snapshot: hapus `font-heading`, ganti `font-body font-bold text-sm`

**`ComplaintAttachmentGallery`**
- Heading: hapus `border-b-2 border-border` → `border-b border-border/15`
- Judul: hapus `font-heading`

**`ComplaintActionPanel`**
- Heading "Tindak Lanjut Admin": hapus `border-b-2 border-border` → `border-b border-border/15`, hapus `font-heading`
- Select status: `AdminSelect`
- Textarea resolusi: `AdminTextarea` (tanpa `neo` prop — sudah dihapus tiket 01)
- Status badge current: `AdminStatusDotBadge`
- Dialog konfirmasi tolak: `rounded-3xl`, button `AdminButton`, hapus `font-heading` dari `DialogTitle`

## Acceptance Criteria

- [x] `/admin/orders/[id]`: semua card menggunakan `OrderInfoCard` yang sudah diupdate (soft shadow, rounded-3xl, tanpa border-2)
- [x] Riwayat Pengiriman dipindah ke sidebar, Form Tambah Checkpoint tetap di kiri sebagai card
- [x] `OrderRefundPanel`: info strip inset shadow, tabel riwayat soft shadow, `AdminStatusDotBadge`
- [x] `OrderStatusDialog`: tanpa border tebal di current status display, status buttons `border-border/20`, `AdminStatusDotBadge`
- [x] `/admin/complaints/[id]`: semua sub-komponen tanpa `border-b-2`, tanpa `font-heading`, badge dot-pill
- [x] `ComplaintActionPanel`: dialog konfirmasi tolak `rounded-3xl` + soft shadow
- [x] Tidak ada `font-heading`, `neo-shadow`, `border-2 border-border` di kedua halaman dan semua komponen terkait
- [x] Semua fungsi (update status, tambah checkpoint, proses refund, update status complaint) tetap berfungsi
- [x] TypeScript tidak ada error baru
