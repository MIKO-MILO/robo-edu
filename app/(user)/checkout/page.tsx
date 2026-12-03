"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Info,
  Loader2,
  AlertCircle,
  User,
  Phone,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { AdminToggleSwitch as ToggleSwitch } from "@/components/ui/toggle-switch";

import { CheckoutSectionHeader } from "@/components/user/checkout/checkout-section-header";
import {
  CheckoutAddressCard,
  CheckoutAddressEmpty,
} from "@/components/user/checkout/checkout-address-card";
import { CheckoutOrderItem } from "@/components/user/checkout/checkout-order-item";
import {
  CheckoutShippingOption,
  type ShippingOption,
} from "@/components/user/checkout/checkout-shipping-option";
import { CheckoutVoucherWidget } from "@/components/user/checkout/checkout-voucher-widget";
import { CheckoutOrderSummary } from "@/components/user/checkout/checkout-order-summary";
import { CheckoutAddressModal } from "@/components/user/checkout/checkout-address-modal";
import {
  AddressForm,
  type AddressFormData,
} from "@/components/user/profile/address-form";
import { getSavedAddressNotes, saveAddressNotes } from "@/lib/address-notes";
import type { SelectedPayment } from "@/components/user/checkout/checkout-payment-method-selector";

import type { UserAddress } from "@/types/user";
import type { CartItemDetail } from "@/types/cart";
import type { CheckoutSummary } from "@/types/order";
import type { ValidateVoucherResponseData } from "@/types/voucher";
import type { MembershipStatus } from "@/types/enums";
import { useCart } from "@/contexts/cart-context";
import {
  validateCheckoutState,
  buildCheckoutRequestBody,
  newIdempotencyKey,
} from "@/src/lib/checkout/checkout-validation";

// ── API response shapes (camelCase from our routes) ───────────────────────────

interface ApiCartItem {
  id: string;
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  variantName: string | null;
  price: number;
  quantity: number;
  stock: number;
  imageUrl: string | null;
  subtotal: number;
}

interface ApiAddress {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  province: string;
  city: string;
  district: string;
  village: string;
  postalCode: string;
  destinationId: number | null;
  destinationLabel: string | null;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Mappers: camelCase API → snake_case types used by components ──────────────

function mapAddress(a: ApiAddress): UserAddress {
  return {
    id: a.id,
    user_id: a.userId,
    label: a.label,
    recipient_name: a.recipientName,
    phone: a.phone,
    address: a.address,
    province: a.province,
    city: a.city,
    district: a.district,
    village: a.village,
    postal_code: a.postalCode,
    destination_id: a.destinationId ?? null,
    destination_label: a.destinationLabel ?? null,
    is_primary: a.isPrimary,
    created_at: a.createdAt,
    updated_at: a.updatedAt,
  };
}

function mapCartItem(item: ApiCartItem): CartItemDetail {
  return {
    id: item.id,
    product_id: item.productId,
    variant_id: item.variantId ?? null,
    product_name: item.name,
    variant_name: item.variantName ?? null,
    image_url: item.imageUrl ?? null,
    unit_price: item.price,
    quantity: item.quantity,
    available_stock: item.stock,
    line_total: item.subtotal,
  };
}

// ── Page component ────────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const router = useRouter();
  const { refreshCart } = useCart();

  // ── Loading / error state ─────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  // ── Data state ────────────────────────────────────────────────────────
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(
    null,
  );
  const [cartItems, setCartItems] = useState<CartItemDetail[]>([]);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [shippingNotice, setShippingNotice] = useState<string | null>(null);
  const [membershipStatus, setMembershipStatus] =
    useState<MembershipStatus>("NOT_MEMBER");

  // ── UI state ──────────────────────────────────────────────────────────
  const [selectedShipping, setSelectedShipping] =
    useState<ShippingOption | null>(null);
  const [notes, setNotes] = useState("");
  const [appliedVoucher, setAppliedVoucher] =
    useState<ValidateVoucherResponseData | null>(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [editingAddressData, setEditingAddressData] =
    useState<AddressFormData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] =
    useState<SelectedPayment | null>(null);

  // ── Dropship state (ticket frontend/46) ────────────────────────────────
  // Toggle dan form pengirim hanya relevan untuk MEMBER aktif; non-member
  // tidak pernah melihat UI ini (isMember guard di render).
  const [isDropship, setIsDropship] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");

  // ── Idempotency key — generated once per page load, rotated on failure ──
  const idempotencyKey = useRef(newIdempotencyKey());

  // Cart item IDs yang ikut dihitung ongkir (dibaca dari sessionStorage saat
  // load). Dipakai ulang ketika alamat berubah agar berat tetap konsisten.
  const checkoutItemIdsRef = useRef<string[] | null>(null);

  // ── Hitung ongkir asli (RajaOngkir) untuk alamat terpilih ─────────────
  // Server menghitung ulang berdasarkan wilayah tujuan + berat item keranjang.
  // Bila origin/RajaOngkir belum dikonfigurasi atau gagal, opsi tarif
  // perkiraan dari /api/shipping-providers tetap dipakai dan user diberi tahu.
  const loadShippingCost = useCallback(
    async (address: UserAddress | null, itemIds: string[] | null) => {
      if (!address || !address.destination_id) {
        setShippingNotice(
          address
            ? "Alamat ini belum punya ID wilayah (pilih via pencarian wilayah). Ongkir memakai tarif perkiraan."
            : null,
        );
        return;
      }
      try {
        const res = await fetch("/api/shipping/cost", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            addressId: address.id,
            itemIds: itemIds ?? undefined,
          }),
        });
        const json: {
          success: boolean;
          message?: string;
          data?: ShippingOption[];
        } = await res.json();

        if (!res.ok || !json.success) {
          setShippingNotice(
            json.message ?? "Gagal menghitung ongkir. Memakai tarif perkiraan.",
          );
          return;
        }

        const options = json.data ?? [];
        if (options.length === 0) {
          setShippingNotice("Tidak ada kurir yang melayani rute ini.");
          return;
        }
        setShippingOptions(options);
        setSelectedShipping(options.find((o) => o.available !== false) ?? null);
        setShippingNotice(null);
      } catch {
        setShippingNotice("Gagal menghitung ongkir. Memakai tarif perkiraan.");
      }
    },
    [],
  );

  // ── Initial data fetch ────────────────────────────────────────────────
  const fetchPageData = useCallback(async () => {
    try {
      // Read the selection made on the cart page (written by cart/page.tsx
      // before navigating here). Falls back to null when absent, which means
      // "use all cart items" — preserving the previous behaviour.
      let selectedCartIds: string[] | null = null;
      try {
        const raw = sessionStorage.getItem("checkout_selected_ids");
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (
            Array.isArray(parsed) &&
            parsed.length > 0 &&
            parsed.every((v) => typeof v === "string")
          ) {
            selectedCartIds = parsed as string[];
          }
        }
      } catch {
        // sessionStorage unavailable or JSON malformed — fall back to full cart
      }

      const [addrRes, cartRes, shippingRes, membershipRes] = await Promise.all([
        fetch("/api/profile/addresses"),
        fetch("/api/cart"),
        fetch("/api/shipping-providers"),
        fetch("/api/membership/me"),
      ]);

      const [addrJson, cartJson, shippingJson] = await Promise.all([
        addrRes.json(),
        cartRes.json(),
        shippingRes.json(),
      ]);

      // Membership fetch dikonsumsi terpisah — gagal tidak menghentikan checkout
      if (membershipRes.ok) {
        try {
          const membershipJson = await membershipRes.json();
          if (membershipJson?.data?.membership_status) {
            setMembershipStatus(
              membershipJson.data.membership_status as MembershipStatus,
            );
          }
        } catch {
          // JSON parse gagal — biarkan status tetap NOT_MEMBER
        }
      }

      if (!addrRes.ok)
        throw new Error(addrJson.message ?? "Gagal memuat alamat.");
      if (!cartRes.ok)
        throw new Error(cartJson.message ?? "Gagal memuat keranjang.");
      if (!shippingRes.ok)
        throw new Error(shippingJson.message ?? "Gagal memuat opsi kurir.");

      const mappedAddresses: UserAddress[] = (
        addrJson.data as ApiAddress[]
      ).map(mapAddress);
      const allItems: CartItemDetail[] = (
        cartJson.data.items as ApiCartItem[]
      ).map(mapCartItem);

      // Apply selection filter: when selectedCartIds is set, show only those
      // items. If the filtered result is empty (IDs no longer in cart), the
      // existing empty-cart guard below will redirect back to /cart.
      const mappedItems: CartItemDetail[] =
        selectedCartIds !== null
          ? allItems.filter((item) => selectedCartIds!.includes(item.id))
          : allItems;

      const options: ShippingOption[] = shippingJson.data as ShippingOption[];

      if (mappedItems.length === 0) {
        router.replace("/cart");
        return;
      }

      const primaryAddress =
        mappedAddresses.find((a) => a.is_primary) ?? mappedAddresses[0] ?? null;
      checkoutItemIdsRef.current = selectedCartIds;

      setAddresses(mappedAddresses);
      setSelectedAddress(primaryAddress);
      setCartItems(mappedItems);
      // Opsi tarif perkiraan dipakai dulu sebagai fallback, lalu dicoba
      // dihitung ulang dengan ongkir asli RajaOngkir untuk alamat terpilih.
      setShippingOptions(options);
      setSelectedShipping(options.find((o) => o.available !== false) ?? null);
      void loadShippingCost(primaryAddress, selectedCartIds);
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : "Gagal memuat halaman checkout.",
      );
    } finally {
      setPageLoading(false);
    }
  }, [router, loadShippingCost]);

  // Muat data awal checkout. fetchPageData menjalankan beberapa fetch async dan
  // baru memanggil setState di dalam callback-nya (setelah await) — bukan
  // sinkron di body effect. Karena itu pemanggilannya dilewatkan Promise
  // callback agar lint `react-hooks/set-state-in-effect` tidak salah membaca
  // pemicu fetch sebagai setState sinkron di dalam effect.
  useEffect(() => {
    void Promise.resolve().then(fetchPageData);
  }, [fetchPageData]);

  // Retry dari layar error. setState dipanggil di event handler (bukan di dalam
  // effect) supaya tidak memicu lint `react-hooks/set-state-in-effect`.
  function retryLoad() {
    setPageError(null);
    setPageLoading(true);
    void fetchPageData();
  }

  // Sinkronkan catatan pengiriman saat alamat terpilih berubah.
  // Memakai pola React "adjust state during render" (bandingkan id alamat dengan
  // render sebelumnya) agar tidak memanggil setState di dalam useEffect —
  // menghindari lint `react-hooks/set-state-in-effect` tanpa di-disable.
  const [prevSelectedAddressId, setPrevSelectedAddressId] = useState<
    string | null
  >(selectedAddress?.id ?? null);
  const selectedAddressId = selectedAddress?.id ?? null;
  if (selectedAddressId !== prevSelectedAddressId) {
    setPrevSelectedAddressId(selectedAddressId);
    setNotes(
      selectedAddress
        ? getSavedAddressNotes({
            recipientName: selectedAddress.recipient_name,
            phone: selectedAddress.phone,
            address: selectedAddress.address,
            postalCode: selectedAddress.postal_code,
          })
        : "",
    );
  }

  // ── Derived summary ───────────────────────────────────────────────────
  const subtotal = cartItems.reduce((sum, item) => sum + item.line_total, 0);
  const shippingCost = selectedShipping?.cost ?? 0;
  const discountAmount = appliedVoucher?.estimated_discount ?? 0;
  // Tax 8% — preview di client, kalkulasi final dilakukan server-side saat submit
  const taxAmount = Math.floor((subtotal - discountAmount) * 0.08);
  const total = subtotal + shippingCost - discountAmount + taxAmount;

  const checkoutSummary: CheckoutSummary = {
    subtotal,
    shipping_cost: shippingCost,
    discount_amount: discountAmount,
    tax_amount: taxAmount,
    total,
    items: cartItems.map((item) => ({
      product_id: item.product_id,
      variant_id: item.variant_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      line_total: item.line_total,
    })),
  };

  const isMember = membershipStatus === "MEMBER";
  // Aktif hanya jika user adalah MEMBER dan toggle dinyalakan — double guard
  // supaya non-member tidak pernah bisa mengirim field dropship ke backend.
  const dropshipActive = isMember && isDropship;

  // ── Pre-submit validation (ticket payment/15) ─────────────────────────
  // Recomputed on every render — covers address, kurir, metode bayar (+ OVO
  // phone), item count, and dropship sender fields (ticket frontend/46).
  // The submit button stays disabled while any error is present, and
  // handleSubmitOrder refuses to send a request.
  const validationErrors = validateCheckoutState({
    address: selectedAddress
      ? {
          id: selectedAddress.id,
          recipient_name: selectedAddress.recipient_name,
        }
      : null,
    shipping: selectedShipping
      ? {
          provider_id: selectedShipping.provider_id,
          service: selectedShipping.service,
          cost: selectedShipping.cost,
        }
      : null,
    payment: selectedPayment
      ? {
          method: selectedPayment.method.method,
          channel: selectedPayment.method.channel,
          ovoPhone: selectedPayment.ovoPhone,
        }
      : null,
    itemCount: cartItems.length,
    isDropship: dropshipActive,
    senderName: dropshipActive ? senderName : undefined,
    senderPhone: dropshipActive ? senderPhone : undefined,
  });
  const canSubmit =
    validationErrors.length === 0 && !isSubmitting && !pageLoading;

  // ── Voucher handler ───────────────────────────────────────────────────
  // Fungsi validasi dipakai baik saat user menekan "Terapkan" maupun saat
  // revalidasi otomatis ketika subtotal berubah (item cart diedit).
  async function validateVoucherCode(
    code: string,
    currentSubtotal: number,
  ): Promise<{
    success: boolean;
    data?: ValidateVoucherResponseData;
    error?: string;
  }> {
    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: currentSubtotal }),
      });
      const json = await res.json();
      if (!res.ok) return { success: false, error: json.message };
      return { success: true, data: json.data as ValidateVoucherResponseData };
    } catch {
      return { success: false, error: "Gagal memvalidasi voucher." };
    }
  }

  async function handleApplyVoucher(
    code: string,
  ): Promise<{ success: boolean; error?: string }> {
    const result = await validateVoucherCode(code, subtotal);
    if (result.success && result.data) {
      setAppliedVoucher(result.data);
    }
    return { success: result.success, error: result.error };
  }

  // ── Revalidasi voucher saat subtotal berubah ──────────────────────────
  // Dipanggil via useEffect ketika subtotal atau appliedVoucher.code berubah.
  // Jika voucher sudah tidak valid (misal subtotal turun di bawah minimum),
  // voucher dilepas otomatis dan user diberitahu melalui submitError sementara.
  useEffect(() => {
    if (!appliedVoucher) return;

    // Subtotal 0 berarti cart kosong — tidak ada yang perlu direvalidasi.
    // (Dalam kondisi ini halaman mengalihkan ke /cart, jadi state voucher tidak
    // lagi relevan dan tidak perlu di-set di dalam effect.)
    if (subtotal === 0) return;

    let cancelled = false;
    validateVoucherCode(appliedVoucher.code, subtotal).then((result) => {
      if (cancelled) return;
      if (result.success && result.data) {
        // Update estimated_discount sesuai subtotal terbaru
        setAppliedVoucher(result.data);
      } else {
        // Voucher tidak lagi valid — lepas otomatis
        setAppliedVoucher(null);
        setSubmitError(
          result.error
            ? `Voucher dilepas: ${result.error}`
            : "Voucher tidak lagi memenuhi syarat dan telah dilepas.",
        );
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  // ── Address form inline handlers ───────────────────────────────────────
  function openAddAddressForm() {
    setEditingAddressId(null);
    setEditingAddressData(null);
    setIsAddressFormOpen(true);
  }

  function openEditAddressForm(addr: UserAddress) {
    setEditingAddressId(addr.id);
    setEditingAddressData({
      label: addr.label ?? "",
      recipientName: addr.recipient_name,
      phone: addr.phone,
      address: addr.address,
      province: addr.province,
      city: addr.city,
      district: addr.district,
      village: addr.village ?? "",
      postalCode: addr.postal_code ?? "",
      destinationId: addr.destination_id ?? null,
      destinationLabel: addr.destination_label ?? null,
      isPrimary: addr.is_primary,
      notes: getSavedAddressNotes({
        recipientName: addr.recipient_name,
        phone: addr.phone,
        address: addr.address,
        postalCode: addr.postal_code,
      }),
    });
    setIsAddressFormOpen(true);
  }

  async function handleSaveAddress(data: AddressFormData) {
    const isEditing = Boolean(editingAddressId);
    const url = isEditing
      ? `/api/profile/addresses/${editingAddressId}`
      : "/api/profile/addresses";

    const res = await fetch(url, {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message ?? "Gagal menyimpan alamat.");

    saveAddressNotes(data, data.notes ?? "");
    setNotes((data.notes ?? "").trim());
    await fetchPageData();
  }

  // ── Submit order ──────────────────────────────────────────────────────
  async function handleSubmitOrder() {
    // Guard: pre-submit validation — specific message per invalid field.
    // The request is NEVER sent while any mandatory state is missing.
    if (validationErrors.length > 0) {
      setSubmitError(validationErrors[0]);
      return;
    }
    if (!selectedAddress || !selectedShipping || !selectedPayment) {
      // Defence in depth — validateCheckoutState should have caught this
      setSubmitError(
        "Data checkout belum lengkap. Periksa kembali isian Anda.",
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    // Revalidasi voucher sekali lagi tepat sebelum submit untuk mencegah
    // race condition (voucher bisa diklaim orang lain di sela-sela waktu ini)
    let finalVoucherCode: string | undefined = undefined;
    if (appliedVoucher) {
      const check = await validateVoucherCode(appliedVoucher.code, subtotal);
      if (check.success && check.data) {
        finalVoucherCode = check.data.code;
        setAppliedVoucher(check.data); // refresh estimasi
      } else {
        setAppliedVoucher(null);
        setSubmitError(
          check.error
            ? `Voucher tidak valid saat checkout: ${check.error}`
            : "Voucher sudah tidak berlaku. Silakan coba lagi tanpa voucher.",
        );
        setIsSubmitting(false);
        return;
      }
    }

    try {
      // Read the selected IDs one more time from sessionStorage — the same
      // values that were used to filter the displayed items.
      let itemIds: string[] | undefined;
      try {
        const raw = sessionStorage.getItem("checkout_selected_ids");
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (
            Array.isArray(parsed) &&
            parsed.length > 0 &&
            parsed.every((v) => typeof v === "string")
          ) {
            itemIds = parsed as string[];
          }
        }
      } catch {
        // sessionStorage unavailable — omit itemIds (backend falls back to all items)
      }

      // Build the request body through the shared builder — it guarantees
      // no empty/invalid fields are ever sent, so a retry after failure
      // always transmits a complete payload (ticket payment/15).
      const requestBody = buildCheckoutRequestBody({
        addressId: selectedAddress.id,
        shipping: {
          provider_id: selectedShipping.provider_id,
          service: selectedShipping.service,
          cost: selectedShipping.cost,
        },
        payment: {
          method: selectedPayment!.method.method,
          channel: selectedPayment!.method.channel,
          ovoPhone: selectedPayment!.ovoPhone,
        },
        voucherCode: finalVoucherCode,
        notes,
        itemIds,
        // Dropship (ticket frontend/46) — hanya dikirim saat toggle aktif.
        // validasi ticket frontend/45 menjamin kedua field terisi di sini.
        isDropship: dropshipActive,
        senderName: dropshipActive ? senderName : undefined,
        senderPhone: dropshipActive ? senderPhone : undefined,
      });

      const res = await fetch("/api/checkout/midtrans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey.current,
        },
        body: JSON.stringify(requestBody),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Gagal membuat pesanan.");

      // Clear the selection from sessionStorage now that the order is placed.
      // This ensures a subsequent checkout of the remaining cart items starts
      // fresh (falls back to all items) rather than reusing the stale selection.
      try {
        sessionStorage.removeItem("checkout_selected_ids");
      } catch {
        // sessionStorage unavailable — not critical
      }

      // Redirect ke halaman pembayaran dedicated (Snap popup) — bukan ke hosted Midtrans page
      router.push(`/payment/${json.data.orderId}`);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.";
      setSubmitError(errMsg);
      setIsSubmitting(false);
      // Rotate idempotency key agar retry diperlakukan sebagai request baru
      idempotencyKey.current = newIdempotencyKey();

      // Sinkronkan ulang CartContext saat charge payment gateway gagal (422).
      // Backend sudah mengembalikan item keranjang ke DB (ticket payment/13),
      // jadi kita refresh supaya sidebar cart dan halaman keranjang menampilkan
      // item dengan benar — tanpa error "404 Item tidak ditemukan".
      if (
        errMsg.includes("PAYMENT_CHARGE_FAILED") ||
        errMsg.includes("payment gateway")
      ) {
        void refreshCart();
      }
    }
  }

  // ── Loading screen ────────────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="font-body text-sm">Memuat halaman checkout…</p>
        </div>
      </div>
    );
  }

  // ── Error screen ──────────────────────────────────────────────────────
  if (pageError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <p className="font-body text-sm text-muted-foreground">{pageError}</p>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={retryLoad}>
              Coba Lagi
            </Button>
            <Link href="/cart">
              <Button variant="primary" size="sm">
                Kembali ke Keranjang
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Main page ─────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 sm:pt-40 lg:pt-44 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-foreground tracking-tight">
              Checkout
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Konfirmasi detail pengiriman &amp; pesanan kit edukasi Anda
            </p>
          </div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 px-4 h-8 rounded-full border border-primary bg-card hover:bg-primary-100/40 text-foreground font-body font-semibold text-xs transition-all shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-primary" />
            Kembali ke Keranjang
          </Link>
        </div>
      </section>

      {/* Main 2-Column Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── LEFT COLUMN ─────────────────────────────────────────── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Section 1 — Alamat (dropship: label berubah, ticket frontend/46) */}
            <section className="bg-card rounded-2xl p-6 shadow-sm">
              <CheckoutSectionHeader
                title={
                  dropshipActive ? "Alamat Pembeli Akhir" : "Alamat Pengiriman"
                }
                subtitle={
                  dropshipActive
                    ? "Alamat tujuan akhir — dibaca oleh pembeli dari Anda, bukan RoboEdu"
                    : "Pastikan rincian alamat dan kontak penerima sudah tepat"
                }
                rightElement={
                  <Button
                    onClick={() => setIsAddressModalOpen(true)}
                    variant="primary"
                    size="xs"
                    className="rounded-full shadow-xs"
                  >
                    + Ganti Alamat
                  </Button>
                }
              />

              {selectedAddress ? (
                <CheckoutAddressCard
                  address={selectedAddress}
                  onManage={() => setIsAddressModalOpen(true)}
                  onEdit={() => openEditAddressForm(selectedAddress)}
                  onChangeAddress={() => setIsAddressModalOpen(true)}
                  notes={notes}
                />
              ) : (
                <CheckoutAddressEmpty onAddNew={openAddAddressForm} />
              )}

              {/* Dropship — hanya MEMBER aktif yang melihat toggle & form */}
              {isMember && (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-border bg-muted/40 px-4 py-3">
                    <ToggleSwitch
                      id="dropship-toggle"
                      checked={isDropship}
                      onChange={setIsDropship}
                      label="Kirim sebagai Dropship"
                      helperText="Nama dan nomor telepon Anda akan tercetak pada resi paket, bukan nama RoboEdu."
                    />
                  </div>

                  {dropshipActive && (
                    <div className="rounded-xl border border-primary/30 bg-accent-soft-blue/20 px-4 py-4 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-foreground">
                        Data Pengirim (tercetak di resi)
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                          <input
                            id="dropship-sender-name"
                            type="text"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder="Nama pengirim, mis. Toko Robotik Andi"
                            maxLength={150}
                            autoComplete="name"
                            className="w-full h-10 rounded-lg border border-border bg-background pl-9 pr-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                          <input
                            id="dropship-sender-phone"
                            type="tel"
                            value={senderPhone}
                            onChange={(e) => setSenderPhone(e.target.value)}
                            placeholder="Nomor telepon pengirim, mis. 08123456789"
                            maxLength={30}
                            autoComplete="tel"
                            className="w-full h-10 rounded-lg border border-border bg-background pl-9 pr-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </div>
                      </div>
                      {(senderName.trim() === "" ||
                        senderPhone.trim() === "") && (
                        <p className="text-xs text-destructive">
                          Nama dan nomor telepon pengirim wajib diisi untuk
                          pesanan dropship.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Section 2 — Items */}
            <section className="bg-card rounded-2xl p-6 shadow-sm">
              <CheckoutSectionHeader
                title={`Item Pesanan (${cartItems.length} Produk)`}
                subtitle="Diambil langsung dari kuota produksi RoboEdu"
              />

              <div className="space-y-3">
                {cartItems.map((item) => (
                  <CheckoutOrderItem
                    key={item.id}
                    item={item}
                    membershipStatus={membershipStatus}
                  />
                ))}
              </div>

              <div className="mt-4 p-3 rounded-xl bg-accent-soft-blue/30 flex items-center gap-2.5 text-xs text-foreground font-medium">
                <Info className="w-4 h-4 text-primary shrink-0" />
                Semua pesanan dicek QC oleh teknisi RoboEdu dan dikemas aman
                dengan bubble wrap berlapis tebal.
              </div>
            </section>

            {/* Section 3 — Kurir */}
            <section className="bg-card rounded-2xl p-6 shadow-sm">
              <CheckoutSectionHeader
                title="Pilihan Layanan Kurir"
                subtitle="Pengiriman resmi terintegrasi dengan tracking otomatis"
              />

              {shippingNotice && (
                <div className="mb-3 flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-body">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  {shippingNotice}
                </div>
              )}

              <div className="space-y-3">
                {shippingOptions.map((option) => (
                  <CheckoutShippingOption
                    key={`${option.provider_id}-${option.service}`}
                    option={option}
                    isSelected={
                      selectedShipping?.provider_id === option.provider_id
                    }
                    onSelect={setSelectedShipping}
                  />
                ))}
              </div>
            </section>
          </div>

          {/* ── RIGHT COLUMN — sticky ────────────────────────────────── */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <CheckoutVoucherWidget
              appliedVoucher={appliedVoucher}
              onApply={handleApplyVoucher}
              onRemove={() => setAppliedVoucher(null)}
            />

            {/* Submit error */}
            {submitError && (
              <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-body">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                {submitError}
              </div>
            )}

            <CheckoutOrderSummary
              summary={checkoutSummary}
              selectedShippingLabel={
                selectedShipping
                  ? `${selectedShipping.provider_name} ${selectedShipping.service_label}`
                  : "Belum dipilih"
              }
              voucherCode={appliedVoucher?.code ?? null}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmitOrder}
              selectedPayment={selectedPayment}
              onPaymentChange={setSelectedPayment}
              canSubmit={canSubmit}
              validationErrors={validationErrors}
            />
          </div>
        </div>
      </main>

      {/* Address picker modal */}
      <CheckoutAddressModal
        open={isAddressModalOpen}
        onOpenChange={(open) => {
          if (!open) setIsAddressModalOpen(false);
        }}
        addresses={addresses}
        selectedAddressId={selectedAddress?.id ?? null}
        onSelect={(addr) => {
          setSelectedAddress(addr);
          setIsAddressModalOpen(false);
          void loadShippingCost(addr, checkoutItemIdsRef.current);
        }}
        onAddNew={() => {
          setIsAddressModalOpen(false);
          openAddAddressForm();
        }}
        onEdit={(addr) => {
          setIsAddressModalOpen(false);
          openEditAddressForm(addr);
        }}
      />

      {/* Inline Add / Edit Address Form */}
      <AddressForm
        open={isAddressFormOpen}
        onClose={() => setIsAddressFormOpen(false)}
        initialData={editingAddressData}
        isFirstAddress={addresses.length === 0}
        onSave={handleSaveAddress}
      />
    </div>
  );
}
