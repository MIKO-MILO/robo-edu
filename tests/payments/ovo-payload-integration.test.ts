/**
 * INTEGRATION tests for ticket payment/16 — OVO checkout behavior.
 *
 * Tests call the full POST /api/checkout/midtrans route handler with
 * chargeCoreApi mocked (same pattern as the other payment tests).
 *
 * Covers:
 *   1. OVO checkout without ovoPhone is rejected with 400 BEFORE any
 *      charge is attempted (the route-level guard still holds).
 *   2. OVO checkout with a phone succeeds (201) and the payment
 *      instruction is the OVO status-message shape.
 *   3. When the charge fails, the route returns 422
 *      PAYMENT_CHARGE_FAILED and compensation runs (stock restored).
 *
 * (The exact payload field names are covered by ovo-payload-unit.test.ts —
 * the route mock replaces chargeCoreApi wholesale, so payload construction
 * cannot be observed here.)
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";

import { POST as checkout } from "@/app/api/checkout/midtrans/route";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/src/lib/auth/session";
import { setSessionCookie } from "@/tests/stubs/next-headers";
import { testDb } from "@/tests/helpers/db";
import * as schema from "@/src/db/schema";
import { FIXTURE_IDS } from "@/tests/helpers/fixtures";

// ── Mock chargeCoreApi ─────────────────────────────────────────────────────────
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

// ── Helpers ───────────────────────────────────────────────────────────────────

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

function ovoBody(ovoPhone?: string): Record<string, unknown> {
  return {
    addressId: FIXTURE_IDS.address,
    shippingCost: 15000,
    providerId: FIXTURE_IDS.shippingProvider,
    paymentMethod: "ovo",
    paymentChannel: "ovo",
    ...(ovoPhone ? { ovoPhone } : {}),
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
    await db
      .update(schema.cartItems)
      .set({ quantity })
      .where(eq(schema.cartItems.id, existing[0].id));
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

function successOvoCharge() {
  return {
    instruction: {
      type: "ovo" as const,
      status_message: "Ovo transaction is created",
    },
    expiryTime: new Date(Date.now() + 65 * 1000),
    transactionStatus: "pending",
    raw: { transaction_status: "pending" },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("OVO checkout (integration)", () => {
  it("rejects OVO without ovoPhone with 400 BEFORE calling the charge", async () => {
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);
    asUser(FIXTURE_IDS.regularUser);

    const res = await checkout(checkoutRequest(ovoBody()));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.message).toContain("OVO");

    // The charge was never attempted — the guard fires first
    expect(mockCharge).not.toHaveBeenCalled();
  });

  it("succeeds (201) with a phone and maps the OVO instruction", async () => {
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);
    asUser(FIXTURE_IDS.regularUser);

    mockCharge.mockResolvedValueOnce(successOvoCharge());

    const res = await checkout(checkoutRequest(ovoBody("08123456789")));
    expect(res.status).toBe(201);
    const json = await res.json();

    expect(json.success).toBe(true);
    expect(json.data.paymentMethod).toBe("ovo");
    expect(json.data.paymentChannel).toBe("ovo");
    expect(json.data.paymentInstruction.type).toBe("ovo");
    expect(json.data.paymentInstruction.status_message).toBe(
      "Ovo transaction is created",
    );

    // The phone was forwarded to the charge call
    expect(mockCharge).toHaveBeenCalledOnce();
    const chargeArgs = mockCharge.mock.calls[0][0] as {
      payerPhoneNumber?: string;
    };
    expect(chargeArgs.payerPhoneNumber).toBe("08123456789");
  });

  it("returns 422 PAYMENT_CHARGE_FAILED and restores stock when the OVO charge fails", async () => {
    const [before] = await testDb()
      .select({ stock: schema.productVariants.stock })
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, FIXTURE_IDS.variantWithMemberPrice))
      .limit(1);
    const initialStock = before!.stock;

    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);
    asUser(FIXTURE_IDS.regularUser);

    mockCharge.mockRejectedValueOnce(new Error("OVO gateway error"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await checkout(checkoutRequest(ovoBody("08123456789")));
    expect(res.status).toBe(422);
    const json = await res.json();
    expect(json.error).toBe("PAYMENT_CHARGE_FAILED");

    // Compensation ran: stock restored
    const [after] = await testDb()
      .select({ stock: schema.productVariants.stock })
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, FIXTURE_IDS.variantWithMemberPrice))
      .limit(1);
    expect(after!.stock).toBe(initialStock);

    vi.restoreAllMocks();
  });
});
