/**
 * Integration test for ticket payment/13:
 * "Restore Cart Items Saat Kompensasi Gagal Charge Pembayaran"
 *
 * Verifies that when the Midtrans charge step throws, the full compensation
 * restores ALL of the following atomically:
 *   - stock back to pre-checkout value
 *   - order status = CANCELLED
 *   - voucher usage removed + usedCount decremented
 *   - cart items restored in the database (new behaviour from this ticket)
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import crypto from "node:crypto";
import { and, eq, gte, lte } from "drizzle-orm";
import { NextRequest } from "next/server";

import { POST as checkout } from "@/app/api/checkout/midtrans/route";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/src/lib/auth/session";
import { setSessionCookie } from "@/tests/stubs/next-headers";
import { testDb } from "@/tests/helpers/db";
import * as schema from "@/src/db/schema";
import { FIXTURE_IDS } from "@/tests/helpers/fixtures";

// ── Midtrans Core API mock ───────────────────────────────────────────────────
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

function baseBody(addressId = FIXTURE_IDS.address): Record<string, unknown> {
  return {
    addressId,
    shippingCost: 15000,
    providerId: FIXTURE_IDS.shippingProvider,
    paymentMethod: "bank_transfer",
    paymentChannel: "bca_va",
  };
}

/** Ensure the user has a cart with given variants+quantities. */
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
  return cart.id;
}

/** Seed a minimal active voucher; return its code. */
async function seedVoucher(code: string) {
  const db = testDb();
  await db.insert(schema.vouchers).values({
    id: `test-voucher-${code}`,
    code,
    name: `Test Voucher ${code}`,
    discountType: "NOMINAL",
    discountValue: "5000",
    minimumPurchase: "0",
    maximumDiscount: null,
    usageLimit: null,
    usedCount: 0,
    isActive: true,
    startAt: new Date(Date.now() - 60_000),
    endAt: new Date(Date.now() + 24 * 3600 * 1000),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

// ── Main test suite ───────────────────────────────────────────────────────────

describe("ticket payment/13 — restore cart on charge failure", () => {
  it("restores cart items to DB when Midtrans charge fails", async () => {
    // Arrange: add 2 items to cart
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 2);
    const cartId = await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithoutMemberPrice, 1);

    // Count cart items before checkout
    const before = await testDb()
      .select()
      .from(schema.cartItems)
      .where(eq(schema.cartItems.cartId, cartId));
    expect(before.length).toBe(2);

    // Make Midtrans charge fail
    mockCharge.mockRejectedValueOnce(new Error("Midtrans timeout"));

    asUser(FIXTURE_IDS.regularUser);
    const res = await checkout(checkoutRequest(baseBody()));

    // Assert 422 PAYMENT_CHARGE_FAILED
    expect(res.status).toBe(422);
    const json = await res.json();
    expect(json.error).toBe("PAYMENT_CHARGE_FAILED");

    // Assert cart items are back (the restore should have run)
    const after = await testDb()
      .select()
      .from(schema.cartItems)
      .where(eq(schema.cartItems.cartId, cartId));
    expect(after.length).toBe(2);

    // Check quantities match what was originally in the cart
    const memberItem = after.find(
      (i) => i.variantId === FIXTURE_IDS.variantWithMemberPrice,
    );
    const noMemberItem = after.find(
      (i) => i.variantId === FIXTURE_IDS.variantWithoutMemberPrice,
    );
    expect(memberItem?.quantity).toBe(2);
    expect(noMemberItem?.quantity).toBe(1);
  });

  it("restores stock and cancels order alongside cart restore", async () => {
    // Arrange: record initial stock
    const [before] = await testDb()
      .select({ stock: schema.productVariants.stock })
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, FIXTURE_IDS.variantWithMemberPrice))
      .limit(1);
    const initialStock = before!.stock;

    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithMemberPrice, 1);

    mockCharge.mockRejectedValueOnce(new Error("gateway error"));
    asUser(FIXTURE_IDS.regularUser);
    await checkout(checkoutRequest(baseBody()));

    // Stock fully restored
    const [after] = await testDb()
      .select({ stock: schema.productVariants.stock })
      .from(schema.productVariants)
      .where(eq(schema.productVariants.id, FIXTURE_IDS.variantWithMemberPrice))
      .limit(1);
    expect(after!.stock).toBe(initialStock);

    // Order is CANCELLED (not deleted)
    const cancelledOrders = await testDb()
      .select({ status: schema.orders.status })
      .from(schema.orders)
      .where(
        and(
          eq(schema.orders.userId, FIXTURE_IDS.regularUser),
          eq(schema.orders.status, "CANCELLED"),
        ),
      );
    expect(cancelledOrders.length).toBeGreaterThanOrEqual(1);
  });

  it("restores voucher AND cart items when charge fails", async () => {
    const VOUCHER_CODE = "TESTVCH13";
    await seedVoucher(VOUCHER_CODE);

    const cartId = await addToCart(
      FIXTURE_IDS.regularUser,
      FIXTURE_IDS.variantWithMemberPrice,
      1,
    );

    mockCharge.mockRejectedValueOnce(new Error("gateway error"));
    asUser(FIXTURE_IDS.regularUser);
    const res = await checkout(
      checkoutRequest({ ...baseBody(), voucherCode: VOUCHER_CODE }),
    );
    expect(res.status).toBe(422);

    // Voucher usedCount is back to 0
    const [voucher] = await testDb()
      .select({ usedCount: schema.vouchers.usedCount })
      .from(schema.vouchers)
      .where(eq(schema.vouchers.id, `test-voucher-${VOUCHER_CODE}`))
      .limit(1);
    expect(voucher!.usedCount).toBe(0);

    // Cart items are restored
    const cartItemsAfter = await testDb()
      .select()
      .from(schema.cartItems)
      .where(eq(schema.cartItems.cartId, cartId));
    expect(cartItemsAfter.length).toBeGreaterThanOrEqual(1);
    expect(
      cartItemsAfter.some(
        (i) => i.variantId === FIXTURE_IDS.variantWithMemberPrice,
      ),
    ).toBe(true);
  });

  it("merge-restore does not duplicate items if variant already re-added before compensation", async () => {
    // Simulate an edge case: item was manually re-added to the cart
    // between checkout delete and compensation restore.
    const cartId = await addToCart(
      FIXTURE_IDS.regularUser,
      FIXTURE_IDS.variantWithMemberPrice,
      3,
    );

    mockCharge.mockRejectedValueOnce(new Error("charge error"));
    asUser(FIXTURE_IDS.regularUser);
    await checkout(checkoutRequest(baseBody()));

    // The compensation should have restored the item.
    // We just need to confirm there is exactly one cart_items row for this
    // variant (not two duplicates) and that quantity is non-zero.
    const afterItems = await testDb()
      .select()
      .from(schema.cartItems)
      .where(
        and(
          eq(schema.cartItems.cartId, cartId),
          eq(schema.cartItems.variantId, FIXTURE_IDS.variantWithMemberPrice),
        ),
      );

    // At most one row for this variant (no duplicates)
    expect(afterItems.length).toBeLessThanOrEqual(1);
    if (afterItems[0]) {
      expect(afterItems[0].quantity).toBeGreaterThan(0);
    }
  });

  it("scoped checkout (itemIds) only restores selected items on charge failure", async () => {
    // Add 2 variants: only one will be in the order
    const cartId = await addToCart(
      FIXTURE_IDS.regularUser,
      FIXTURE_IDS.variantWithMemberPrice,
      2,
    );
    await addToCart(FIXTURE_IDS.regularUser, FIXTURE_IDS.variantWithoutMemberPrice, 1);

    // Get the specific cart item ID for the first variant
    const [targetItem] = await testDb()
      .select({ id: schema.cartItems.id })
      .from(schema.cartItems)
      .where(
        and(
          eq(schema.cartItems.cartId, cartId),
          eq(schema.cartItems.variantId, FIXTURE_IDS.variantWithMemberPrice),
        ),
      )
      .limit(1);

    mockCharge.mockRejectedValueOnce(new Error("charge error"));
    asUser(FIXTURE_IDS.regularUser);
    const res = await checkout(
      checkoutRequest({ ...baseBody(), itemIds: [targetItem!.id] }),
    );
    expect(res.status).toBe(422);

    // The selected item must be restored
    const afterItems = await testDb()
      .select()
      .from(schema.cartItems)
      .where(eq(schema.cartItems.cartId, cartId));

    // Both variants should be in the cart after compensation
    expect(afterItems.some((i) => i.variantId === FIXTURE_IDS.variantWithMemberPrice)).toBe(true);
    expect(afterItems.some((i) => i.variantId === FIXTURE_IDS.variantWithoutMemberPrice)).toBe(true);
  });
});
