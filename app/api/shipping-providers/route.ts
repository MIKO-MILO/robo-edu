import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import { shippingProviders } from "@/src/db/schema";

export const runtime = "nodejs";

/**
 * Default service template applied to every active courier.
 *
 * Checkout menampilkan SATU pilihan per kurir aktif — persis seperti daftar
 * kurir yang dikelola admin. Biaya di sini hanya preview statis; nilai final
 * dihitung ulang server-side saat order dibuat, dan akan digantikan tarif asli
 * begitu integrasi hitung ongkir RajaOngkir (Tahap 3) selesai.
 */
const DEFAULT_SERVICE = {
  service_label: "Reguler",
  estimate: "2 – 4 Hari Kerja",
  cost: 20_000,
  note: "Langsung antar ke alamat",
};

/**
 * GET /api/shipping-providers
 * Returns ONE shipping option per ACTIVE provider so checkout reflects exactly
 * the courier list configured in admin. Falls back to a built-in J&T entry when
 * the table is empty so checkout is never empty.
 */
export async function GET() {
  try {
    const providers = await db
      .select({
        id: shippingProviders.id,
        name: shippingProviders.name,
        code: shippingProviders.code,
      })
      .from(shippingProviders)
      .where(eq(shippingProviders.isActive, true))
      .orderBy(asc(shippingProviders.name));

    const list =
      providers.length > 0
        ? providers
        : [{ id: "jnt-default", name: "J&T", code: "jnt" }];

    const options = list.map((provider) => ({
      provider_id: provider.id,
      provider_name: provider.name,
      // `service` unik per option (kode kurir) — dipakai sebagai value radio di
      // checkout. Backend mencatat layanan milik provider saat order dibuat.
      service: provider.code ?? provider.name.toLowerCase().replace(/\s+/g, "-"),
      ...DEFAULT_SERVICE,
    }));

    return NextResponse.json({ success: true, data: options });
  } catch (error) {
    console.error("GET /api/shipping-providers error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil opsi pengiriman." },
      { status: 500 },
    );
  }
}
