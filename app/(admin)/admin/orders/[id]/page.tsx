"use client";

import React, { use, useEffect, useState } from "react";
import { RefreshCw, AlertTriangle, Plus, Loader2, Truck, User, Phone, Send } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminPageHeader } from "@/components/admin/ui";
import { OrderInfoCard } from "@/components/admin/orders/order-info-card";
import {
  OrderDetailHeader,
  OrderItemsCard,
  OrderCustomerCard,
  OrderShippingCard,
  OrderPaymentCard,
  OrderStatusDialog,
  OrderRefundPanel,
} from "@/components/admin/orders";
import type {
  OrderLineItem,
  OrderPricingSummary,
  OrderShippingSnapshot,
} from "@/components/admin/orders";
import type { OrderStatus, PaymentStatus } from "@/types/enums";
import type { Refund } from "@/types/order";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AdminOrderDetail {
  id: string;
  order_number: string;
  status: OrderStatus;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_cost: number;
  total: number;
  voucher_code_snapshot: string | null;
  is_dropship: boolean;
  sender_name: string | null;
  sender_phone: string | null;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  shipping_province: string;
  shipping_city: string;
  shipping_district: string;
  shipping_village?: string;
  shipping_postal_code: string;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  customer: { id?: string; name: string; email: string; phone: string | null };
  order_items: Array<{
    id: string;
    product_id: string;
    variant_id: string | null;
    product_name_snapshot: string;
    variant_name_snapshot: string | null;
    sku_snapshot: string;
    price_snapshot: number;
    quantity: number;
    subtotal: number;
  }>;
  payment: {
    status: PaymentStatus;
    payment_type: string;
    midtrans_transaction_id?: string | null;
    payment_method?: string | null;
    payment_channel?: string | null;
    amount: number;
    transaction_time: string | null;
    expiry_time: string | null;
  } | null;
  shipment: {
    tracking_number: string | null;
    service: string | null;
    status: string;
    shipped_at: string | null;
    delivered_at: string | null;
    provider_name: string | null;
    trackings: Array<{
      id: string;
      status: string;
      description: string | null;
      location: string | null;
      occurred_at: string;
    }>;
  } | null;
  refunds?: Refund[];
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-72 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-64 w-full rounded-3xl" />
          <Skeleton className="h-48 w-full rounded-3xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
          <Skeleton className="h-48 w-full rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shipment timeline helpers
// ---------------------------------------------------------------------------

function fmtDatetime(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AdminOrderDetailPage({ params }: AdminOrderDetailPageProps) {
  const { id } = use(params);

  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);

  const [localRefunds, setLocalRefunds] = useState<Refund[]>([]);

  // Checkpoint form
  const [cpLocation, setCpLocation] = useState("");
  const [cpDescription, setCpDescription] = useState("");
  const [cpStatus, setCpStatus] = useState("IN_TRANSIT");
  const [cpSubmitting, setCpSubmitting] = useState(false);
  const [cpError, setCpError] = useState<string | null>(null);

  const [retryKey, setRetryKey] = useState(0);

  const refetch = React.useCallback(() => setRetryKey((k) => k + 1), []);

  useEffect(() => {
    let ignore = false;
    async function fetchDetail() {
      try {
        const res = await fetch(`/api/admin/orders/${id}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message ?? `HTTP ${res.status}`);
        if (!ignore) {
          setOrder(json.data);
          setLocalRefunds(json.data.refunds ?? []);
          setError(null);
        }
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat detail pesanan.");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }
    fetchDetail();
    return () => { ignore = true; };
  }, [id, retryKey]);

  const handleStatusSuccess = (newStatus: OrderStatus) => {
    setOrder((prev) => (prev ? { ...prev, status: newStatus } : prev));
    refetch();
  };

  const handleRefundSuccess = (newRefund: Refund) => {
    setLocalRefunds((prev) => [newRefund, ...prev]);
    setOrder((prev) => {
      if (!prev) return prev;
      const paymentAmt = prev.payment?.amount ?? 0;
      const totalRefunded = [newRefund, ...localRefunds].reduce((s, r) => s + r.amount, 0);
      if (totalRefunded >= paymentAmt && paymentAmt > 0) {
        return { ...prev, status: "REFUNDED" as OrderStatus };
      }
      return prev;
    });
  };

  const handleAddCheckpoint = async () => {
    setCpSubmitting(true);
    setCpError(null);
    try {
      const payload: Record<string, unknown> = { status: cpStatus || "IN_TRANSIT" };
      if (cpLocation.trim()) payload.location = cpLocation.trim();
      if (cpDescription.trim()) payload.description = cpDescription.trim();

      const res = await fetch(`/api/admin/orders/${id}/tracking`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Gagal menambahkan checkpoint.");

      setCpLocation("");
      setCpDescription("");
      setCpStatus("IN_TRANSIT");
      refetch();
    } catch (err) {
      setCpError(err instanceof Error ? err.message : "Gagal menambahkan checkpoint.");
    } finally {
      setCpSubmitting(false);
    }
  };

  if (isLoading) return <DetailSkeleton />;

  if (error || !order) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-danger-bg/60 text-danger">
          <AlertTriangle className="size-7" />
        </div>
        <div>
          <p className="font-body font-bold text-lg text-foreground">Gagal memuat pesanan</p>
          <p className="text-sm text-muted-foreground mt-1">{error ?? "Pesanan tidak ditemukan."}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => { setIsLoading(true); setRetryKey((k) => k + 1); }}
          className="gap-2 rounded-xl"
        >
          <RefreshCw className="size-4" />
          Coba Lagi
        </Button>
      </div>
    );
  }

  // ── Map props ──────────────────────────────────────────────────────────

  const items: OrderLineItem[] = order.order_items.map((item) => ({
    id: item.id,
    name: item.product_name_snapshot,
    variant: item.variant_name_snapshot ?? null,
    sku: item.sku_snapshot,
    price: item.price_snapshot,
    quantity: item.quantity,
    subtotal: item.subtotal,
  }));

  const pricing: OrderPricingSummary = {
    subtotal: order.subtotal,
    shipping_cost: order.shipping_cost,
    discount_amount: order.discount_amount,
    total: order.total,
    voucher_code: order.voucher_code_snapshot,
  };

  const customer = {
    name: order.customer.name,
    email: order.customer.email,
    phone: order.customer.phone ?? order.recipient_phone ?? "—",
  };

  const shipping: OrderShippingSnapshot = {
    courier: order.shipment?.provider_name ?? "—",
    service: order.shipment?.service ?? "—",
    tracking_number: order.shipment?.tracking_number ?? null,
    recipient_name: order.recipient_name,
    recipient_phone: order.recipient_phone,
    shipping_address: order.shipping_address,
    shipping_province: order.shipping_province,
    shipping_city: order.shipping_city,
    shipping_district: order.shipping_district,
    shipping_village: order.shipping_village ?? "",
    shipping_postal_code: order.shipping_postal_code,
  };

  const payment = order.payment
    ? {
        status: order.payment.status as PaymentStatus,
        method: order.payment.payment_type,
        midtrans_transaction_id: order.payment.midtrans_transaction_id ?? null,
        payment_method: order.payment.payment_method ?? null,
        payment_channel: order.payment.payment_channel ?? null,
      }
    : {
        status: "PENDING" as PaymentStatus,
        method: "—",
        midtrans_transaction_id: null,
        payment_method: null,
        payment_channel: null,
      };

  const trackings = order.shipment?.trackings ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <OrderDetailHeader
          orderNumber={order.order_number}
          status={order.status}
          createdAt={order.created_at}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setStatusDialogOpen(true)}
          className="shrink-0 gap-1.5 rounded-xl self-start sm:self-auto"
        >
          <RefreshCw className="size-4" />
          Update Status
        </Button>
      </div>

      {/* Voucher banner */}
      {order.voucher_code_snapshot && (
        <div className="rounded-2xl border border-border/20 bg-accent-yellow/20 px-4 py-3 text-sm font-body text-foreground">
          Voucher digunakan:{" "}
          <span className="font-bold">{order.voucher_code_snapshot}</span>
          {order.discount_amount > 0 && (
            <span className="text-success ml-2 font-bold">
              (diskon Rp{order.discount_amount.toLocaleString("id-ID")})
            </span>
          )}
        </div>
      )}

      {/* Dropship banner — label paket harus ditulis atas nama member */}
      {order.is_dropship && (
        <div className="rounded-2xl border border-border/20 bg-purple-100/60 px-4 py-3 text-sm font-body text-foreground">
          <span className="inline-flex items-center gap-1.5 font-bold text-purple-700">
            <Send className="size-3.5" />
            Pesanan Dropship
          </span>
          <span className="ml-2">
            Resi dan label paket wajib dibuat atas nama pengirim di bawah, bukan RoboEdu. Jangan
            masukkan dokumen berharga (invoice/surat jalan) ke dalam paket.
          </span>
        </div>
      )}

      {/* Main 2-col grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left column (2/3) ── */}
        <div className="lg:col-span-2 space-y-6">
          <OrderItemsCard items={items} pricing={pricing} />

          {order.payment && (
            <OrderRefundPanel
              orderId={order.id}
              orderStatus={order.status}
              paymentAmount={order.payment.amount}
              paymentType={order.payment.payment_type}
              refunds={localRefunds}
              onRefundSuccess={handleRefundSuccess}
              onProofUploaded={(refundId, proofUrl) => {
                setLocalRefunds((prev) =>
                  prev.map((r) => (r.id === refundId ? { ...r, proof_url: proofUrl } : r)),
                );
              }}
            />
          )}

          {/* Tambah Checkpoint — left card */}
          {order.shipment && (
            <OrderInfoCard
              icon={<Plus className="size-4" />}
              title="Tambah Checkpoint"
              accentColor="bg-primary"
            >
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Status */}
                  <div className="space-y-1">
                    <label htmlFor="cp-status" className="block text-[11px] font-semibold text-muted-foreground font-body">
                      Status
                    </label>
                    <select
                      id="cp-status"
                      value={cpStatus}
                      onChange={(e) => setCpStatus(e.target.value)}
                      disabled={cpSubmitting}
                      className="h-9 w-full rounded-2xl border border-border/20 bg-card px-3 text-xs font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                    >
                      <option value="PICKED_UP">PICKED_UP</option>
                      <option value="IN_TRANSIT">IN_TRANSIT</option>
                      <option value="AT_HUB">AT_HUB</option>
                      <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="RETURNED">RETURNED</option>
                      <option value="FAILED_ATTEMPT">FAILED_ATTEMPT</option>
                    </select>
                  </div>
                  {/* Lokasi */}
                  <div className="space-y-1">
                    <label htmlFor="cp-location" className="block text-[11px] font-semibold text-muted-foreground font-body">
                      Lokasi
                    </label>
                    <Input
                      id="cp-location"
                      value={cpLocation}
                      onChange={(e) => setCpLocation(e.target.value)}
                      placeholder="cth. Hub Jakarta Selatan"
                      disabled={cpSubmitting}
                      className="h-9 rounded-2xl border-border/20 text-xs"
                    />
                  </div>
                </div>
                {/* Deskripsi */}
                <div className="space-y-1">
                  <label htmlFor="cp-description" className="block text-[11px] font-semibold text-muted-foreground font-body">
                    Deskripsi
                  </label>
                  <Input
                    id="cp-description"
                    value={cpDescription}
                    onChange={(e) => setCpDescription(e.target.value)}
                    placeholder="cth. Paket tiba di sorting center"
                    disabled={cpSubmitting}
                    className="h-9 rounded-2xl border-border/20 text-xs"
                  />
                </div>
                {cpError && (
                  <p className="text-xs text-danger font-body flex items-center gap-1.5">
                    <AlertTriangle className="size-3.5 shrink-0" />
                    {cpError}
                  </p>
                )}
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleAddCheckpoint}
                  disabled={cpSubmitting || (!cpLocation.trim() && !cpDescription.trim())}
                  className="gap-2 rounded-xl"
                >
                  {cpSubmitting ? (
                    <><Loader2 className="size-4 animate-spin" /><span>Menyimpan...</span></>
                  ) : (
                    <><Plus className="size-4" /><span>Tambah Checkpoint</span></>
                  )}
                </Button>
              </div>
            </OrderInfoCard>
          )}
        </div>

        {/* ── Right sidebar (1/3) ── */}
        <div className="space-y-6">
          <OrderCustomerCard customer={customer} />

          {/* Pengirim Dropship — hanya muncul untuk order dropship */}
          {order.is_dropship && (
            <OrderInfoCard
              icon={<Send className="size-4" />}
              title="Pengirim Dropship"
              accentColor="bg-purple-500"
            >
              <div className="space-y-2.5">
                <p className="text-[11px] font-body text-muted-foreground leading-relaxed">
                  Data pengirim untuk resi/label paket (atas nama member, bukan RoboEdu).
                </p>
                <div>
                  <p className="font-body font-bold text-sm text-foreground">
                    {order.sender_name ?? "-"}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs font-body text-muted-foreground mt-1">
                    <Phone className="size-3.5 shrink-0" />
                    <span>{order.sender_phone ?? "-"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-body text-purple-700 bg-purple-100/60 rounded-xl px-2.5 py-1.5">
                  <User className="size-3.5 shrink-0" />
                  <span>Label paket ditulis atas nama pengirim di atas.</span>
                </div>
              </div>
            </OrderInfoCard>
          )}

          <OrderShippingCard shipping={shipping} />
          <OrderPaymentCard payment={payment} />

          {/* Riwayat Pengiriman — right sidebar card */}
          {order.shipment && (
            <OrderInfoCard
              icon={<Truck className="size-4" />}
              title="Riwayat Pengiriman"
              accentColor="bg-info"
            >
              {trackings.length > 0 ? (
                <ol className="relative pl-5 space-y-4">
                  {/* Vertical line */}
                  <div className="absolute left-2 top-1 bottom-1 w-px bg-border/20" />
                  {trackings.map((t, idx) => {
                    const isFirst = idx === 0;
                    return (
                      <li key={t.id} className="relative">
                        {/* Timeline dot */}
                        <span
                          className={`absolute -left-[13px] top-1 size-2.5 rounded-full border-2 ${
                            isFirst
                              ? "bg-primary border-primary"
                              : "bg-background border-border/40"
                          }`}
                        />
                        <p className="font-body font-semibold text-xs text-foreground leading-tight">
                          {t.status}
                        </p>
                        {t.description && (
                          <p className="text-[11px] text-muted-foreground font-body mt-0.5">{t.description}</p>
                        )}
                        {t.location && (
                          <p className="text-[11px] text-muted-foreground font-body">{t.location}</p>
                        )}
                        <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                          {fmtDatetime(t.occurred_at)}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="text-xs text-muted-foreground font-body py-2">
                  Belum ada checkpoint yang tercatat.
                </p>
              )}
            </OrderInfoCard>
          )}
        </div>
      </div>

      {/* Status update dialog */}
      <OrderStatusDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        orderId={order.id}
        orderNumber={order.order_number}
        currentStatus={order.status}
        onSuccess={handleStatusSuccess}
      />
    </div>
  );
}
