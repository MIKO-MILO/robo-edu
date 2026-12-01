# 15: Guard Validasi State Checkout dan Proteksi Retry untuk Mencegah 400 Bad Request

**What to build:** Memastikan halaman checkout melakukan validasi menyeluruh terhadap seluruh state yang dibutuhkan (alamat pengiriman terpilih, penyedia & biaya pengiriman, metode pembayaran beserta data pelengkapnya, dan daftar item yang dipilih masih tersedia) sebelum mengirim request checkout, serta menjaga state tetap valid setelah percobaan checkout gagal. Tombol submit dinonaktifkan selama data belum lengkap atau request sedang berjalan, dan percobaan ulang (*retry*) selalu mengirim payload lengkap dengan `Idempotency-Key` yang valid sehingga tidak lagi memicu `400 Bad Request`.

**Blocked by:** #13: Restore Cart Items Saat Kompensasi Gagal Charge Pembayaran

**Status:** ready-for-agent

- [x] Tombol submit checkout tidak dapat diklik jika state wajib (alamat, kurir/ongkir, metode pembayaran, atau item terpilih) belum siap atau sedang dalam proses submit.
- [x] Validasi pra-submit di client menampilkan pesan error yang spesifik untuk tiap field yang belum valid sebelum memanggil endpoint checkout.
- [x] Setelah percobaan checkout gagal (misalnya 422 atau 400), state halaman checkout tetap konsisten, `Idempotency-Key` dirotasi dengan benar untuk percobaan berikutnya, dan retry tidak mengirim field kosong atau invalid.
- [x] Pengujian komponen/validasi memastikan request checkout tidak pernah dikirim ketika payload wajib tidak lengkap.
