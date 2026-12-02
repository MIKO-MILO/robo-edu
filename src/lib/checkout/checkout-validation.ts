/**
 * Pre-submit validation for the checkout page (ticket payment/15).
 *
 * Pure functions — no React, no network, no DOM — so they can be unit tested
 * in the node-only vitest environment and reused by the checkout page.
 *
 * Two responsibilities:
 *   1. validateCheckoutState() — returns a SPECIFIC error message for every
 *      missing/invalid mandatory field (address, shipping, payment method,
 *      OVO phone, selected items). The submit handler refuses to send any
 *      request while this list is non-empty.
 *   2. buildCheckoutRequestBody() — assembles the POST /api/checkout/midtrans
 *      body ONLY from valid state, never emitting empty/invalid fields, so a
 *      retry after a failed attempt always sends a complete payload.
 */

// ── Input shapes ─────────────────────────────────────────────────────────────

export interface CheckoutAddressState {
  id: string;
  recipient_name: string;
}

export interface CheckoutShippingState {
  provider_id: string;
  service: string;
  cost: number;
}

export interface CheckoutPaymentState {
  /** Midtrans payment_type, e.g. "bank_transfer" | "gopay" | "ovo" */
  method: string;
  /** Midtrans channel, e.g. "bca_va" | "qris" | "ovo" */
  channel: string;
  /** Required only when channel === "ovo" */
  ovoPhone?: string;
}

export interface CheckoutValidationInput {
  address: CheckoutAddressState | null;
  shipping: CheckoutShippingState | null;
  payment: CheckoutPaymentState | null;
  /** Number of cart items currently displayed on the page */
  itemCount: number;
  /** When true, senderName and senderPhone are required. */
  isDropship?: boolean;
  /** Nama pengirim untuk pesanan dropship. Required when isDropship === true. */
  senderName?: string;
  /** Nomor telepon pengirim untuk pesanan dropship. Required when isDropship === true. */
  senderPhone?: string;
}

// ── Validation ───────────────────────────────────────────────────────────────

/**
 * Validate every mandatory piece of checkout state.
 *
 * Returns an array of user-readable (Indonesian) error messages, one per
 * invalid field. An empty array means the checkout request may be sent.
 */
export function validateCheckoutState(
  state: CheckoutValidationInput,
): string[] {
  const errors: string[] = [];

  if (!state.address || !state.address.id.trim()) {
    errors.push("Alamat pengiriman belum dipilih.");
  }

  if (
    !state.shipping ||
    !state.shipping.provider_id.trim() ||
    !state.shipping.service.trim() ||
    !Number.isFinite(state.shipping.cost) ||
    state.shipping.cost < 0
  ) {
    errors.push("Layanan kurir dan biaya pengiriman belum dipilih.");
  }

  if (
    !state.payment ||
    !state.payment.method.trim() ||
    !state.payment.channel.trim()
  ) {
    errors.push("Metode pembayaran belum dipilih.");
  } else if (
    state.payment.channel === "ovo" &&
    !(state.payment.ovoPhone ?? "").trim()
  ) {
    errors.push("Nomor HP OVO wajib diisi untuk pembayaran OVO.");
  }

  if (state.isDropship === true) {
    if (!(state.senderName ?? "").trim()) {
      errors.push("Nama pengirim wajib diisi untuk pesanan dropship.");
    }
    if (!(state.senderPhone ?? "").trim()) {
      errors.push("Nomor telepon pengirim wajib diisi untuk pesanan dropship.");
    }
  }

  if (state.itemCount <= 0) {
    errors.push("Tidak ada item yang di-checkout. Kembali ke keranjang.");
  }

  return errors;
}

// ── Payload assembly ──────────────────────────────────────────────────────────

export interface BuildCheckoutBodyInput {
  addressId: string;
  shipping: CheckoutShippingState;
  payment: CheckoutPaymentState;
  voucherCode?: string;
  notes?: string;
  /** Cart item IDs selected for this order; undefined = all items */
  itemIds?: string[];
  /** When true, senderName and senderPhone are included in the payload. */
  isDropship?: boolean;
  /** Nama pengirim untuk pesanan dropship. Required when isDropship === true. */
  senderName?: string;
  /** Nomor telepon pengirim untuk pesanan dropship. Required when isDropship === true. */
  senderPhone?: string;
}

/**
 * Build the POST /api/checkout/midtrans request body.
 *
 * Guards: throws when any mandatory field is invalid (defence in depth —
 * validateCheckoutState should already have caught it). Optional fields are
 * only included when non-empty so a retry never sends empty strings.
 */
export function buildCheckoutRequestBody(
  input: BuildCheckoutBodyInput,
): Record<string, unknown> {
  const validation = validateCheckoutState({
    address: { id: input.addressId, recipient_name: "" },
    shipping: input.shipping,
    payment: input.payment,
    itemCount: 1, // item presence is the caller's responsibility
    isDropship: input.isDropship,
    senderName: input.senderName,
    senderPhone: input.senderPhone,
  });
  if (validation.length > 0) {
    throw new Error(
      `Checkout state invalid — refusing to build payload: ${validation.join(" ")}`,
    );
  }

  const body: Record<string, unknown> = {
    addressId: input.addressId.trim(),
    shippingCost: Math.round(input.shipping.cost),
    providerId: input.shipping.provider_id.trim(),
    paymentMethod: input.payment.method.trim(),
    paymentChannel: input.payment.channel.trim(),
  };

  // OVO phone — only sent for the OVO channel, only when non-empty
  if (input.payment.channel === "ovo") {
    const phone = (input.payment.ovoPhone ?? "").trim();
    if (phone) body.ovoPhone = phone;
  }

  // Dropship fields — only included when isDropship is explicitly true
  if (input.isDropship === true) {
    body.isDropship = true;
    const senderName = (input.senderName ?? "").trim();
    if (senderName) body.senderName = senderName;
    const senderPhone = (input.senderPhone ?? "").trim();
    if (senderPhone) body.senderPhone = senderPhone;
  }

  // Optional fields — included only when non-empty
  const voucher = (input.voucherCode ?? "").trim();
  if (voucher) body.voucherCode = voucher;

  const notes = (input.notes ?? "").trim();
  if (notes) body.notes = notes.slice(0, 500);

  // Selected cart item IDs — filtered to non-empty strings
  if (Array.isArray(input.itemIds)) {
    const ids = input.itemIds.filter((id) => typeof id === "string" && id.trim() !== "");
    if (ids.length > 0) body.itemIds = ids;
  }

  return body;
}

/** Generate a fresh Idempotency-Key for a new checkout attempt. */
export function newIdempotencyKey(): string {
  // crypto.randomUUID is available in all modern browsers + node
  return crypto.randomUUID();
}
