/**
 * INTEGRATION tests for ticket payment/14 — gateway error diagnostics.
 *
 * Tests call the full POST /api/checkout/midtrans route handler with
 * chargeCoreApi mocked (same pattern as checkout-core-api.test.ts).
 *
 * Covers:
 *   1. Generic Midtrans error → 422 PAYMENT_CHARGE_FAILED with friendly message
 *   2. "Feature not available" / 406 error → CHANNEL_NOT_ACTIVE hint in response
 *   3. Client response does not expose credentials or internal stack traces
 *   4. Gateway error details are logged server-side (console.error called)
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import crypto from "node:crypto";
import { NextRequest } from "next/server";

import { POST as checkout } from "@/app/api/checkout/midtrans/route";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/src/lib/auth/session";
import { setSessionCookie } from "@/tests/stubs/next-headers";
import { testDb } from "@/tests/helpers/db";
import * as schema from "@/src/db/schema";
import { and, eq } from "drizzle-orm";
import { FIXTURE_IDS } from "@/tests/helpers/fixtures";

// ── Mock chargeCoreApi — same pattern as checkout-core-api.test.ts ───────────
const mockCharge = vi.fn();

vi.mock("@/src/lib/payments/midtrans", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/src/lib/payments/midtrans")>();
  return {
    ...original,
    chargeCoreApi: (...args: unknown[]) => mockCharge(...args),
  };
});

vi.mock("@sentry/nextjs", () => ({
  captureMessage: vi.fn(),
  captureException: vi.fn(),
}));

vi.mock("@/src/lib/queue/email-queue", () => ({
  enqueueEmail: vi.fn().mockResolvedValue(undefined),
}));

// ── Helpers ──────────────────────────────────────────────────────────────────

function asUser(userId: string) {
  setSessionCookie(SESSION_COOKIE_NAME, createSessionToken(userId, false));
}

function checkoutRequest(
  body: Record<string, unknown>,
  idempotencyKey = crypto.randomUUID(),
): NextRequest {
  return new NextRequest("http://localhost/api/checkout/midtrans", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "idempotency-key": idempotencyKey,
    },
    body: JSON.stringify(body),
  });
}

function danaCheckoutBody(addressId = FIXTURE_IDS.address): Record<string, unknown> {
  return {
    addressId,
    shippingCost: 15000,
    providerId: FIXTURE_IDS.shippingProvider,
    paymentMethod: "dana",
    paymentChannel: "dana",
  };
}

async function addToCart(userId: string, variantId: string, quantity = 1) {
  const db = testDb();
  let [cart] = await db
    .select({ id: schema.carts.id })
    .from(schema.carts)
    .where(eq(schema.carts.userId, userId))
    .limit(1);
  if (!cart) {
    const cartId = crypto.randomUUID();
    await db.insert(schema.carts).values({ id: cartId, userId });
    cart = { id: cartId };
  }
  const existing = await db
    .select({ id: schema.cartItems.id })
    .from(schema.cartItems)
    .where(
      and(
        eq(schema.cartItems.cartId, cart.id),
        eq(schema.cartItems.variantId, variantId),
      ),
    )
    .limit(1);
  if (existing[0]) {
    await db.update(schema.cartItems).set({ quantity }).where(eq(schema.cartItems.id, existing[0].id));
  } else {
    await db.insert(schema.cartItems).values({
      id: crypto.randomUUID(),
      cartId: cart.id,
      productId: FIXTURE_IDS.product,
      variantId,
      quantity,
    });
  }
}

beforeEach(() => {
  vi.clearAllMocks();
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("gateway error diagnostics (integration)", () => {
  it("returns 422 PAYMENT_CHARGE_FAILED with friendly message on generic charge error", async () => {
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);
    asUser(FIXTURE_IDS.regularUser);

    mockCharge.mockRejectedValueOnce(new Error("Connection timeout"));

    const res = await checkout(checkoutRequest(danaCheckoutBody()));
    expect(res.status).toBe(422);

    const json = await res.json();
    expect(json.error).toBe("PAYMENT_CHARGE_FAILED");
    expect(typeof json.message).toBe("string");
    expect(json.message.length).toBeGreaterThan(5);
  });

  it("returns CHANNEL_NOT_ACTIVE hint when gateway returns 406 / feature not available", async () => {
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);
    asUser(FIXTURE_IDS.regularUser);

    // Simulate a Midtrans 406 error — typical in Sandbox for unsupported channels
    // The error must include "feature not available" or "406" in its message
    // so transaction-service embeds it in the PAYMENT_CHARGE_FAILED throw.
    const sandboxError = new Error("Feature not available for sandbox [gateway: 406]");
    mockCharge.mockRejectedValueOnce(sandboxError);

    vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await checkout(checkoutRequest(danaCheckoutBody()));
    expect(res.status).toBe(422);

    const json = await res.json();
    expect(json.error).toBe("PAYMENT_CHARGE_FAILED");
    expect(json.hint).toBe("CHANNEL_NOT_ACTIVE");
    // Message should be user-friendly Indonesian, not raw error dump
    expect(json.message).toContain("belum aktif");

    vi.restoreAllMocks();
  });

  it("logs gateway detail server-side when charge fails", async () => {
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);
    asUser(FIXTURE_IDS.regularUser);

    mockCharge.mockRejectedValueOnce(new Error("Feature not available [gateway: 406] sandbox"));

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await checkout(checkoutRequest(danaCheckoutBody()));

    // At least one console.error must reference checkout/gateway context
    const errorCalls = consoleSpy.mock.calls.map((c) => String(c[0]));
    const hasServerLog = errorCalls.some(
      (m) =>
        m.includes("checkout") ||
        m.includes("gateway") ||
        m.includes("PAYMENT_CHARGE_FAILED"),
    );
    expect(hasServerLog).toBe(true);

    consoleSpy.mockRestore();
  });

  it("does not expose credentials or internal stack trace in the client response", async () => {
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);
    asUser(FIXTURE_IDS.regularUser);

    mockCharge.mockRejectedValueOnce(new Error("Server key: sk_test_SUPERSECRETKEY"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await checkout(checkoutRequest(danaCheckoutBody()));
    const responseText = JSON.stringify(await res.json());

    expect(responseText).not.toContain("sk_test_SUPERSECRETKEY");
    expect(responseText).not.toContain("SUPERSECRETKEY");

    vi.restoreAllMocks();
  });
});
