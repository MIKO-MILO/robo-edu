# 31: Fix `isActiveMember` null-expiry inconsistency

**What to build:** Selaraskan logika pengecekan membership aktif di `transaction-service` dengan helper publik di `src/lib/auth/membership.ts`. Saat ini `transaction-service` mendefinisikan fungsi lokal `isActiveMember` yang mengembalikan `false` ketika `membership_expires_at` adalah `null`, sedangkan helper publik mengembalikan `true` (membership indefinite — misalnya granted manual oleh admin tanpa expiry). Akibatnya, member dengan `null` expiry mendapat harga member di catalog dan cart API, tapi gagal mendapat harga member saat checkout dan order dibuat. Tiket ini mengganti fungsi lokal dengan helper publik (atau menyeragamkan logika null-expiry) sehingga ketiga lapisan (catalog, cart, checkout) konsisten.

**Blocked by:** None (dapat dimulai langsung)

**Status:** ready-for-agent

- [ ] Fungsi `isActiveMember` lokal di `transaction-service.ts` dihapus atau diganti dengan impor dari `src/lib/auth/membership.ts`
- [ ] `membership_expires_at = null` diperlakukan sebagai membership aktif selamanya di seluruh lapisan (catalog API, cart API, dan checkout service)
- [ ] Tidak ada perubahan perilaku untuk user dengan expiry yang terisi — hanya kasus `null` yang terpengaruh
- [ ] Tidak ada migrasi database yang diperlukan
