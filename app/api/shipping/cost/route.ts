import { NextRequest, NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/src/db";
import {
  cartItems,
  carts,
  productVariants,
  userAddresses,
} from "@/src/db/schema";
import { getSessionUserId } from "@/src/lib/auth/session";
import { isRajaOngkirConfigured } from "@/src/lib/shipping/rajaongkir";
import {
  getShippingOrigin,
  quoteShippingPerCourier,
} from "@/src/lib/shipping/quote";

export const runtime = "nodejs";

/**
 * POST /api/shipping/cost
 * Body: { addressId: string, itemIds?: string[] }
 *
 * Menghitung ongkir ASLI per kurir aktif (RajaOngkir) untuk satu alamat tujuan,
 * dengan total berat diambil dari berat varian × quantity item keranjang.
 * Semua perhitungan dilakukan server-side — client hanya menerima hasilnya.
 */
export async function POST(request: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json(
      { success: false, message: "Silakan login terlebih dahulu." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Request body tidak valid (harus JSON)." },
      { status: 400 },
    );
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const addressId =
    typeof payload.addressId === "string" ? payload.addressId.trim() : "";
  if (!addressId) {
    return NextResponse.json(
      { success: false, message: "addressId wajib diisi." },
      { status: 400 },
    );
  }

  const itemIds = Array.isArray(payload.itemIds)
    ? payload.itemIds.filter(
        (id): id is string => typeof id === "string" && id.trim() !== "",
      )
    : null;

  if (!isRajaOngkirConfigured()) {
    return NextResponse.json(
      {
        success: false,
        message: "Layanan ongkir belum dikonfigurasi. Memakai tarif perkiraan.",
      },
      { status: 503 },
    );
  }

  const origin = await getShippingOrigin();
  if (!origin) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Asal pengiriman (gudang) belum diatur di admin. Memakai tarif perkiraan.",
      },
      { status: 503 },
    );
  }

  // ── Alamat tujuan + pastikan milik user ────────────────────────────────────
  const [address] = await db
    .select({
      id: userAddresses.id,
      destinationId: userAddresses.destinationId,
    })
    .from(userAddresses)
    .where(
      and(
        eq(userAddresses.id, addressId),
        eq(userAddresses.userId, userId),
      ),
    )
    .limit(1);

  if (!address) {
    return NextResponse.json(
      { success: false, message: "Alamat pengiriman tidak ditemukan." },
      { status: 404 },
    );
  }

  if (!address.destinationId) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Alamat ini belum memiliki ID wilayah. Pilih alamat lewat pencarian wilayah. Memakai tarif perkiraan.",
      },
      { status: 422 },
    );
  }

  // ── Total berat (gram) dari item keranjang yang relevan ────────────────────
  const rows = await db
    .select({
      weight: productVariants.weight,
      quantity: cartItems.quantity,
    })
    .from(cartItems)
    .innerJoin(carts, eq(cartItems.cartId, carts.id))
    .innerJoin(productVariants, eq(cartItems.variantId, productVariants.id))
    .where(
      and(
        eq(carts.userId, userId),
        itemIds && itemIds.length > 0
          ? inArray(cartItems.id, itemIds)
          : undefined,
      ),
    );

  const totalWeightGram = rows.reduce(
    (sum, row) => sum + (row.weight ?? 0) * row.quantity,
    0,
  );
  // Bila berat varian belum diisi, pakai 1 kg sebagai asumsi minimum agar
  // ongkir tidak dihitung pada 1 gram.
  const billedWeightGram = totalWeightGram > 0 ? totalWeightGram : 1000;

  const options = await quoteShippingPerCourier({
    originId: origin.id,
    destinationId: address.destinationId,
    weightGram: billedWeightGram,
  });

  return NextResponse.json({
    success: true,
    data: options,
    meta: {
      origin: origin.label,
      weightGram: billedWeightGram,
      weightIsEstimated: totalWeightGram <= 0,
    },
  });
}
