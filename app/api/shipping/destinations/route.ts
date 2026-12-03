import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/src/lib/auth/session";
import {
  isRajaOngkirConfigured,
  RajaOngkirError,
  searchDomesticDestination,
} from "@/src/lib/shipping/rajaongkir";

export const runtime = "nodejs";

/**
 * GET /api/shipping/destinations?search=<query>
 * Instant search wilayah (kecamatan/kelurahan/kota/kode pos) via RajaOngkir.
 * Dipakai oleh autocomplete di form alamat. Hasil menyertakan
 * destination id tingkat subdistrict yang dipakai untuk hitung ongkir.
 */
export async function GET(request: NextRequest) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json(
      { success: false, message: "Silakan login terlebih dahulu." },
      { status: 401 },
    );
  }

  if (!isRajaOngkirConfigured()) {
    return NextResponse.json(
      {
        success: false,
        message: "Pencarian wilayah belum dikonfigurasi. Isi alamat secara manual.",
      },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim();

  if (search.length < 3) {
    return NextResponse.json(
      { success: false, message: "Ketik minimal 3 karakter untuk mencari wilayah." },
      { status: 400 },
    );
  }

  const rawLimit = Number(searchParams.get("limit") ?? 10);
  const rawOffset = Number(searchParams.get("offset") ?? 0);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 20) : 10;
  const offset = Number.isFinite(rawOffset) ? Math.max(Math.trunc(rawOffset), 0) : 0;

  try {
    const data = await searchDomesticDestination(search, limit, offset);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    if (error instanceof RajaOngkirError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status },
      );
    }
    console.error("GET /api/shipping/destinations error:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil data wilayah." },
      { status: 500 },
    );
  }
}
