import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/src/db";
import { shippingProviders } from "@/src/db/schema";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import {
  getAllSettings,
  upsertSettings,
} from "@/src/lib/services/settings-service";
import { KNOWN_CHANNELS } from "@/src/lib/payment/channels";

export const runtime = "nodejs";

/**
 * Admin-managed store / membership / shipping settings.
 *
 * The `settings` table is a flat key-value store (all values TEXT). This route
 * exposes it as a single flat object and lets admins PATCH a partial update —
 * only the sent keys are written, the rest are left untouched.
 *
 * Because `membership_plus_price` lives here and is read at request time by the
 * membership checkout (via `settings-service`), changing it from the admin UI
 * changes what `POST /api/checkout/membership` charges with no redeploy.
 */

/** Per-key rules. Adding a setting means adding one entry here — every check
 *  (allowed, type, special validation) is gathered in this single map. */
type SettingSpec = {
  kind: "string" | "number";
  /** Number keys only: require a positive integer (whole months). */
  positiveInt?: boolean;
  /** String keys only: validate as an email when non-empty. */
  email?: boolean;
  /** String keys only: validate as a foreign key to shipping_providers. */
  fkProvider?: boolean;
  /** String keys only: validate as parseable JSON object before storing. */
  json?: boolean;
  /** String keys only: validate as parseable JSON array before storing. */
  jsonArray?: boolean;
  /** JSON object keys only: every key must be a known payment channel and
   *  every value a boolean. Used for `payment_methods_config`. */
  channels?: boolean;
};

const SETTING_SPECS: Record<string, SettingSpec> = {
  store_name: { kind: "string" },
  store_tagline: { kind: "string" },
  store_logo_url: { kind: "string" },
  store_phone: { kind: "string" },
  store_email: { kind: "string", email: true },
  store_address: { kind: "string" },
  store_social_links: { kind: "string", jsonArray: true },
  shipping_default_provider_id: { kind: "string", fkProvider: true },
  /** RajaOngkir (Komerce) origin subdistrict id — warehouse the store ships from. */
  shipping_origin_id: { kind: "number" },
  /** Human-readable origin label (e.g. "Coblong, Bandung"). */
  shipping_origin_label: { kind: "string" },
  membership_plus_price: { kind: "number" },
  membership_plus_duration_months: { kind: "number", positiveInt: true },
  shipping_min_weight: { kind: "number" },
  shipping_cost: { kind: "number" },
  order_expires_hours: { kind: "number", positiveInt: true },
  payment_methods_config: { kind: "string", json: true, channels: true },
  maintenance_mode: { kind: "string" },
  low_stock_default_threshold: { kind: "number", positiveInt: true },
};

const ALLOWED_KEYS = new Set(Object.keys(SETTING_SPECS));

// Light email shape check — we don't aim to be a full RFC 5322 validator.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalize + validate a single field from the PATCH body into the string
 * value to persist. Returns `[value, error]`; on `error` the caller should
 * reject the whole request with that message.
 */
async function normalizeField(
  key: string,
  raw: unknown,
): Promise<[string, null] | [null, string]> {
  const spec = SETTING_SPECS[key];
  if (!spec) return [null, `Field \`${key}\` tidak dikenal.`];

  if (raw === null || raw === undefined || Number.isNaN(raw)) {
    return [null, `Nilai untuk \`${key}\` tidak boleh kosong.`];
  }

  if (spec.kind === "number") {
    const num = typeof raw === "number" ? raw : Number(String(raw).trim());
    if (!Number.isFinite(num)) {
      return [null, `\`${key}\` harus berupa angka yang valid.`];
    }
    if (num < 0) {
      return [null, `\`${key}\` tidak boleh negatif.`];
    }
    if (spec.positiveInt && (!Number.isInteger(num) || num < 1)) {
      return [null, `\`${key}\` harus berupa bilangan bulat positif.`];
    }
    return [String(num), null];
  }

  // String keys
  const value = typeof raw === "string" ? raw.trim() : String(raw).trim();

  if (spec.email && value && !EMAIL_RE.test(value)) {
    return [null, `\`${key}\` harus berupa alamat email yang valid.`];
  }

  // shipping_default_provider_id references shipping_providers.id. Only
  // validate the FK when a non-empty value is supplied (empty clears it).
  if (spec.fkProvider && value) {
    const [provider] = await db
      .select({ id: shippingProviders.id })
      .from(shippingProviders)
      .where(eq(shippingProviders.id, value))
      .limit(1);
    if (!provider) {
      return [null, "Provider pengiriman tidak ditemukan."];
    }
  }

  // payment_methods_config is a JSON blob — validate it parses before storing.
  if (spec.json && value) {
    try {
      const parsed = JSON.parse(value);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return [null, `\`${key}\` harus berupa JSON object yang valid.`];
      }
    } catch {
      return [null, `\`${key}\` harus berupa JSON yang valid.`];
    }
  }

  // payment_methods_config: every key must be a known channel and every value a
  // boolean — keeps the config clean and rejects unknown channels (e.g.
  // legacy gopay/shopeepay, kredivo) before they land in the DB.
  if (spec.channels && value) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(value);
    } catch {
      parsed = null; // already reported by the `json` check above
    }
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        if (!KNOWN_CHANNELS.has(k)) {
          return [null, `Channel \`${k}\` tidak dikenal pada \`${key}\`.`];
        }
        if (typeof v !== "boolean") {
          return [null, `Nilai channel \`${k}\` pada \`${key}\` harus boolean (true/false).`];
        }
      }
    }
  }

  // store_social_links is a JSON array blob — validate it parses as an array.
  if (spec.jsonArray && value) {
    try {
      const parsed = JSON.parse(value);
      if (!Array.isArray(parsed)) {
        return [null, `\`${key}\` harus berupa JSON array yang valid.`];
      }
    } catch {
      return [null, `\`${key}\` harus berupa JSON array yang valid.`];
    }
  }

  // maintenance_mode must be exactly "true" or "false" (string).
  if (key === "maintenance_mode" && value !== "true" && value !== "false") {
    return [null, "`maintenance_mode` harus bernilai \"true\" atau \"false\"."];
  }

  return [value, null];
}

/**
 * GET /api/admin/settings
 * Returns every setting as a flat `{ key: value }` object.
 */
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    success: true,
    data: await getAllSettings(),
  });
}

/**
 * PATCH /api/admin/settings
 * Body: a partial object, e.g. `{ store_name, membership_plus_price }`.
 * Only the sent keys are updated; the response returns the full updated state.
 */
export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Request body tidak valid (harus JSON)." },
      { status: 400 },
    );
  }

  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return NextResponse.json(
      { success: false, message: "Body harus berupa object." },
      { status: 400 },
    );
  }

  const entries = body as Record<string, unknown>;
  const sentKeys = Object.keys(entries);

  if (sentKeys.length === 0) {
    return NextResponse.json(
      { success: false, message: "Tidak ada field yang dikirim." },
      { status: 422 },
    );
  }

  const unknown = sentKeys.filter((k) => !ALLOWED_KEYS.has(k));
  if (unknown.length > 0) {
    return NextResponse.json(
      {
        success: false,
        message: `Field tidak dikenal: ${unknown.join(", ")}.`,
        allowed_keys: [...ALLOWED_KEYS],
      },
      { status: 422 },
    );
  }

  const toWrite: Record<string, string> = {};
  for (const key of sentKeys) {
    const [value, error] = await normalizeField(key, entries[key]);
    if (error) {
      return NextResponse.json(
        { success: false, message: error },
        { status: 422 },
      );
    }
    toWrite[key] = value!;
  }

  await upsertSettings(toWrite);

  return NextResponse.json({
    success: true,
    message: "Pengaturan berhasil diperbarui.",
    data: await getAllSettings(),
  });
}
