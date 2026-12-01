/**
 * UNIT tests for ticket payment/16 — OVO payload construction.
 *
 * Tests buildOvoPayload() — a pure function exported from midtrans.ts.
 * No network, no database, no mocks needed.
 *
 * Covers:
 *   1. Phone is sent under the correct key: ovo.payer_phone_number
 *      (the old `ovo.phone` key was wrong — Midtrans could not route the
 *      push notification to the payer's OVO app)
 *   2. The phone is trimmed before being sent
 *   3. The generic top-level `expiry` key is REMOVED (OVO has a fixed
 *      65-second window and does not support custom expiry)
 *   4. The old `ovo.phone` key is never present
 *   5. An empty/missing phone throws before any payload is produced
 *   6. The base payload is not mutated (builder returns a copy)
 */
import { describe, expect, it } from "vitest";
import { buildOvoPayload } from "@/src/lib/payments/midtrans";

// ── Helpers ──────────────────────────────────────────────────────────────────

function basePayload(): Record<string, unknown> {
  return {
    transaction_details: { order_id: "TEST-OVO-1", gross_amount: 150000 },
    customer_details: { first_name: "Budi", email: "budi@test.com" },
    item_details: [{ id: "ITEM1", name: "Produk A", price: 150000, quantity: 1 }],
    // Simulate the generic expiry that transaction-service attaches
    expiry: {
      start_time: "2026-12-01 10:00:00 +0700",
      unit: "minutes",
      duration: 1440,
    },
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("buildOvoPayload()", () => {
  it("sends the phone under ovo.payer_phone_number (correct field name)", () => {
    const result = buildOvoPayload(basePayload(), "08123456789");

    expect(result.payment_type).toBe("ovo");
    expect(result).toHaveProperty("ovo");
    const ovo = result.ovo as Record<string, unknown>;
    expect(ovo.payer_phone_number).toBe("08123456789");
  });

  it("never sends the old ovo.phone key", () => {
    const result = buildOvoPayload(basePayload(), "08123456789");

    const ovo = result.ovo as Record<string, unknown>;
    expect(ovo).not.toHaveProperty("phone");
  });

  it("trims whitespace around the phone number", () => {
    const result = buildOvoPayload(basePayload(), "  08123456789  ");

    const ovo = result.ovo as Record<string, unknown>;
    expect(ovo.payer_phone_number).toBe("08123456789");
  });

  it("removes the top-level expiry key (OVO does not support custom expiry)", () => {
    const result = buildOvoPayload(basePayload(), "08123456789");

    expect(result).not.toHaveProperty("expiry");
    expect(result).not.toHaveProperty("custom_expiry");
  });

  it("throws when the phone is empty — no payload is ever built", () => {
    expect(() => buildOvoPayload(basePayload(), "")).toThrow(
      /payerPhoneNumber is required for OVO/,
    );
    expect(() => buildOvoPayload(basePayload(), "    ")).toThrow(
      /payerPhoneNumber is required for OVO/,
    );
  });

  it("does not mutate the base payload object", () => {
    const base = basePayload();
    const originalExpiry = JSON.stringify(base.expiry);

    buildOvoPayload(base, "08123456789");

    // The caller's object still has its expiry — only the returned copy had
    // it removed (the charge handler deletes it on the target itself).
    expect(JSON.stringify(base.expiry)).toBe(originalExpiry);
    expect((base as Record<string, unknown>).payment_type).toBeUndefined();
  });
});
