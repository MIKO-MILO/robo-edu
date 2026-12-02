# 44: Cart: badge "Harga Member" per item

**What to build:** Setiap item di halaman cart yang menggunakan harga member ditandai dengan badge kecil "Harga Member", sehingga user sadar bahwa harga yang ditampilkan sudah merupakan harga diskon membership. `GET /api/cart` sudah mengirimkan `is_member_price: boolean` per item — field ini sudah ada di response tapi tidak dikonsumsi oleh cart page saat ini. Yang perlu dikerjakan adalah membaca `is_member_price` dari response dan menampilkan badge ketika nilainya `true`.

**Blocked by:** None (dapat dimulai langsung)

**Status:** ready-for-agent

- [ ] Item di cart yang `is_member_price === true` menampilkan badge/label "Harga Member" di samping harga
- [ ] Item yang menggunakan harga normal tidak menampilkan badge tersebut
- [ ] Badge muncul secara konsisten di semua tampilan item (tabel desktop maupun tampilan mobile jika berbeda)
- [ ] Subtotal per item dan total cart tidak berubah — harga sudah benar dari API, hanya perlu label visual
- [ ] Tampilan konsisten dengan design system yang sudah ada
