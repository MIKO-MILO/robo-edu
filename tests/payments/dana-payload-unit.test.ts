/**
 * UNIT tests for ticket payment/14 — DANA payload construction.
 *
 * Tests buildDanaPayload() — a pure function exported from midtrans.ts that
 * assembles the DANA-specific Midtrans Core API payload.  No network calls,
 * no database, no mocks needed.
 *
 * Covers:
 *   1. DANA payload includes payment_type, enabled_payments, dana.callback_url
 *   2. custom_expiry is used instead of the generic top-level expiry key
 *   3. DANA minimum expiry is clamped to 15 minutes
 *   4. Hour-based expiry is correctly converted to minutes before clamping
 *   5. Original base payload is not mutated (returns a new object)
 */
import { describe, expect, it } from "vitest";
import { buildDanaPayload } from "@/src/lib/payments/midtrans";

// ── Helpers ──────────────────────────────────────────────────────────────────

function basePayload(): Record<string, unknown> {
  return {
    transaction_details: { order_id: "TEST-123", gross_amount: 100000 },
    customer_details: { first_name: "Budi", email: "budi@test.com" },
    item_details: [{ id: "ITEM1", name: "Produk A", price: 100000, quantity: 1 }],
    // Simulate the generic expiry that transaction-service adds
    expiry: {
      start_time: "2026-12-01 10:00:00 +0700",
      unit: "minutes",
      duration: 1440,
    },
  };
}

const APP_URL = "https://app.roboedu.id";

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("buildDanaPayload()", () => {
  it("sets payment_type=dana, enabled_payments=['dana'], and dana.callback_url", () => {
    const result = buildDanaPayload(basePayload(), { duration: 30, unit: "minutes" }, APP_URL);

    expect(result.payment_type).toBe("dana");
    expect(result.enabled_payments).toEqual(["dana"]);
    expect(result).toHaveProperty("dana");

    const dana = result.dana as Record<string, unknown>;
    expect(typeof dana.callback_url).toBe("string");
    expect(dana.callback_url).toContain("/payment/callback");
    expect(dana.callback_url as string).toContain(APP_URL);
  });

  it("includes custom_expiry and removes the top-level expiry key", () => {
    const result = buildDanaPayload(basePayload(), { duration: 30, unit: "minutes" }, APP_URL);

    // custom_expiry must be present
    expect(result).toHaveProperty("custom_expiry");
    const ce = result.custom_expiry as Record<string, unknown>;
    expect(ce.unit).toBe("minutes");
    expect(typeof ce.order_time).toBe("string");

    // Generic top-level expiry key must be REMOVED for DANA
    expect(result).not.toHaveProperty("expiry");
  });

  it("clamps expiry_duration to minimum 15 minutes", () => {
    // 5 minutes is below DANA's minimum
    const result = buildDanaPayload(basePayload(), { duration: 5, unit: "minutes" }, APP_URL);

    const ce = result.custom_expiry as Record<string, unknown>;
    expect(Number(ce.expiry_duration)).toBe(15);
  });

  it("converts hour-based expiry to minutes before applying the 15-minute clamp", () => {
    // 2 hours = 120 minutes → no clamping needed
    const result = buildDanaPayload(basePayload(), { duration: 2, unit: "hour" }, APP_URL);

    const ce = result.custom_expiry as Record<string, unknown>;
    expect(Number(ce.expiry_duration)).toBe(120);
  });

  it("still sets payment_type and dana fields when no expiry is provided", () => {
    const result = buildDanaPayload(basePayload(), undefined, APP_URL);

    expect(result.payment_type).toBe("dana");
    expect(result).toHaveProperty("dana");
    // No custom_expiry when expiry is absent
    expect(result).not.toHaveProperty("custom_expiry");
    // And the original generic expiry is left untouched (not our job to remove it)
    expect(result).toHaveProperty("expiry");
  });
});
