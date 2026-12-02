# 42: Catalog & product card: tampilkan harga member

**What to build:** User yang login sebagai MEMBER aktif melihat harga member di halaman katalog produk dan kartu produk. Catalog API (`GET /api/product`) sudah mengirimkan `price.member_min` dan `price.member_max` untuk MEMBER — nilainya non-null ketika variant produk memiliki harga member. Yang perlu dikerjakan adalah mengonsumsi field ini di komponen UI: tampilkan harga member (dengan format Rupiah) di bawah atau di samping harga normal, disertai label/badge kecil "Harga Member". Untuk non-member atau guest, tampilan tidak berubah.

**Blocked by:** None (dapat dimulai langsung)

**Status:** ready-for-agent

- [ ] Kartu produk di halaman katalog (`/product`) menampilkan harga member di bawah harga normal ketika `price.member_min` tersedia dari API response
- [ ] Label/badge "Harga Member" muncul di kartu produk untuk item yang memiliki harga member (hanya terlihat oleh MEMBER)
- [ ] Non-member dan guest tidak melihat harga member maupun badge tersebut
- [ ] Jika produk memiliki range harga (multi-variant), tampilkan `member_min` – `member_max` (atau hanya `member_min` jika sama)
- [ ] Tampilan konsisten dengan design system yang sudah ada (neo-brutalism, border `2px #3D2900`, palet warna yang sesuai)
