# 42: Catalog & product card: tampilkan harga member

**What to build:** User yang login sebagai MEMBER aktif melihat harga member di halaman katalog produk dan kartu produk. Catalog API (`GET /api/product`) sudah mengirimkan `price.member_min` dan `price.member_max` untuk MEMBER — nilainya non-null ketika variant produk memiliki harga member. Yang perlu dikerjakan adalah mengonsumsi field ini di komponen UI: tampilkan harga member (dengan format Rupiah) di bawah atau di samping harga normal, disertai label/badge kecil "Harga Member". Untuk non-member atau guest, tampilan tidak berubah.

**Blocked by:** None (dapat dimulai langsung)

**Status:** done

- [x] Kartu produk di halaman katalog (`/product`) menampilkan harga member di bawah harga normal ketika `price.member_min` tersedia dari API response
- [x] Label/badge "Harga Member" muncul di kartu produk untuk item yang memiliki harga member (hanya terlihat oleh MEMBER)
- [x] Non-member dan guest tidak melihat harga member maupun badge tersebut
- [x] Jika produk memiliki range harga (multi-variant), tampilkan `member_min` – `member_max` (atau hanya `member_min` jika sama)
- [x] Tampilan konsisten dengan design system yang sudah ada (neo-brutalism, border `2px #3D2900`, palet warna yang sesuai)

## Implementation notes

**Files changed:**

- `types/product.ts` — extended `Product.price` dengan `member_min: number | null` dan `member_max: number | null`; juga dikoreksi `min`/`max` menjadi `number | null` sesuai actual API response.
- `src/lib/api/product.ts` — server-side fetch ke `GET /api/product` sekarang meneruskan session cookie via `next/headers` sehingga route dapat memanggil `isActiveMember(userId)` dan mengisi `member_min`/`member_max` per user. Wrapped `try/catch` agar build-time call (di luar request context) tetap aman.
- `components/ui/product-card.tsx` — prop opsional `memberPrice?: string` ditambahkan ke `ProductCardProps`. Ketika hadir, dirender di bawah harga reguler dengan warna `text-primary-600` dan badge inline `bg-accent-yellow text-secondary` berlabel "Harga Member". Cart button diberi `self-start` agar tetap rata atas.
- `app/(user)/product/page.tsx` — ditambah helper `formatMemberPrice(memberMin, memberMax)` yang menghasilkan range string (`Rp40.000 – Rp45.000`) bila min ≠ max, atau hanya min bila sama, atau `undefined` bila `member_min` null. Hasilnya diteruskan sebagai prop `memberPrice` ke setiap `WishlistAwareProductCard`.
