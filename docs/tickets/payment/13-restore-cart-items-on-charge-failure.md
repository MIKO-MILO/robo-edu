# 13: Restore Cart Items Saat Kompensasi Gagal Charge Pembayaran

**What to build:** Saat user melakukan checkout dan proses charge ke payment gateway gagal (`PAYMENT_CHARGE_FAILED` / 422), mekanisme kompensasi tidak hanya mengembalikan stok produk, membatalkan order, menandai payment gagal, dan mengembalikan pemakaian voucher, tetapi juga mengembalikan item keranjang yang sempat terhapus ke keranjang user. Di sisi frontend, halaman checkout juga menyinkronkan ulang state keranjang saat terjadi kegagalan charge agar user tetap dapat mengubah jumlah, menghapus item, atau mengulang checkout tanpa mengalami error `404 Item tidak ditemukan`.

**Blocked by:** None (dapat dimulai segera)

**Status:** ready-for-agent

- [x] Saat checkout gagal pada tahap charge payment gateway, item keranjang yang sebelumnya dipilih dan dihapus dalam transaksi DB dikembalikan utuh ke keranjang milik user (beserta jumlah/quantity semula).
- [x] Apabila sebagian item sudah ada kembali atau terjadi konflik ID saat kompensasi, proses restore tetap aman dan tidak menggagalkan kompensasi order/stok/voucher.
- [x] Setelah gagal checkout (422), user yang kembali ke halaman keranjang atau membuka sidebar keranjang dapat mengubah quantity dan menghapus item tanpa error `404 Item tidak ditemukan`.
- [x] Integration test memverifikasi bahwa ketika charge Midtrans gagal, stok kembali, order berstatus dibatalkan, voucher pulih, dan item keranjang tetap tersedia di database.
