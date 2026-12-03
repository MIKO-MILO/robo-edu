import "server-only";

/**
 * RajaOngkir (Komerce) — Shipping Cost API (V2) client.
 * Docs: https://rajaongkir.com/docs
 *
 * Server-only on purpose: the API key must never reach the browser. Every call
 * goes through our own API routes, which import this module. The API surface
 * here is intentionally small — two functions that mirror the two endpoints we
 * actually use (destination search + domestic cost).
 */

const DEFAULT_BASE_URL = "https://rajaongkir.komerce.id/api/v1";

function getBaseUrl(): string {
  return (process.env.RAJAONGKIR_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, "");
}

/** Whether an API key is present. Callers use this to fail with a clear
 *  "not configured" message instead of a generic upstream error. */
export function isRajaOngkirConfigured(): boolean {
  return Boolean(process.env.RAJAONGKIR_API_KEY?.trim());
}

/** Error carrying an HTTP status the route can forward to the client. */
export class RajaOngkirError extends Error {
  readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "RajaOngkirError";
    this.status = status;
  }
}

function requireApiKey(): string {
  const key = process.env.RAJAONGKIR_API_KEY?.trim();
  if (!key) {
    throw new RajaOngkirError("Layanan ongkir belum dikonfigurasi.", 500);
  }
  return key;
}

// ── Result types (camelCase, normalized from the API's snake_case) ───────────

export interface RajaOngkirDestination {
  /** Subdistrict-level id used as `destination` when calculating cost. */
  id: number;
  /** Full display label, e.g. "Lebakgede, Coblong, Bandung, Jawa Barat". */
  label: string;
  provinceName: string;
  cityName: string;
  districtName: string;
  subdistrictName: string;
  zipCode: string;
}

export interface RajaOngkirCost {
  /** Courier display name, e.g. "JNE". */
  name: string;
  /** Courier code, e.g. "jne". */
  code: string;
  /** Service code reported by the courier, e.g. "REG". */
  service: string;
  /** Service description, e.g. "JNE Reguler". */
  description: string;
  /** Total cost in Rupiah. */
  cost: number;
  /** Estimated delivery time string, e.g. "2-3 day". */
  etd: string;
}

// ── Raw API envelopes (only the fields we consume) ──────────────────────────

interface ApiEnvelope<T> {
  meta?: { message?: string; code?: number; status?: string | boolean };
  data?: T;
}

interface RawDestination {
  id?: number | string;
  label?: string;
  province_name?: string;
  city_name?: string;
  district_name?: string;
  subdistrict_name?: string;
  zip_code?: string;
}

interface RawCost {
  name?: string;
  code?: string;
  service?: string;
  description?: string;
  cost?: number | string;
  etd?: string;
}

/**
 * GET /destination/domestic-destination — direct search by city/subdistrict/
 * zip code (the "Instant Search" method). Results include the subdistrict id
 * used for cost calculation.
 */
export async function searchDomesticDestination(
  search: string,
  limit = 10,
  offset = 0,
): Promise<RajaOngkirDestination[]> {
  const key = requireApiKey();
  const params = new URLSearchParams({
    search,
    limit: String(limit),
    offset: String(offset),
  });

  const res = await fetch(
    `${getBaseUrl()}/destination/domestic-destination?${params.toString()}`,
    {
      headers: { key },
      // Wilayah jarang berubah — cache 1 jam untuk menekan jumlah request.
      next: { revalidate: 3600 },
    },
  );

  if (!res.ok) {
    throw new RajaOngkirError("Gagal mengambil data wilayah dari RajaOngkir.");
  }

  const json = (await res.json()) as ApiEnvelope<RawDestination[]>;
  const rows = Array.isArray(json.data) ? json.data : [];

  return rows
    .map((r) => ({
      id: Number(r.id),
      label: r.label ?? "",
      provinceName: r.province_name ?? "",
      cityName: r.city_name ?? "",
      districtName: r.district_name ?? "",
      subdistrictName: r.subdistrict_name ?? "",
      zipCode: r.zip_code ?? "",
    }))
    .filter((d) => Number.isFinite(d.id));
}

/**
 * POST /calculate/domestic-cost — real shipping cost for one origin →
 * destination pair at a given weight, for one or more couriers.
 *
 * A 400 from the API means "no service for this route/courier"; we surface that
 * as an empty list so the caller can render a friendly empty state instead of
 * an error.
 */
export async function calculateDomesticCost(input: {
  origin: number;
  destination: number;
  weight: number;
  couriers: string[];
  price?: "lowest" | "highest";
}): Promise<RajaOngkirCost[]> {
  const key = requireApiKey();
  const body = new URLSearchParams({
    origin: String(input.origin),
    destination: String(input.destination),
    // Weight must be a positive integer in grams (1kg = 1000g).
    weight: String(Math.max(1, Math.round(input.weight))),
    courier: input.couriers.join(":"),
    price: input.price ?? "lowest",
  });

  const res = await fetch(`${getBaseUrl()}/calculate/domestic-cost`, {
    method: "POST",
    headers: {
      key,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    cache: "no-store",
  });

  if (res.status === 400) return [];
  if (!res.ok) {
    throw new RajaOngkirError("Gagal menghitung ongkir dari RajaOngkir.");
  }

  const json = (await res.json()) as ApiEnvelope<RawCost[]>;
  const rows = Array.isArray(json.data) ? json.data : [];

  return rows
    .map((r) => ({
      name: r.name ?? "",
      code: r.code ?? "",
      service: r.service ?? "",
      description: r.description ?? "",
      cost: Number(r.cost ?? 0),
      etd: r.etd ?? "",
    }))
    .filter((c) => Number.isFinite(c.cost));
}
