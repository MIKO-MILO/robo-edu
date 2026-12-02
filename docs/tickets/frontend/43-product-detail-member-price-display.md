# 43: Product detail: tampilkan harga member per variant

**What to build:** Di halaman detail produk (`/product/[slug]`), saat user MEMBER memilih sebuah variant, harga member dari variant tersebut ditampilkan di samping atau di bawah harga normal. Product detail API (`GET /api/product/[slug]`) sudah mengirimkan `member_price` per variant untuk MEMBER aktif — nilainya non-null ketika variant memiliki harga member. Yang perlu dikerjakan adalah mengonsumsi field ini di UI: ketika variant dipilih dan `member_price` tersedia, tampilkan harga member dengan label "Harga Member". Non-member tidak melihat harga member.

**Blocked by:** None (dapat dimulai langsung)

**Status:** ready-for-agent

- [ ] Harga member ditampilkan di area harga halaman detail produk ketika variant yang dipilih memiliki `member_price` dari API
- [ ] Label/badge "Harga Member" muncul berdampingan dengan harga member
- [ ] Saat user berpindah variant, harga member (atau ketidakhadirannya) diperbarui sesuai variant baru
- [ ] Non-member dan guest tidak melihat harga member maupun badge tersebut
- [ ] Tampilan konsisten dengan design system yang sudah ada
