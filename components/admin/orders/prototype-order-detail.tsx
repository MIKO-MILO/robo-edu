"use client";

/**
 * PROTOTYPE — Order Detail UI Variants
 *
 * Pertanyaan: "Style apa yang cocok untuk komponen admin panel
 *              (card, badge, button, form, dialog, tabel, timeline)
 *              agar selaras dengan vibes playful minimalist guest UI?"
 *
 * 3 varian:
 *   A — Soft Neo:    border-2 + hard shadow tetap, tapi warna aksen lebih ceria,
 *                    icon card pakai pastel bg, badge lebih rounded
 *   B — Pastel Pop:  Card tanpa border tebal, shadow lembut, header card
 *                    pakai accent strip warna, button pill no-border
 *   C — Warm Minimal: Kartu "float" dengan soft shadow, tipografi ekspresif,
 *                     border hanya pada elemen interaktif, section separator tipis
 *
 * Lokasi: components/admin/orders/prototype-order-detail.tsx
 */

import React, { useState } from "react";
import {
  Package, User, Truck, CreditCard, RotateCcw, MapPin, Phone,
  Mail, Tag, ArrowLeft, RefreshCw, CheckCircle2, Clock,
  AlertTriangle, ChevronDown, Loader2, Upload, X, Calendar,
  Plus, ExternalLink,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────────────────────────────────────

const MOCK_ORDER = {
  order_number: "ORD-2024-00142",
  status: "PAID" as const,
  created_at: "2024-11-25T10:32:00Z",
  subtotal: 760_000,
  shipping_cost: 25_000,
  discount_amount: 50_000,
  total: 735_000,
  voucher_code: "ROBO10",
  customer: { name: "Budi Santoso", email: "budi@example.com", phone: "081234567890" },
  shipping: {
    courier: "JNE", service: "REG", tracking_number: "JNE9827361829",
    recipient_name: "Budi Santoso", recipient_phone: "081234567890",
    shipping_address: "Jl. Merdeka No. 10, RT 03/RW 05",
    shipping_village: "Kebayoran Baru", shipping_district: "Kebayoran Baru",
    shipping_city: "Jakarta Selatan", shipping_province: "DKI Jakarta",
    shipping_postal_code: "12110",
  },
  payment: { status: "PAID" as const, method: "bank_transfer", channel: "bca_va", tx_id: "MID-TXN-20241125-001" },
  items: [
    { id: "1", name: "Kit Robot Starter v2", variant: "Full Set", sku: "RBT-KIT-001", price: 350_000, qty: 2, subtotal: 700_000 },
    { id: "2", name: "Sensor Ultrasonic Pro", variant: null, sku: "SNS-ULT-001", price: 60_000, qty: 1, subtotal: 60_000 },
  ],
  trackings: [
    { id: "t1", status: "PICKED_UP", description: "Paket dijemput kurir", location: "Gudang Jaksel", occurred_at: "2024-11-25T14:00:00Z" },
    { id: "t2", status: "IN_TRANSIT", description: "Dalam perjalanan ke hub", location: "Hub Jakarta Selatan", occurred_at: "2024-11-25T16:30:00Z" },
    { id: "t3", status: "AT_HUB", description: "Tiba di hub sortir", location: "Hub Pusat Jakarta", occurred_at: "2024-11-25T20:00:00Z" },
  ],
  refunds: [
    { id: "r1", created_at: "2024-11-26T09:00:00Z", amount: 60_000, reason: "Sensor rusak saat tiba", method: "MIDTRANS_API", status: "SUCCESS", proof_url: null },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function fmtIDR(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}
function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}
function fmtDateShort(iso: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

type OrderStatus = "PENDING"|"PAID"|"PROCESSING"|"SHIPPED"|"DELIVERED"|"COMPLETED"|"CANCELLED"|"REFUNDED";
type PaymentStatus = "PENDING"|"PAID"|"FAILED"|"EXPIRED"|"REFUNDED";

// ─────────────────────────────────────────────────────────────────────────────
// VARIANT A — Soft Neo
// border-2 + hard shadow tetap, icon header card pakai pastel circle,
// button tetap pill + neo-shadow, badge lebih expressive
// ─────────────────────────────────────────────────────────────────────────────

function StatusBadgeA({ status, payment = false }: { status: string; payment?: boolean }) {
  const cfg: Record<string, { label: string; cls: string }> = {
    PAID:       { label: "Lunas",      cls: "bg-[#A9E8AE] text-[#1A472A] border-[#4C684E]/30" },
    PROCESSING: { label: "Diproses",   cls: "bg-[#A3B1FF] text-[#2E1065] border-[#2E1065]/20" },
    SHIPPED:    { label: "Dikirim",    cls: "bg-[#8ED8FF] text-[#0C4A6E] border-[#0C4A6E]/20" },
    DELIVERED:  { label: "Terkirim",   cls: "bg-[#A9E8AE] text-[#1A472A] border-[#4C684E]/30" },
    COMPLETED:  { label: "Selesai",    cls: "bg-[#A9E8AE] text-[#1A472A] border-[#4C684E]/30" },
    PENDING:    { label: "Menunggu",   cls: "bg-[#FFF37E] text-[#3D2900] border-[#3D2900]/20" },
    CANCELLED:  { label: "Dibatalkan", cls: "bg-[#FFAFA3] text-[#7A2E22] border-[#7A2E22]/20" },
    REFUNDED:   { label: "Direfund",   cls: "bg-[#FFD9A0] text-[#7C2D12] border-[#7C2D12]/20" },
    FAILED:     { label: "Gagal",      cls: "bg-[#FFAFA3] text-[#7A2E22] border-[#7A2E22]/20" },
    EXPIRED:    { label: "Kedaluwarsa",cls: "bg-[#ECEAE6] text-[#8F8267] border-[#8F8267]/20" },
    SUCCESS:    { label: "Sukses",     cls: "bg-[#A9E8AE] text-[#1A472A] border-[#4C684E]/30" },
  };
  const c = cfg[status] ?? cfg.PENDING;
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border", c.cls)}>
      {c.label}
    </span>
  );
}

function CardA({ icon, iconBg, title, children, className }: {
  icon: React.ReactNode; iconBg: string; title: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("rounded-3xl bg-card border-2 border-[#3D2900] p-5 space-y-3", className)}
      style={{ boxShadow: "4px 4px 0 #3D2900" }}>
      <div className="flex items-center gap-2.5">
        <div className={cn("flex size-8 items-center justify-center rounded-xl border-2 border-[#3D2900]", iconBg)}
          style={{ boxShadow: "2px 2px 0 #3D2900" }}>
          {icon}
        </div>
        <h2 className="font-heading font-bold text-sm text-foreground">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function BtnA({ variant = "outline", size = "md", children, onClick, disabled, className }: {
  variant?: "primary"|"outline"|"ghost"|"danger"; size?: "sm"|"md";
  children: React.ReactNode; onClick?: () => void; disabled?: boolean; className?: string;
}) {
  const v = {
    primary: "bg-primary text-primary-100 border-[#3D2900]",
    outline: "bg-card text-foreground border-[#3D2900]",
    ghost: "bg-transparent text-foreground border-transparent hover:bg-muted/60",
    danger: "bg-danger text-white border-[#3D2900]",
  }[variant];
  const s = size === "sm" ? "h-8 px-3.5 text-xs" : "h-10 px-5 text-sm";
  return (
    <button type="button" disabled={disabled}
      onClick={onClick}
      className={cn("inline-flex items-center gap-2 rounded-full font-semibold border-2 transition-all", v, s, disabled && "opacity-50 cursor-not-allowed", className)}
      style={disabled ? {} : { boxShadow: "3px 3px 0 #3D2900" }}
      onMouseEnter={e => { if (!disabled) { (e.currentTarget as HTMLElement).style.boxShadow = "1px 1px 0 #3D2900"; (e.currentTarget as HTMLElement).style.transform = "translate(2px,2px)"; }}}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = disabled ? "" : "3px 3px 0 #3D2900"; (e.currentTarget as HTMLElement).style.transform = ""; }}
    >
      {children}
    </button>
  );
}

export function VariantA() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cpStatus, setCpStatus] = useState("IN_TRANSIT");
  const o = MOCK_ORDER;

  return (
    <div className="space-y-5 pb-16 font-body">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BtnA variant="outline" size="sm" onClick={() => {}}>
            <ArrowLeft className="size-3.5" /> Kembali
          </BtnA>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-heading text-xl font-bold text-foreground">{o.order_number}</h1>
              <StatusBadgeA status={o.status} />
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Calendar className="size-3" /> {fmtDate(o.created_at)}
            </p>
          </div>
        </div>
        <BtnA variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
          <RefreshCw className="size-3.5" /> Update Status
        </BtnA>
      </div>

      {/* Grid utama */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Kiri: items + refund */}
        <div className="lg:col-span-2 space-y-5">
          {/* Items */}
          <CardA icon={<Package className="size-4" />} iconBg="bg-[#8ED8FF] text-[#0C4A6E]" title={`Item Pesanan (${o.items.length})`}>
            <div className="divide-y divide-border/60">
              {o.items.map(item => (
                <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-sm text-foreground">{item.name}</p>
                    {item.variant && <p className="text-xs text-muted-foreground">Varian: {item.variant}</p>}
                    <p className="text-xs text-muted-foreground">SKU: {item.sku} · {fmtIDR(item.price)} × {item.qty}</p>
                  </div>
                  <span className="font-heading font-bold text-sm text-foreground shrink-0">{fmtIDR(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t-2 border-border space-y-2 text-sm">
              {[
                ["Subtotal", fmtIDR(o.subtotal)],
                ["Ongkir", fmtIDR(o.shipping_cost)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-muted-foreground"><span>{k}</span><span>{v}</span></div>
              ))}
              {o.discount_amount > 0 && (
                <div className="flex justify-between text-success">
                  <span className="flex items-center gap-1">Diskon <span className="bg-[#A9E8AE] text-[#1A472A] border border-[#4C684E]/30 font-mono text-[10px] px-1.5 rounded">{o.voucher_code}</span></span>
                  <span>-{fmtIDR(o.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t-2 border-border font-heading font-bold text-base">
                <span>Total</span><span className="text-primary">{fmtIDR(o.total)}</span>
              </div>
            </div>
          </CardA>

          {/* Refund Panel */}
          <CardA icon={<RotateCcw className="size-4" />} iconBg="bg-[#FFD9A0] text-[#7C2D12]" title="Refund">
            <div className="flex flex-wrap gap-4 rounded-2xl border-2 border-border bg-muted/30 px-4 py-3 text-xs">
              {[["Total Bayar", fmtIDR(o.total), "text-foreground"], ["Sudah Direfund", fmtIDR(60_000), "text-warning"], ["Sisa", fmtIDR(o.total - 60_000), "text-foreground"]].map(([k, v, c]) => (
                <div key={k} className="flex flex-col gap-0.5"><span className="text-muted-foreground">{k}</span><span className={cn("font-bold", c)}>{v}</span></div>
              ))}
            </div>
            {/* Riwayat */}
            <div className="overflow-x-auto rounded-2xl border-2 border-border">
              <table className="w-full min-w-[500px] text-xs">
                <thead><tr className="border-b-2 border-border bg-muted/40">
                  {["Tanggal","Nominal","Alasan","Metode","Status","Bukti"].map(h => (
                    <th key={h} className="text-left py-2.5 px-3 font-bold text-foreground uppercase text-[10px] tracking-wider">{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {o.refunds.map(r => (
                    <tr key={r.id} className="border-b border-border/40 last:border-0">
                      <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">{fmtDateShort(r.created_at)}</td>
                      <td className="py-2.5 px-3 font-bold">{fmtIDR(r.amount)}</td>
                      <td className="py-2.5 px-3 max-w-[150px]"><span className="line-clamp-2">{r.reason}</span></td>
                      <td className="py-2.5 px-3"><span className="bg-[#8ED8FF] text-[#0C4A6E] border border-[#0C4A6E]/20 px-2 py-0.5 rounded-full text-[11px] font-bold">Otomatis</span></td>
                      <td className="py-2.5 px-3"><StatusBadgeA status={r.status} /></td>
                      <td className="py-2.5 px-3 text-muted-foreground">—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardA>

          {/* Tracking */}
          <CardA icon={<Truck className="size-4" />} iconBg="bg-[#A3B1FF] text-[#2E1065]" title="Riwayat Pengiriman">
            <ol className="relative border-l-2 border-border pl-5 space-y-4">
              {o.trackings.map((t, i) => (
                <li key={t.id} className="relative">
                  <div className="absolute -left-[1.4375rem] top-1 size-3.5 rounded-full border-2 border-primary bg-background" />
                  <p className="font-heading font-bold text-xs text-foreground">{t.status}</p>
                  {t.description && <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>}
                  {t.location && <p className="text-[11px] text-muted-foreground/70">{t.location}</p>}
                  <p className="text-[11px] text-muted-foreground/60 mt-0.5">{fmtDateShort(t.occurred_at)}</p>
                </li>
              ))}
            </ol>
            {/* Form tambah checkpoint */}
            <div className="rounded-2xl border-2 border-border bg-muted/20 p-3 space-y-3">
              <p className="text-xs font-heading font-bold text-foreground flex items-center gap-1.5">
                <Plus className="size-3.5" /> Tambah Checkpoint
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">Status</label>
                  <select value={cpStatus} onChange={e => setCpStatus(e.target.value)}
                    className="h-9 w-full rounded-2xl border-2 border-border bg-card px-3 text-xs font-body text-foreground focus:outline-none focus:ring-2 focus:ring-ring/40">
                    {["PICKED_UP","IN_TRANSIT","AT_HUB","OUT_FOR_DELIVERY","DELIVERED","RETURNED","FAILED_ATTEMPT"].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">Lokasi</label>
                  <input placeholder="cth. Hub Jakarta Selatan"
                    className="h-9 w-full rounded-2xl border-2 border-border bg-card px-3 text-xs font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40" />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">Deskripsi</label>
                  <input placeholder="Deskripsi singkat checkpoint..."
                    className="h-9 w-full rounded-2xl border-2 border-border bg-card px-3 text-xs font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40" />
                </div>
              </div>
              <BtnA variant="primary" size="sm"><Plus className="size-3.5" /> Tambah</BtnA>
            </div>
          </CardA>
        </div>

        {/* Kanan: sidebar */}
        <div className="space-y-5">
          <CardA icon={<User className="size-4" />} iconBg="bg-[#FFC0DD] text-[#831843]" title="Pemesan">
            <div className="space-y-2 text-xs">
              <p className="font-bold text-sm text-foreground">{o.customer.name}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Mail className="size-3.5" />{o.customer.email}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Phone className="size-3.5" />{o.customer.phone}</p>
            </div>
          </CardA>
          <CardA icon={<Truck className="size-4" />} iconBg="bg-[#A9E8AE] text-[#1A472A]" title="Pengiriman">
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-foreground">{o.shipping.courier} · {o.shipping.service}</p>
              <p className="text-muted-foreground">No. Resi: <span className="font-mono font-bold text-foreground">{o.shipping.tracking_number}</span></p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><User className="size-3.5" />{o.shipping.recipient_name}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Phone className="size-3.5" />{o.shipping.recipient_phone}</p>
              <p className="flex items-start gap-1.5 text-muted-foreground"><MapPin className="size-3.5 mt-0.5 shrink-0" />{[o.shipping.shipping_address, o.shipping.shipping_city, o.shipping.shipping_province].join(", ")}</p>
            </div>
          </CardA>
          <CardA icon={<CreditCard className="size-4" />} iconBg="bg-[#FFF37E] text-[#3D2900]" title="Pembayaran">
            <div className="space-y-2 text-xs">
              {[["Status","", true], ["Metode", o.payment.method, false], ["Channel", o.payment.channel, false], ["TX ID", o.payment.tx_id, false]].map(([k, v, isBadge]) =>
                isBadge ? (
                  <div key={String(k)} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{k}</span>
                    <StatusBadgeA status={o.payment.status} />
                  </div>
                ) : v ? (
                  <div key={String(k)} className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground shrink-0">{k}</span>
                    <span className="font-semibold text-foreground break-all text-right">{String(v)}</span>
                  </div>
                ) : null
              )}
            </div>
          </CardA>
        </div>
      </div>

      {/* Dialog stub */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setDialogOpen(false)}>
          <div className="bg-card rounded-3xl border-2 border-[#3D2900] p-6 w-full max-w-sm space-y-4" style={{ boxShadow: "6px 6px 0 #3D2900" }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-2xl bg-[#8ED8FF] text-[#0C4A6E] border-2 border-[#3D2900]">
                <RefreshCw className="size-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base">Update Status</h3>
                <p className="text-xs text-muted-foreground">{MOCK_ORDER.order_number}</p>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-border bg-muted/40 px-4 py-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Status saat ini</span>
              <StatusBadgeA status="PAID" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Pilih status baru:</p>
            <div className="grid grid-cols-2 gap-2">
              {["PROCESSING","CANCELLED"].map(s => (
                <button key={s} type="button"
                  className="p-3 rounded-2xl border-2 border-border hover:border-primary bg-card flex flex-col items-center gap-2 transition-all"
                  style={{ boxShadow: "2px 2px 0 #3D2900" }}>
                  <StatusBadgeA status={s} />
                  <span className="text-xs text-muted-foreground">{s === "PROCESSING" ? "Diproses" : "Dibatalkan"}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <BtnA variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Batal</BtnA>
              <BtnA variant="primary" size="sm"><RefreshCw className="size-3.5" /> Update</BtnA>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VARIANT B — Pastel Pop
// Card tanpa border tebal, shadow lembut, header card pakai accent colored strip,
// button pill tanpa border tebal, hover scale ala guest
// ─────────────────────────────────────────────────────────────────────────────

const CARD_SHADOW = { boxShadow: "0 2px 14px rgba(61,41,0,0.08)" } as const;

function StatusBadgeB({ status }: { status: string }) {
  const cfg: Record<string, { label: string; cls: string }> = {
    PAID:       { label: "Lunas",       cls: "bg-[#A9E8AE]/50 text-[#1A472A]" },
    PROCESSING: { label: "Diproses",    cls: "bg-[#A3B1FF]/40 text-[#2E1065]" },
    SHIPPED:    { label: "Dikirim",     cls: "bg-[#8ED8FF]/50 text-[#0C4A6E]" },
    DELIVERED:  { label: "Terkirim",    cls: "bg-[#A9E8AE]/50 text-[#1A472A]" },
    COMPLETED:  { label: "Selesai",     cls: "bg-[#A9E8AE]/50 text-[#1A472A]" },
    PENDING:    { label: "Menunggu",    cls: "bg-[#FFF37E]/80 text-[#3D2900]" },
    CANCELLED:  { label: "Dibatalkan",  cls: "bg-[#FFAFA3]/50 text-[#7A2E22]" },
    REFUNDED:   { label: "Direfund",    cls: "bg-[#FFD9A0]/60 text-[#7C2D12]" },
    FAILED:     { label: "Gagal",       cls: "bg-[#FFAFA3]/50 text-[#7A2E22]" },
    EXPIRED:    { label: "Kedaluwarsa", cls: "bg-muted text-muted-foreground" },
    SUCCESS:    { label: "Sukses",      cls: "bg-[#A9E8AE]/50 text-[#1A472A]" },
  };
  const c = cfg[status] ?? cfg.PENDING;
  return <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold", c.cls)}>{c.label}</span>;
}

function CardB({ accentColor, title, icon, children, className }: {
  accentColor: string; title: string; icon: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("rounded-3xl bg-card overflow-hidden", className)} style={CARD_SHADOW}>
      {/* Thin accent strip top */}
      <div className="h-1" style={{ backgroundColor: accentColor }} />
      <div className="p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-full" style={{ backgroundColor: accentColor + "33" }}>
            <span style={{ color: accentColor }}>{icon}</span>
          </div>
          <h2 className="font-heading font-bold text-sm text-foreground">{title}</h2>
        </div>
        {children}
      </div>
    </div>
  );
}

function BtnB({ variant = "outline", size = "md", children, onClick, disabled, className }: {
  variant?: "primary"|"outline"|"ghost"; size?: "sm"|"md";
  children: React.ReactNode; onClick?: () => void; disabled?: boolean; className?: string;
}) {
  const v = {
    primary: "bg-primary text-primary-100 hover:bg-primary-700",
    outline: "bg-card text-foreground border border-border/40 hover:bg-muted",
    ghost:   "bg-transparent text-foreground hover:bg-muted/60",
  }[variant];
  const s = size === "sm" ? "h-8 px-3.5 text-xs" : "h-10 px-5 text-sm";
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className={cn("inline-flex items-center gap-2 rounded-full font-semibold transition-all duration-200 hover:scale-105", v, s, disabled && "opacity-50 cursor-not-allowed pointer-events-none", className)}>
      {children}
    </button>
  );
}

export function VariantB() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cpStatus, setCpStatus] = useState("IN_TRANSIT");
  const o = MOCK_ORDER;

  return (
    <div className="space-y-5 pb-16 font-body">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BtnB variant="outline" size="sm" onClick={() => {}}>
            <ArrowLeft className="size-3.5" /> Kembali
          </BtnB>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-heading text-xl font-bold text-foreground">{o.order_number}</h1>
              <StatusBadgeB status={o.status} />
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Calendar className="size-3" /> {fmtDate(o.created_at)}
            </p>
          </div>
        </div>
        <BtnB variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
          <RefreshCw className="size-3.5" /> Update Status
        </BtnB>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Items */}
          <CardB accentColor="#2483D0" icon={<Package className="size-4" />} title={`Item Pesanan (${o.items.length})`}>
            <div className="divide-y divide-border/30">
              {o.items.map(item => (
                <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-sm text-foreground">{item.name}</p>
                    {item.variant && <p className="text-xs text-muted-foreground">Varian: {item.variant}</p>}
                    <p className="text-xs text-muted-foreground">SKU: {item.sku} · {fmtIDR(item.price)} × {item.qty}</p>
                  </div>
                  <span className="font-heading font-bold text-sm text-foreground shrink-0">{fmtIDR(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-border/20 space-y-2 text-sm">
              {[["Subtotal", fmtIDR(o.subtotal)], ["Ongkir", fmtIDR(o.shipping_cost)]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-muted-foreground"><span>{k}</span><span>{v}</span></div>
              ))}
              {o.discount_amount > 0 && (
                <div className="flex justify-between text-[#1A472A]">
                  <span className="flex items-center gap-1">Diskon <span className="bg-[#A9E8AE]/50 text-[#1A472A] font-mono text-[10px] px-1.5 rounded-full">{o.voucher_code}</span></span>
                  <span>-{fmtIDR(o.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-border/20 font-heading font-bold text-base">
                <span>Total</span><span className="text-primary">{fmtIDR(o.total)}</span>
              </div>
            </div>
          </CardB>

          {/* Refund */}
          <CardB accentColor="#FFD9A0" icon={<RotateCcw className="size-4" />} title="Refund">
            <div className="flex flex-wrap gap-4 rounded-2xl bg-muted/40 px-4 py-3 text-xs">
              {[["Total Bayar", fmtIDR(o.total), "text-foreground"], ["Sudah Direfund", fmtIDR(60_000), "text-warning"], ["Sisa", fmtIDR(o.total - 60_000), "text-foreground"]].map(([k, v, c]) => (
                <div key={k} className="flex flex-col gap-0.5"><span className="text-muted-foreground">{k}</span><span className={cn("font-bold", c)}>{v}</span></div>
              ))}
            </div>
            <div className="overflow-x-auto rounded-2xl border border-border/20 bg-background">
              <table className="w-full min-w-[500px] text-xs">
                <thead><tr className="border-b border-border/20 bg-muted/30">
                  {["Tanggal","Nominal","Alasan","Metode","Status","Bukti"].map(h => (
                    <th key={h} className="text-left py-2.5 px-3 font-semibold text-muted-foreground text-[11px] uppercase tracking-wide">{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {o.refunds.map(r => (
                    <tr key={r.id} className="border-b border-border/10 last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">{fmtDateShort(r.created_at)}</td>
                      <td className="py-2.5 px-3 font-bold">{fmtIDR(r.amount)}</td>
                      <td className="py-2.5 px-3 max-w-[150px]"><span className="line-clamp-2">{r.reason}</span></td>
                      <td className="py-2.5 px-3"><span className="bg-[#8ED8FF]/50 text-[#0C4A6E] px-2 py-0.5 rounded-full text-[11px] font-bold">Otomatis</span></td>
                      <td className="py-2.5 px-3"><StatusBadgeB status={r.status} /></td>
                      <td className="py-2.5 px-3 text-muted-foreground">—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardB>

          {/* Tracking */}
          <CardB accentColor="#A3B1FF" icon={<Truck className="size-4" />} title="Riwayat Pengiriman">
            <ol className="relative border-l border-border/30 pl-5 space-y-4">
              {o.trackings.map(t => (
                <li key={t.id} className="relative">
                  <div className="absolute -left-[1.1875rem] top-1 size-3 rounded-full bg-primary" />
                  <p className="font-heading font-bold text-xs text-foreground">{t.status}</p>
                  {t.description && <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>}
                  {t.location && <p className="text-[11px] text-muted-foreground/70">{t.location}</p>}
                  <p className="text-[11px] text-muted-foreground/60 mt-0.5">{fmtDateShort(t.occurred_at)}</p>
                </li>
              ))}
            </ol>
            <div className="rounded-2xl bg-muted/30 p-3 space-y-3">
              <p className="text-xs font-heading font-bold text-foreground flex items-center gap-1.5">
                <Plus className="size-3.5" /> Tambah Checkpoint
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">Status</label>
                  <select value={cpStatus} onChange={e => setCpStatus(e.target.value)}
                    className="h-9 w-full rounded-2xl border border-border/40 bg-card px-3 text-xs font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30">
                    {["PICKED_UP","IN_TRANSIT","AT_HUB","OUT_FOR_DELIVERY","DELIVERED","RETURNED","FAILED_ATTEMPT"].map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">Lokasi</label>
                  <input placeholder="cth. Hub Jakarta Selatan"
                    className="h-9 w-full rounded-2xl border border-border/40 bg-card px-3 text-xs font-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[11px] font-semibold text-muted-foreground">Deskripsi</label>
                  <input placeholder="Deskripsi singkat checkpoint..."
                    className="h-9 w-full rounded-2xl border border-border/40 bg-card px-3 text-xs font-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
                </div>
              </div>
              <BtnB variant="primary" size="sm"><Plus className="size-3.5" /> Tambah</BtnB>
            </div>
          </CardB>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <CardB accentColor="#FFC0DD" icon={<User className="size-4" />} title="Pemesan">
            <div className="space-y-2 text-xs">
              <p className="font-bold text-sm text-foreground">{o.customer.name}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Mail className="size-3.5" />{o.customer.email}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Phone className="size-3.5" />{o.customer.phone}</p>
            </div>
          </CardB>
          <CardB accentColor="#A9E8AE" icon={<Truck className="size-4" />} title="Pengiriman">
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-foreground">{o.shipping.courier} · {o.shipping.service}</p>
              <p className="text-muted-foreground">Resi: <span className="font-mono font-bold text-foreground">{o.shipping.tracking_number}</span></p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><User className="size-3.5" />{o.shipping.recipient_name}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Phone className="size-3.5" />{o.shipping.recipient_phone}</p>
              <p className="flex items-start gap-1.5 text-muted-foreground"><MapPin className="size-3.5 mt-0.5 shrink-0" />{[o.shipping.shipping_address, o.shipping.shipping_city, o.shipping.shipping_province].join(", ")}</p>
            </div>
          </CardB>
          <CardB accentColor="#FFF37E" icon={<CreditCard className="size-4" />} title="Pembayaran">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadgeB status={o.payment.status} />
              </div>
              {[["Metode", o.payment.method], ["Channel", o.payment.channel], ["TX ID", o.payment.tx_id]].map(([k, v]) => v ? (
                <div key={k} className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground shrink-0">{k}</span>
                  <span className="font-semibold text-foreground break-all text-right text-[11px]">{v}</span>
                </div>
              ) : null)}
            </div>
          </CardB>
        </div>
      </div>

      {/* Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={() => setDialogOpen(false)}>
          <div className="bg-card rounded-3xl p-6 w-full max-w-sm space-y-4" style={{ boxShadow: "0 8px 40px rgba(61,41,0,0.18)" }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-[#8ED8FF]/50">
                <RefreshCw className="size-5 text-[#0C4A6E]" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-base">Update Status</h3>
                <p className="text-xs text-muted-foreground">{MOCK_ORDER.order_number}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-muted/40 px-4 py-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Status saat ini</span>
              <StatusBadgeB status="PAID" />
            </div>
            <p className="text-xs font-semibold text-muted-foreground">Pilih status baru:</p>
            <div className="grid grid-cols-2 gap-2">
              {["PROCESSING","CANCELLED"].map(s => (
                <button key={s} type="button"
                  className="p-3 rounded-2xl bg-muted/40 hover:bg-muted transition-colors flex flex-col items-center gap-2 cursor-pointer">
                  <StatusBadgeB status={s} />
                  <span className="text-xs text-muted-foreground">{s === "PROCESSING" ? "Diproses" : "Dibatalkan"}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <BtnB variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Batal</BtnB>
              <BtnB variant="primary" size="sm"><RefreshCw className="size-3.5" /> Update</BtnB>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VARIANT C — Warm Minimal
// Kartu "float" di atas background krem, shadow tipis, border hanya elemen interaktif,
// tipografi ekspresif (judul besar), section separator berupa gap saja
// ─────────────────────────────────────────────────────────────────────────────

const SOFT_SHADOW = { boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.05)" } as const;

function StatusBadgeC({ status }: { status: string }) {
  const cfg: Record<string, { label: string; dot: string; cls: string }> = {
    PAID:       { label: "Lunas",       dot: "bg-[#4C684E]", cls: "text-[#4C684E] bg-[#4C684E]/10" },
    PROCESSING: { label: "Diproses",    dot: "bg-[#2E1065]", cls: "text-[#2E1065] bg-[#2E1065]/10" },
    SHIPPED:    { label: "Dikirim",     dot: "bg-[#0C4A6E]", cls: "text-[#0C4A6E] bg-[#0C4A6E]/10" },
    DELIVERED:  { label: "Terkirim",    dot: "bg-[#4C684E]", cls: "text-[#4C684E] bg-[#4C684E]/10" },
    COMPLETED:  { label: "Selesai",     dot: "bg-[#4C684E]", cls: "text-[#4C684E] bg-[#4C684E]/10" },
    PENDING:    { label: "Menunggu",    dot: "bg-[#D97706]", cls: "text-[#D97706] bg-[#D97706]/10" },
    CANCELLED:  { label: "Dibatalkan",  dot: "bg-[#7A2E22]", cls: "text-[#7A2E22] bg-[#7A2E22]/10" },
    REFUNDED:   { label: "Direfund",    dot: "bg-[#7C2D12]", cls: "text-[#7C2D12] bg-[#7C2D12]/10" },
    FAILED:     { label: "Gagal",       dot: "bg-[#7A2E22]", cls: "text-[#7A2E22] bg-[#7A2E22]/10" },
    EXPIRED:    { label: "Kedaluwarsa", dot: "bg-muted-foreground", cls: "text-muted-foreground bg-muted" },
    SUCCESS:    { label: "Sukses",      dot: "bg-[#4C684E]", cls: "text-[#4C684E] bg-[#4C684E]/10" },
  };
  const c = cfg[status] ?? cfg.PENDING;
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold", c.cls)}>
      <span className={cn("size-1.5 rounded-full", c.dot)} />
      {c.label}
    </span>
  );
}

function CardC({ title, children, className }: {
  title?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("rounded-3xl bg-card p-5", className)} style={SOFT_SHADOW}>
      {title && <h2 className="font-body font-extrabold text-sm text-foreground tracking-tight mb-3">{title}</h2>}
      {children}
    </div>
  );
}

function BtnC({ variant = "outline", size = "md", children, onClick, disabled, className }: {
  variant?: "primary"|"outline"|"ghost"; size?: "sm"|"md";
  children: React.ReactNode; onClick?: () => void; disabled?: boolean; className?: string;
}) {
  const v = {
    primary: "bg-primary text-primary-100 hover:-translate-y-0.5",
    outline: "bg-background text-foreground border border-border/30 hover:bg-muted",
    ghost:   "text-foreground hover:bg-muted/60",
  }[variant];
  const s = size === "sm" ? "h-8 px-3.5 text-xs" : "h-10 px-5 text-sm";
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className={cn("inline-flex items-center gap-2 rounded-full font-semibold transition-all duration-200", v, s, disabled && "opacity-50 pointer-events-none", className)}
      style={SOFT_SHADOW}>
      {children}
    </button>
  );
}

export function VariantC() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cpStatus, setCpStatus] = useState("IN_TRANSIT");
  const o = MOCK_ORDER;

  return (
    <div className="space-y-5 pb-16 font-body">
      {/* Header — tipografi ekspresif */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BtnC variant="ghost" size="sm" onClick={() => {}}>
              <ArrowLeft className="size-3.5" />
            </BtnC>
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-widest">Detail Pesanan</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-body text-2xl font-extrabold text-foreground tracking-tight">{o.order_number}</h1>
            <StatusBadgeC status={o.status} />
          </div>
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <Clock className="size-3" /> {fmtDate(o.created_at)}
          </p>
        </div>
        <BtnC variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
          <RefreshCw className="size-3.5" /> Update Status
        </BtnC>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {/* Items */}
          <CardC title={`Item Pesanan · ${o.items.length} produk`}>
            <div className="divide-y divide-border/15">
              {o.items.map(item => (
                <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-sm text-foreground">{item.name}</p>
                    {item.variant && <p className="text-xs text-muted-foreground">Varian: {item.variant}</p>}
                    <p className="text-xs text-muted-foreground">SKU: {item.sku} · {fmtIDR(item.price)} × {item.qty}</p>
                  </div>
                  <span className="font-body font-bold text-sm text-foreground shrink-0">{fmtIDR(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="pt-3 mt-1 space-y-2 text-sm">
              {[["Subtotal", fmtIDR(o.subtotal)], ["Ongkir", fmtIDR(o.shipping_cost)]].map(([k, v]) => (
                <div key={k} className="flex justify-between text-muted-foreground"><span>{k}</span><span>{v}</span></div>
              ))}
              {o.discount_amount > 0 && (
                <div className="flex justify-between text-[#1A472A]">
                  <span className="flex items-center gap-1">Diskon <span className="text-[10px] bg-[#A9E8AE]/40 px-1.5 rounded-full font-mono">{o.voucher_code}</span></span>
                  <span>-{fmtIDR(o.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-border/15 font-body font-bold text-base">
                <span>Total</span><span className="text-primary">{fmtIDR(o.total)}</span>
              </div>
            </div>
          </CardC>

          {/* Refund */}
          <CardC title="Refund">
            <div className="flex flex-wrap gap-4 rounded-2xl bg-background px-4 py-3 text-xs mb-3" style={{ boxShadow: "inset 0 1px 4px rgba(61,41,0,0.06)" }}>
              {[["Total Bayar", fmtIDR(o.total), ""], ["Sudah Direfund", fmtIDR(60_000), "text-warning"], ["Sisa", fmtIDR(o.total - 60_000), "text-foreground"]].map(([k, v, c]) => (
                <div key={k} className="flex flex-col gap-0.5"><span className="text-muted-foreground">{k}</span><span className={cn("font-bold", c || "text-foreground")}>{v}</span></div>
              ))}
            </div>
            <div className="overflow-x-auto rounded-2xl bg-background" style={SOFT_SHADOW}>
              <table className="w-full min-w-[500px] text-xs">
                <thead><tr className="border-b border-border/15">
                  {["Tanggal","Nominal","Alasan","Metode","Status","Bukti"].map(h => (
                    <th key={h} className="text-left py-2.5 px-3 font-semibold text-muted-foreground text-[11px]">{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {o.refunds.map(r => (
                    <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">{fmtDateShort(r.created_at)}</td>
                      <td className="py-2.5 px-3 font-bold">{fmtIDR(r.amount)}</td>
                      <td className="py-2.5 px-3 max-w-[150px]"><span className="line-clamp-2">{r.reason}</span></td>
                      <td className="py-2.5 px-3"><span className="text-primary/80 text-[11px] font-semibold">Otomatis</span></td>
                      <td className="py-2.5 px-3"><StatusBadgeC status={r.status} /></td>
                      <td className="py-2.5 px-3 text-muted-foreground">—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardC>

          {/* Form tambah checkpoint — tetap di kiri */}
          <CardC title="Tambah Checkpoint">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-muted-foreground">Status</label>
                <select value={cpStatus} onChange={e => setCpStatus(e.target.value)}
                  className="h-9 w-full rounded-2xl border border-border/20 bg-card px-3 text-xs font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20">
                  {["PICKED_UP","IN_TRANSIT","AT_HUB","OUT_FOR_DELIVERY","DELIVERED","RETURNED","FAILED_ATTEMPT"].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-muted-foreground">Lokasi</label>
                <input placeholder="cth. Hub Jakarta Selatan"
                  className="h-9 w-full rounded-2xl border border-border/20 bg-card px-3 text-xs font-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="block text-[11px] font-semibold text-muted-foreground">Deskripsi</label>
                <input placeholder="Deskripsi singkat checkpoint..."
                  className="h-9 w-full rounded-2xl border border-border/20 bg-card px-3 text-xs font-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20" />
              </div>
            </div>
            <BtnC variant="primary" size="sm" className="mt-1"><Plus className="size-3.5" /> Tambah</BtnC>
          </CardC>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <CardC title="Pemesan">
            <div className="space-y-2 text-xs">
              <p className="font-bold text-sm text-foreground">{o.customer.name}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Mail className="size-3.5" />{o.customer.email}</p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Phone className="size-3.5" />{o.customer.phone}</p>
            </div>
          </CardC>
          <CardC title="Pengiriman">
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-foreground">{o.shipping.courier} · {o.shipping.service}</p>
              <p className="text-muted-foreground">Resi: <span className="font-mono font-bold text-foreground">{o.shipping.tracking_number}</span></p>
              <p className="flex items-center gap-1.5 text-muted-foreground"><User className="size-3.5" />{o.shipping.recipient_name}</p>
              <p className="flex items-start gap-1.5 text-muted-foreground"><MapPin className="size-3.5 mt-0.5 shrink-0" />{[o.shipping.shipping_address, o.shipping.shipping_city, o.shipping.shipping_province].join(", ")}</p>
            </div>
          </CardC>
          <CardC title="Pembayaran">
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadgeC status={o.payment.status} />
              </div>
              {[["Metode", o.payment.method], ["Channel", o.payment.channel], ["TX ID", o.payment.tx_id]].map(([k, v]) => v ? (
                <div key={k} className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground shrink-0">{k}</span>
                  <span className="font-semibold text-foreground break-all text-right text-[11px]">{v}</span>
                </div>
              ) : null)}
            </div>
          </CardC>

          {/* Riwayat Pengiriman — card baru di sidebar setelah Pembayaran */}
          <CardC title="Riwayat Pengiriman">
            {o.trackings.length === 0 ? (
              <p className="text-xs text-muted-foreground">Belum ada checkpoint.</p>
            ) : (
              <ol className="relative pl-5 space-y-4">
                <div className="absolute left-[9px] top-2 bottom-2 w-px bg-border/20" />
                {o.trackings.map((t, i) => (
                  <li key={t.id} className="relative">
                    <div className={cn(
                      "absolute -left-[1.0625rem] top-1 size-2.5 rounded-full border-2",
                      i === 0 ? "border-primary bg-primary" : "border-border/30 bg-background"
                    )} />
                    <p className="font-semibold text-xs text-foreground leading-tight">{t.status}</p>
                    {t.description && (
                      <p className="text-[11px] text-muted-foreground mt-0.5">{t.description}</p>
                    )}
                    {t.location && (
                      <p className="text-[11px] text-muted-foreground/60">{t.location}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground/40 mt-0.5">
                      {fmtDateShort(t.occurred_at)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardC>
        </div>
      </div>

      {/* Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={() => setDialogOpen(false)}>
          <div className="bg-card rounded-3xl p-6 w-full max-w-sm space-y-4" style={{ boxShadow: "0 8px 48px rgba(61,41,0,0.15)" }} onClick={e => e.stopPropagation()}>
            <h3 className="font-body font-extrabold text-lg text-foreground">Update Status</h3>
            <p className="text-xs text-muted-foreground -mt-3">{MOCK_ORDER.order_number}</p>
            <div className="rounded-2xl bg-background px-4 py-3 flex items-center justify-between text-xs" style={SOFT_SHADOW}>
              <span className="text-muted-foreground">Status saat ini</span>
              <StatusBadgeC status="PAID" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {["PROCESSING","CANCELLED"].map(s => (
                <button key={s} type="button"
                  className="p-3 rounded-2xl bg-background hover:bg-muted/50 transition-colors flex flex-col items-center gap-2 cursor-pointer"
                  style={SOFT_SHADOW}>
                  <StatusBadgeC status={s} />
                  <span className="text-xs text-muted-foreground">{s === "PROCESSING" ? "Diproses" : "Dibatalkan"}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <BtnC variant="outline" size="sm" onClick={() => setDialogOpen(false)}>Batal</BtnC>
              <BtnC variant="primary" size="sm"><RefreshCw className="size-3.5" /> Update</BtnC>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
