# 47: Order history & admin orders: indikator dropship

**What to build:** Tandai order dropship secara visual di riwayat order customer dan di halaman admin orders. Setelah tiket 46 memungkinkan order dropship terbuat, tidak ada tempat di UI yang menunjukkan bahwa order tersebut adalah dropship. Tiket ini menambahkan badge "Dropship" pada order yang `is_dropship = true` di `/profile/orders`, dan menampilkan nama serta nomor telepon pengirim (data member) di detail order admin — sehingga admin tahu label paket harus ditulis atas nama member, bukan RoboEdu.

**Blocked by:** `frontend/46` — checkout dropship UI (diperlukan agar ada order dropship sungguhan yang bisa diverifikasi)

**Status:** ready-for-agent

- [ ] Di `/profile/orders` (riwayat order customer), order yang `is_dropship = true` menampilkan badge "Dropship" pada kartu atau baris order
- [ ] Di `/admin/orders` (daftar pesanan admin), order dropship ditandai dengan badge atau kolom indikator "Dropship"
- [ ] Di halaman detail order admin (`/admin/orders/[id]`), ketika order adalah dropship, seksi pengirim ditampilkan dengan nama pengirim dan nomor telepon pengirim (dari `sender_name` dan `sender_phone`)
- [ ] Order non-dropship tidak menampilkan badge maupun seksi pengirim
- [ ] Tampilan konsisten dengan design system yang sudah ada
