import "server-only";

import { asc, eq } from "drizzle-orm";

import { db } from "@/src/db";
import { shippingProviders } from "@/src/db/schema";
import { getSetting } from "@/src/lib/services/settings-service";
import {
  calculateDomesticCost,
  isRajaOngkirConfigured,
  type RajaOngkirCost,
} from "./rajaongkir";

/** Lokasi asal pengiriman (gudang) yang disimpan admin. */
export interface ShippingOrigin {
  /** Subdistrict id RajaOngkir — dipakai sebagai `origin` saat hitung ongkir. */
  id: number;
  /** Label wilayah asal, mis. "Coblong, Bandung". */
  label: string;
}

/**
 * Baca origin gudang dari settings (`shipping_origin_id` /
 * `shipping_origin_label`). Mengembalikan `null` bila belum diatur agar caller
 * bisa menampilkan pesan "belum dikonfigurasi" alih-alih error generik.
 */
export async function getShippingOrigin(): Promise<ShippingOrigin | null> {
  const rawId = await getSetting("shipping_origin_id");
  if (!rawId) return null;

  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;

  const label = (await getSetting("shipping_origin_label")) ?? "";
  return { id, label };
}

/** Ongkir satu kurir, siap dipetakan ke opsi checkout. */
export interface ShippingQuoteOption {
  provider_id: string;
  provider_name: string;
  service: string;
  service_label: string;
  estimate: string;
  cost: number;
  /** `false` = kurir tidak melayani rute ini (harga tidak tersedia). */
  available: boolean;
  note?: string;
}

function formatEtd(etd: string): string {
  const clean = etd.trim().replace(/days?/i, "hari").replace(/\s+/g, " ");
  return clean ? `± ${clean}` : "2 – 4 Hari Kerja";
}

/**
 * Hitung ongkir RajaOngkir untuk SETIAP kurir aktif, satu harga termurah per
 * kurir (sesuai keputusan "1 kartu per kurir").
 *
 * Kurir yang tidak mengembalikan layanan untuk rute ini tetap dikembalikan
 * dengan `available: false` — supaya daftar di checkout tetap sama dengan daftar
 * kurir di admin, tanpa menampilkan harga palsu.
 *
 * Catatan: caller wajib memastikan RajaOngkir sudah dikonfigurasi; bila tidak,
 * fungsi ini mengembalikan semua kurir dengan `available: false`.
 */
export async function quoteShippingPerCourier(input: {
  originId: number;
  destinationId: number;
  weightGram: number;
}): Promise<ShippingQuoteOption[]> {
  const providers = await db
    .select({
      id: shippingProviders.id,
      name: shippingProviders.name,
      code: shippingProviders.code,
    })
    .from(shippingProviders)
    .where(eq(shippingProviders.isActive, true))
    .orderBy(asc(shippingProviders.name));

  if (providers.length === 0) return [];

  const courierCodes = providers
    .map((p) => p.code)
    .filter((code): code is string => Boolean(code));

  const costs: RajaOngkirCost[] =
    courierCodes.length > 0 && isRajaOngkirConfigured()
      ? await calculateDomesticCost({
          origin: input.originId,
          destination: input.destinationId,
          weight: input.weightGram,
          couriers: courierCodes,
        })
      : [];

  // Ambil layanan termurah per kurir.
  const cheapestByCourier = new Map<string, RajaOngkirCost>();
  for (const cost of costs) {
    const key = cost.code.toLowerCase();
    const current = cheapestByCourier.get(key);
    if (!current || cost.cost < current.cost) {
      cheapestByCourier.set(key, cost);
    }
  }

  return providers.map((provider) => {
    const quote = provider.code
      ? cheapestByCourier.get(provider.code.toLowerCase())
      : undefined;

    if (!quote) {
      return {
        provider_id: provider.id,
        provider_name: provider.name,
        service: provider.code ?? "reg",
        service_label: "Tidak tersedia",
        estimate: "-",
        cost: 0,
        available: false,
        note: "Kurir tidak melayani rute ini",
      };
    }

    return {
      provider_id: provider.id,
      provider_name: provider.name,
      service: quote.service || provider.code || "reg",
      service_label: quote.service || "Reguler",
      estimate: formatEtd(quote.etd),
      cost: quote.cost,
      available: true,
    };
  });
}
