# 45: Checkout: validasi & payload dropship

**What to build:** Perluas lapisan validasi dan payload builder di `src/lib/checkout/checkout-validation.ts` untuk mendukung field dropship. Saat ini `buildCheckoutRequestBody` dan `validateCheckoutState` tidak mengenal `isDropship`, `senderName`, dan `senderPhone` — sehingga meskipun backend (`checkout-handler.ts` dan `transaction-service.ts`) sudah siap menerima field ini, tidak ada cara bagi frontend untuk mengirimkannya secara tervalidasi. Tiket ini hanya menyentuh lapisan validasi/builder (pure functions, tidak ada React), sehingga dapat langsung diuji dan menjadi fondasi untuk tiket UI dropship berikutnya.

**Blocked by:** `backend/31` — fix isActiveMember null-expiry (agar member dengan null expiry tidak silently ga
gal saat checkout dropship)

**Status:** ready-for-agent

- [ ] `BuildCheckoutBodyInput` diperluas dengan field opsional: `isDropship?: boolean`, `senderName?: string`, `senderPhone?: string`
- [ ] `buildCheckoutRequestBody` menyertakan `isDropship`, `senderName`, `senderPhone` ke body output ketika `isDropship === true`
- [ ] `CheckoutValidationInput` diperluas dengan field opsional yang sesuai
- [ ] `validateCheckoutState` mengembalikan error ketika `isDropship === true` tapi `senderName` atau `senderPhone` kosong
- [ ] Ketika `isDropship` tidak diset atau `false`, perilaku validasi dan builder tidak berubah (backward-compatible)
- [ ] Semua fungsi tetap pure (tidak ada side effect, tidak ada network call) sehingga tetap bisa diuji di environment node-only
