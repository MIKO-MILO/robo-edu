# 14: Perbaikan Payload Midtrans Core API untuk DANA dan Diagnostik Error Gateway

**What to build:** Memperbaiki integrasi charge Midtrans Core API untuk metode pembayaran DANA agar payload sesuai dengan spesifikasi Midtrans (termasuk konfigurasi `custom_expiry` dan parameter callback/ewallet yang dibutuhkan), sekaligus meningkatkan observabilitas ketika gateway menolak request. Error mentah dari Midtrans dicatat di log server dan pesan error yang lebih informatif (termasuk indikasi jika channel belum aktif/didukung di lingkungan Sandbox) diteruskan ke client sehingga tidak tertutupi oleh pesan generik `PAYMENT_CHARGE_FAILED`.

**Blocked by:** None (dapat dimulai segera)

**Status:** ready-for-agent

- [x] Payload charge Core API untuk metode `dana` menyertakan konfigurasi expiry dan parameter yang sesuai spesifikasi Midtrans Core API.
- [x] Kegagalan charge dari Midtrans (termasuk status code dan status message dari respons gateway) tercatat jelas di log server untuk keperluan debugging.
- [x] Jika gateway menolak karena channel tidak didukung/tidak aktif (misalnya limitasi akun Sandbox), respons API menyertakan keterangan yang jelas dan ramah pengguna tanpa membocorkan kredensial sensitif.
- [x] Unit/integration test memverifikasi pembentukan payload `dana` serta penanganan error ketika Midtrans Core API mengembalikan kegagalan.
