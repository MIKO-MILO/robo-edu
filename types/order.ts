import type { UUID, ISODateString, Money } from "./common";
import type { OrderStatus, PaymentStatus, ShipmentStatus, RefundMethod, RefundStatus } from "./enums";

/**
 * order.ts
 * ------------------------------------------------------------------
 * Mencerminkan tabel `order`, `order_item`, `payment`, `shipment`,
 * `shipment_tracking`, `shipping_provider`.
 *
 * CATATAN PENTING soal shipment (lihat api.md §18 poin 1 — INI SALAH
 * SATU DARI 3 DISKREPANSI YANG BELUM DIPUTUSKAN):
 * Tipe di bawah mengikuti KODEBASE, yaitu shipment sebagai tabel
 * terpisah (`Shipment` + `ShipmentTracking`), BUKAN kolom langsung di
 * `order` seperti di PRD Bab 25.4. Kalau keputusan akhir berubah ikut
 * PRD, interface `Shipment`, `ShipmentTracking`, dan bagian shipment
 * di `OrderDetail` di file ini WAJIB direvisi bareng schema.ts.
 *
 * Juga perhatikan: tabel `order` di kodebase menyimpan snapshot alamat
 * pengiriman LANGSUNG di kolom order (recipient_name, shipping_address,
 * dst) SEKALIGUS referensi `address_id` ke user_address — supaya kalau
 * user_address diedit/dihapus, histori order tidak ikut berubah.
 * ------------------------------------------------------------------
 */

export interface Order {
  id: UUID;
  order_number: string;
  user_id: UUID;
  address_id: UUID;
  voucher_id: UUID | null;
  subtotal: Money;
  discount_amount: Money;
  shipping_cost: Money;
  tax_amount: Money;
  total: Money;
  voucher_code_snapshot: string | null;
  /** Dropship — pengirim pada resi adalah member, bukan RoboEdu (PRD §6.10) */
  is_dropship?: boolean;
  sender_name?: string | null;
  sender_phone?: string | null;
  status: OrderStatus;
  // Snapshot alamat pengiriman pada saat order dibuat:
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  shipping_province: string;
  shipping_city: string;
  shipping_district: string;
  shipping_village: string | null;
  shipping_postal_code: string | null;
  paid_at: ISODateString | null;
  shipped_at: ISODateString | null;
  delivered_at: ISODateString | null;
  completed_at: ISODateString | null;
  cancelled_at: ISODateString | null;
  /** When this order expires if still PENDING. Default: 24 hours from creation. */
  expires_at: ISODateString;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface OrderItem {
  id: UUID;
  order_id: UUID;
  product_id: UUID;
  variant_id: UUID | null;
  /** Snapshot — tidak berubah walau produk/variant aslinya diubah/dihapus
   * setelahnya (PRD Bab 13.3). Ini yang dipakai untuk validasi review & klaim. */
  product_name_snapshot: string;
  variant_name_snapshot: string | null;
  sku_snapshot: string;
  price_snapshot: Money;
  quantity: number;
  subtotal: Money;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface Payment {
  id: UUID;
  /** Nullable — exactly one of order_id / membership_purchase_id is set. */
  order_id: UUID | null;
  /** Set when payment is for a membership purchase. */
  membership_purchase_id: UUID | null;
  /** Midtrans order reference sent to Midtrans (e.g. order number, purchase number). Unique per attempt. */
  midtrans_order_id: string;
  /** Midtrans transaction ID — received from webhook. Null until webhook fires. */
  midtrans_transaction_id: string | null;
  /** Attempt number for multi-attempt payments (starts at 1). */
  attempt_number: number;
  payment_type: string; // mis. "MIDTRANS_SNAP", "bank_transfer"
  /** Actual payment method chosen by user (e.g. "bank_transfer", "gopay"). From Midtrans response. */
  payment_method: string | null;
  /** Specific payment channel (e.g. "bca", "bni"). From Midtrans response. */
  payment_channel: string | null;
  /** Payment instructions (VA number, biller code, etc.) from Midtrans Core API. */
  payment_instruction: Record<string, unknown> | null;
  /** Payer phone number captured by Midtrans. */
  payer_phone_number: string | null;
  status: PaymentStatus;
  amount: Money;
  transaction_time: ISODateString | null;
  settlement_time: ISODateString | null;
  expiry_time: ISODateString | null;
  fraud_status: string | null;
  /** Payload mentah webhook Midtrans. Isinya bebas (JSON), jangan
   * ditampilkan langsung ke customer — hanya untuk admin/debug. */
  raw_response: Record<string, unknown> | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface ShippingProvider {
  id: UUID;
  name: string; // mis. "J&T"
  is_active: boolean;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface Shipment {
  id: UUID;
  order_id: UUID;
  shipping_provider_id: UUID;
  service: string | null; // mis. "REG", "YES"
  tracking_number: string | null; // nomor resi
  status: ShipmentStatus;
  shipped_at: ISODateString | null;
  delivered_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface ShipmentTracking {
  id: UUID;
  shipment_id: UUID;
  status: ShipmentStatus;
  description: string | null;
  location: string | null;
  occurred_at: ISODateString;
  created_at: ISODateString;
}

/* ------------------------------------------------------------------
 * DTO gabungan sesuai contoh response di api.md §10-12.
 * ------------------------------------------------------------------ */

/** Response data — GET /orders/{id} (order_items + payment + shipment sekaligus) */
export interface OrderDetail extends Order {
  order_items: OrderItem[];
  payment: Pick<
    Payment,
    "status" | "payment_type" | "payment_method" | "amount" | "transaction_time"
  > | null;
  shipment:
    | (Pick<
        Shipment,
        "tracking_number" | "status" | "shipped_at" | "delivered_at"
      > & {
        provider_name: string;
        trackings: ShipmentTracking[];
      })
    | null;
}

/**
 * DTO ringan untuk endpoint list order — GET /orders?page=...
 * Hanya field yang dibutuhkan halaman history order (ringkasan),
 * bukan `OrderDetail` yang load payment + shipment + semua items.
 * Kalau backend menambah/mengubah field preview, cukup ubah di sini.
 */
export interface OrderListItem extends Pick<
  Order,
  "id" | "order_number" | "status" | "total" | "created_at" | "is_dropship"
> {
  /** Preview produk pertama — untuk thumbnail & nama di kartu order */
  first_item: {
    product_name_snapshot: string;
    variant_name_snapshot: string | null;
    /** URL gambar produk; null jika belum ada gambar */
    image_url: string | null;
  };
  /** Total jumlah item dalam order (untuk label "+N produk lainnya") */
  item_count: number;
}

/** Body — POST /checkout/summary DAN POST /orders (api.md §10) */
export interface CreateOrderRequestBody {
  address_id: UUID;
  shipping_provider_id: UUID;
  shipping_service: string;
  voucher_code?: string;
}

/** Response data — POST /checkout/summary (preview, TANPA membuat order) */
export interface CheckoutSummary {
  subtotal: Money;
  shipping_cost: Money;
  discount_amount: Money;
  tax_amount: Money;
  total: Money;
  items: Array<{
    product_id: UUID;
    variant_id: UUID | null;
    quantity: number;
    unit_price: Money;
    line_total: Money;
  }>;
}

/** Response data — POST /orders (api.md §10, "201") */
export interface CreateOrderResponseData {
  id: UUID;
  order_number: string;
  status: OrderStatus;
  subtotal: Money;
  discount_amount: Money;
  shipping_cost: Money;
  tax_amount: Money;
  total: Money;
  order_items: Array<
    Pick<
      OrderItem,
      | "id"
      | "product_id"
      | "variant_id"
      | "product_name_snapshot"
      | "variant_name_snapshot"
      | "price_snapshot"
      | "quantity"
      | "subtotal"
    >
  >;
  payment: {
    midtrans_redirect_url: string;
    status: PaymentStatus;
  };
  created_at: ISODateString;
}

/** Body webhook dari Midtrans — POST /payments/midtrans/webhook (api.md §11).
 * Field ini datang dari Midtrans, BUKAN dari FE kita, jadi snake_case-nya
 * mengikuti dokumentasi Midtrans, bukan konvensi internal RoboEdu. */
export interface MidtransWebhookBody {
  order_id: string; // ini order_number, bukan UUID `order.id`
  transaction_id: string;
  transaction_status: string; // mis. "settlement", "pending", "expire"
  fraud_status: string;
  payment_type: string;
  gross_amount: string; // Midtrans kirim sebagai string, bukan number
}

// ─── Refund ──────────────────────────────────────────────────────────────────
// RefundMethod and RefundStatus are defined in ./enums and re-exported here
// for convenience. See enums.ts for documentation.

export type { RefundMethod, RefundStatus };

/** Satu record refund — dikembalikan API sebagai bagian dari detail order. */
export interface Refund {
  id: string;
  /** Payment being refunded. Required. */
  payment_id: string;
  /** Order this refund relates to (nullable — set if payment was for an order). */
  order_id: string | null;
  /** Membership purchase this refund relates to (nullable). */
  membership_purchase_id: string | null;
  amount: Money;
  reason: string;
  method: RefundMethod;
  status: RefundStatus;
  /** URL bukti transfer — hanya ada untuk method=MANUAL */
  proof_url: string | null;
  /** Apakah kuota produksi dikembalikan */
  restore_quota: boolean;
  /** Admin user who processed this refund. */
  processed_by: string;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// ─────────────────────────────────────────────────────────────────────────────

/** Body — POST /admin/orders/{id}/shipment (admin input data pengiriman) */
export interface CreateShipmentRequestBody {
  shipping_provider_id: UUID;
  service?: string;
  tracking_number?: string;
}

/** Body — POST /admin/shipments/{id}/trackings */
export type AddShipmentTrackingRequestBody = Pick<
  ShipmentTracking,
  "status" | "description" | "location" | "occurred_at"
>;

/** Body — PATCH /admin/orders/{id}/status */
export interface UpdateOrderStatusRequestBody {
  status: Extract<
    OrderStatus,
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED"
    | "COMPLETED"
    | "CANCELLED"
    | "REFUNDED"
  >;
}
