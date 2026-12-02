/**
 * Tests for ticket payment/15:
 * "Guard Validasi State Checkout dan Proteksi Retry untuk Mencegah 400 Bad Request"
 *
 * Unit tests for the pure validation/payload-building module used by the
 * checkout page. The core guarantee under test: a checkout request payload
 * is NEVER produced when mandatory state is incomplete, and retries always
 * send a complete, field-valid payload.
 *
 * No DB, no network — these are pure function tests.
 */
import { describe, expect, it } from "vitest";
import {
  validateCheckoutState,
  buildCheckoutRequestBody,
  newIdempotencyKey,
  type CheckoutAddressState,
  type CheckoutShippingState,
  type CheckoutPaymentState,
} from "@/src/lib/checkout/checkout-validation";

// ── Valid baseline fixtures ────────────────────────────────────────────────────

const validAddress: CheckoutAddressState = {
  id: "addr-1",
  recipient_name: "Budi",
};

const validShipping: CheckoutShippingState = {
  provider_id: "provider-jne",
  service: "REG",
  cost: 15000,
};

const validPayment: CheckoutPaymentState = {
  method: "bank_transfer",
  channel: "bca_va",
};

function fullValidState() {
  return {
    address: validAddress,
    shipping: validShipping,
    payment: validPayment,
    itemCount: 2,
  };
}

// ── validateCheckoutState ──────────────────────────────────────────────────────

describe("validateCheckoutState()", () => {
  it("returns no errors when all mandatory state is present", () => {
    expect(validateCheckoutState(fullValidState())).toEqual([]);
  });

  it("returns a specific address error when address is missing", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      address: null,
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Alamat");
  });

  it("returns a specific address error when address id is blank", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      address: { id: "   ", recipient_name: "Budi" },
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Alamat");
  });

  it("returns a specific shipping error when shipping is missing", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      shipping: null,
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("kurir");
  });

  it("returns a shipping error when provider id is blank", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      shipping: { ...validShipping, provider_id: "" },
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("kurir");
  });

  it("returns a shipping error when cost is negative", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      shipping: { ...validShipping, cost: -1 },
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("kurir");
  });

  it("returns a specific payment error when payment is missing", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      payment: null,
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Metode pembayaran");
  });

  it("returns a payment error when method is blank", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      payment: { ...validPayment, method: " " },
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Metode pembayaran");
  });

  it("returns a specific OVO phone error when channel is ovo without a phone", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      payment: { method: "ovo", channel: "ovo" },
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("OVO");
  });

  it("accepts OVO when the phone is provided", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      payment: { method: "ovo", channel: "ovo", ovoPhone: "08123456789" },
    });
    expect(errors).toEqual([]);
  });

  it("returns an item error when no items are selected", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      itemCount: 0,
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("item");
  });

  it("accumulates multiple specific errors at once", () => {
    const errors = validateCheckoutState({
      address: null,
      shipping: null,
      payment: null,
      itemCount: 0,
    });
    expect(errors).toHaveLength(4);
    expect(errors[0]).toContain("Alamat");
    expect(errors[1]).toContain("kurir");
    expect(errors[2]).toContain("Metode pembayaran");
    expect(errors[3]).toContain("item");
  });
});

// ── buildCheckoutRequestBody ──────────────────────────────────────────────────

describe("buildCheckoutRequestBody()", () => {
  it("builds a complete payload from valid state", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
    });

    expect(body.addressId).toBe("addr-1");
    expect(body.shippingCost).toBe(15000);
    expect(body.providerId).toBe("provider-jne");
    expect(body.paymentMethod).toBe("bank_transfer");
    expect(body.paymentChannel).toBe("bca_va");
  });

  it("THROWS (never builds a payload) when address id is blank", () => {
    expect(() =>
      buildCheckoutRequestBody({
        addressId: "  ",
        shipping: validShipping,
        payment: validPayment,
      }),
    ).toThrow(/Alamat/);
  });

  it("THROWS when the shipping provider is blank", () => {
    expect(() =>
      buildCheckoutRequestBody({
        addressId: "addr-1",
        shipping: { ...validShipping, provider_id: "" },
        payment: validPayment,
      }),
    ).toThrow(/kurir/);
  });

  it("THROWS when the payment channel is blank", () => {
    expect(() =>
      buildCheckoutRequestBody({
        addressId: "addr-1",
        shipping: validShipping,
        payment: { ...validPayment, channel: "" },
      }),
    ).toThrow(/Metode pembayaran/);
  });

  it("includes ovoPhone ONLY for the ovo channel, and only when non-empty", () => {
    const ovoBody = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: { method: "ovo", channel: "ovo", ovoPhone: " 08123456789 " },
    });
    expect(ovoBody.ovoPhone).toBe("08123456789");

    // Non-OVO channel never carries ovoPhone
    const bcaBody = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: { ...validPayment, ovoPhone: "08123456789" },
    });
    expect(bcaBody).not.toHaveProperty("ovoPhone");
  });

  it("omits optional fields entirely (no empty strings) when absent", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
      voucherCode: "  ",
      notes: "   ",
    });

    expect(body).not.toHaveProperty("voucherCode");
    expect(body).not.toHaveProperty("notes");
  });

  it("includes voucher and trimmed notes when present", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
      voucherCode: " PROMO10 ",
      notes: " Tolong hati-hati ",
    });

    expect(body.voucherCode).toBe("PROMO10");
    expect(body.notes).toBe("Tolong hati-hati");
  });

  it("drops empty strings from itemIds and omits the key when nothing remains", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
      itemIds: ["", "   ", "item-1"],
    });
    expect(body.itemIds).toEqual(["item-1"]);

    const empty = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
      itemIds: ["", "  "],
    });
    expect(empty).not.toHaveProperty("itemIds");
  });

  it("truncates notes to 500 characters", () => {
    const longNotes = "a".repeat(600);
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
      notes: longNotes,
    });
    expect((body.notes as string).length).toBe(500);
  });

  it("rounds shipping cost to a whole number", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: { ...validShipping, cost: 15000.7 },
      payment: validPayment,
    });
    expect(body.shippingCost).toBe(15001);
  });
});

// ── Dropship — validateCheckoutState ─────────────────────────────────────────

describe("validateCheckoutState() — dropship", () => {
  it("returns no errors when isDropship is not set (default non-dropship)", () => {
    expect(validateCheckoutState(fullValidState())).toEqual([]);
  });

  it("returns no errors when isDropship is false (explicit non-dropship)", () => {
    expect(
      validateCheckoutState({ ...fullValidState(), isDropship: false }),
    ).toEqual([]);
  });

  it("returns no errors when isDropship is true with both sender fields filled", () => {
    expect(
      validateCheckoutState({
        ...fullValidState(),
        isDropship: true,
        senderName: "Andi",
        senderPhone: "08123456789",
      }),
    ).toEqual([]);
  });

  it("returns a senderName error when isDropship is true but senderName is missing", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      isDropship: true,
      senderPhone: "08123456789",
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Nama pengirim");
  });

  it("returns a senderName error when senderName is blank whitespace", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      isDropship: true,
      senderName: "   ",
      senderPhone: "08123456789",
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Nama pengirim");
  });

  it("returns a senderPhone error when isDropship is true but senderPhone is missing", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      isDropship: true,
      senderName: "Andi",
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("telepon pengirim");
  });

  it("returns a senderPhone error when senderPhone is blank whitespace", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      isDropship: true,
      senderName: "Andi",
      senderPhone: "  ",
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("telepon pengirim");
  });

  it("returns both sender errors when both fields are missing", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      isDropship: true,
    });
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain("Nama pengirim");
    expect(errors[1]).toContain("telepon pengirim");
  });

  it("does not add dropship errors when isDropship is false even if sender fields are absent", () => {
    const errors = validateCheckoutState({
      ...fullValidState(),
      isDropship: false,
      senderName: undefined,
      senderPhone: undefined,
    });
    expect(errors).toEqual([]);
  });
});

// ── Dropship — buildCheckoutRequestBody ──────────────────────────────────────

describe("buildCheckoutRequestBody() — dropship", () => {
  it("omits isDropship, senderName, senderPhone when isDropship is not set", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
    });
    expect(body).not.toHaveProperty("isDropship");
    expect(body).not.toHaveProperty("senderName");
    expect(body).not.toHaveProperty("senderPhone");
  });

  it("omits dropship fields when isDropship is false", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
      isDropship: false,
    });
    expect(body).not.toHaveProperty("isDropship");
    expect(body).not.toHaveProperty("senderName");
    expect(body).not.toHaveProperty("senderPhone");
  });

  it("includes isDropship, senderName, senderPhone (trimmed) when isDropship is true", () => {
    const body = buildCheckoutRequestBody({
      addressId: "addr-1",
      shipping: validShipping,
      payment: validPayment,
      isDropship: true,
      senderName: "  Andi  ",
      senderPhone: " 08123456789 ",
    });
    expect(body.isDropship).toBe(true);
    expect(body.senderName).toBe("Andi");
    expect(body.senderPhone).toBe("08123456789");
  });

  it("THROWS when isDropship is true but senderName is blank", () => {
    expect(() =>
      buildCheckoutRequestBody({
        addressId: "addr-1",
        shipping: validShipping,
        payment: validPayment,
        isDropship: true,
        senderName: "  ",
        senderPhone: "08123456789",
      }),
    ).toThrow(/Nama pengirim/);
  });

  it("THROWS when isDropship is true but senderPhone is blank", () => {
    expect(() =>
      buildCheckoutRequestBody({
        addressId: "addr-1",
        shipping: validShipping,
        payment: validPayment,
        isDropship: true,
        senderName: "Andi",
        senderPhone: "",
      }),
    ).toThrow(/telepon pengirim/);
  });
});

// ── newIdempotencyKey ─────────────────────────────────────────────────────────

describe("newIdempotencyKey()", () => {
  it("returns a valid UUID every call, and a different one each time", () => {
    const key1 = newIdempotencyKey();
    const key2 = newIdempotencyKey();

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    expect(key1).toMatch(uuidRegex);
    expect(key2).toMatch(uuidRegex);
    expect(key1).not.toBe(key2);
  });
});
