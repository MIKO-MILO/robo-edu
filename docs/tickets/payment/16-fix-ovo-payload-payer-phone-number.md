# 16: Perbaikan Payload OVO — Field `payer_phone_number`

**What to build:** Memperbaiki payload charge Midtrans Core API untuk metode pembayaran OVO agar nomor HP pembayar dikirim dengan nama field yang benar (`ovo.payer_phone_number`, sesuai spesifikasi Midtrans), bukan `ovo.phone` yang salah nama. Dengan field yang benar, Midtrans dapat meneruskan push notification pembayaran ke aplikasi OVO milik user, sehingga user bisa menyelesaikan pembayaran dalam jendela 55 detik yang ditetapkan OVO. Payload juga tidak lagi menyertakan konfigurasi expiry (OVO tidak mendukung custom expiry — semua transaksi OVO berexpiry tetap 65 detik).

**Blocked by:** None (dapat dimulai segera)

**Status:** ready-for-agent

- [x] Payload charge Core API untuk `ovo` mengirim nomor HP pembayar dalam object `ovo` dengan key `payer_phone_number` (menggantikan `phone` yang lama).
- [x] Payload OVO tidak menyertakan top-level `expiry`/`custom_expiry` — OVO tidak mendukung custom expiry (fixed 65 detik), jadi konfigurasi expiry umum harus dihapus dari payload khusus OVO.
- [x] Jika `payerPhoneNumber` tidak disertakan, request ditolak lebih awal dengan pesan yang jelas (guard sudah ada di route handler; pastikan tetap berlaku setelah perubahan).
- [x] Response sukses OVO tetap dipetakan ke instruction bertipe `ovo` dengan `status_message` dari Midtrans (perilaku existing tidak berubah).
- [x] Unit test memverifikasi struktur payload `ovo` (field name benar, expiry dihapus) — mengikuti pola `buildDanaPayload`/unit test yang sudah ada untuk DANA.
- [x] Integration test melalui route checkout memverifikasi charge OVO sukses dengan payload yang benar, dan respons 422 tetap berperilaku baik ketika charge gagal.
