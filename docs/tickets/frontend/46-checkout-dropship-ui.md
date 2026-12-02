# 46: Checkout: UI toggle dan form dropship

**What to build:** Tambahkan alur dropship ke halaman checkout. MEMBER aktif (`membershipStatus === 'MEMBER'`) melihat toggle "Kirim sebagai Dropship" di halaman checkout. Saat toggle diaktifkan: form nama pengirim dan nomor telepon pengirim muncul (data yang akan tercetak di resi paket atas nama member, bukan RoboEdu), dan label seksi alamat berubah menjadi "Alamat Pembeli Akhir" untuk memperjelas bahwa alamat yang dipilih adalah tujuan pengiriman akhir. Field-field ini dikirim ke backend saat submit, sehingga order dropship benar-benar terbuat di database. Non-member tidak melihat toggle ini sama sekali.

**Blocked by:** `frontend/45` — checkout dropship validation & payload

**Status:** done

- [x] Toggle "Kirim sebagai Dropship" muncul di checkout hanya untuk user dengan `membershipStatus === 'MEMBER'`
- [x] Saat toggle diaktifkan, form input nama pengirim dan nomor telepon pengirim ditampilkan (keduanya wajib diisi)
- [x] Saat toggle diaktifkan, judul/label seksi alamat pengiriman berubah menjadi "Alamat Pembeli Akhir"
- [x] Saat toggle dinonaktifkan, form pengirim hilang dan label alamat kembali normal
- [x] Tombol submit tetap disabled selama toggle aktif tapi nama pengirim atau telepon pengirim belum diisi
- [x] Saat submit, field `isDropship`, `senderName`, `senderPhone` dikirim ke `POST /api/checkout/midtrans` melalui `buildCheckoutRequestBody`
- [x] Order yang berhasil dibuat memiliki `is_dropship = true` dan data pengirim tersimpan — dapat diverifikasi dari response atau dari detail order
- [x] Non-member tidak melihat toggle maupun form pengirim dalam kondisi apapun
