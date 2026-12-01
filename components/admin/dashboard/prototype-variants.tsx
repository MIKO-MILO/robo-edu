"use client";

/**
 * PROTOTYPE — Dashboard Admin Bento Layout
 * KPI cards: full pastel bg, icon circle gelap di kiri atas, value besar, sub-teks, expand icon pojok kanan atas
 * Layout sisanya: grafik area, order terbaru, produk terlaris, stok menipis, complaint
 */

import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  DollarSign,
  ShoppingBag,
  Clock,
  Users,
  Star,
  MessageCircle,
  RefreshCw,
  Zap,
  ChevronRight,
  Maximize2,
  TrendingUp,
  TrendingDown,
  Package,
  Flame,
  Trophy,
  ArrowUpRight,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function fmtShort(n: number) {
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1).replace(".", ",")}jt`;
  if (n >= 1_000) return `Rp ${(n / 1_000).toFixed(0)}rb`;
  return `Rp ${n}`;
}
function fmtFull(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}
function fmtNum(n: number) {
  return new Intl.NumberFormat("id-ID").format(n);
}

// ─────────────────────────────────────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────────────────────────────────────

function genDays(count: number) {
  const out = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const lbl =
      count <= 7 ? d.toLocaleDateString("id-ID", { weekday: "short" })
      : count <= 30 ? `${d.getDate()}/${d.getMonth() + 1}`
      : d.toLocaleDateString("id-ID", { month: "short", day: "numeric" });
    const rev = Math.max(0, Math.round(1_200_000 + Math.sin(i * 0.4) * 500_000 + Math.random() * 800_000));
    out.push({ lbl, revenue: rev, orders: Math.round(rev / 180_000) });
  }
  return out;
}

const CHART = { "7": genDays(7), "30": genDays(30), "90": genDays(90) } as const;
type Range = keyof typeof CHART;

const RECENT_ORDERS = [
  { no: "ORD-2024-001", customer: "Budi Santoso",  total: 350_000, status: "paid",       time: "2 mnt lalu" },
  { no: "ORD-2024-002", customer: "Siti Rahayu",   total: 125_000, status: "pending",    time: "15 mnt lalu" },
  { no: "ORD-2024-003", customer: "Ahmad Fauzi",   total: 720_000, status: "processing", time: "1 jam lalu" },
  { no: "ORD-2024-004", customer: "Dewi Lestari",  total: 210_000, status: "shipped",    time: "2 jam lalu" },
  { no: "ORD-2024-005", customer: "Rudi Hartono",  total: 89_000,  status: "completed",  time: "3 jam lalu" },
  { no: "ORD-2024-006", customer: "Rina Wati",     total: 450_000, status: "paid",       time: "4 jam lalu" },
];

const TOP_PRODUCTS = [
  { name: "Kit Robot Starter v2",    sold: 84, revenue: 29_400_000 },
  { name: "Sensor Ultrasonic Pro",   sold: 61, revenue:  7_625_000 },
  { name: "Controller Arduino Nano", sold: 48, revenue:  4_272_000 },
  { name: "Servo Motor Set",         sold: 35, revenue:  7_350_000 },
  { name: "LED Matrix Display",      sold: 29, revenue:  2_175_000 },
];

const LOW_STOCK = [
  { name: "Kit Robot Starter v2",  variant: "Full Set",  stock: 3,  threshold: 10 },
  { name: "Sensor Ultrasonic Pro", variant: "Default",   stock: 1,  threshold: 5  },
  { name: "Motor DC 5V",           variant: "Pack of 2", stock: 4,  threshold: 8  },
  { name: "Battery 9V Alkaline",   variant: "Single",    stock: 2,  threshold: 15 },
];

const COMPLAINTS = [
  { subject: "Produk tidak sesuai deskripsi",   customer: "Budi S.",  status: "open",      ago: "1 hari lalu" },
  { subject: "Pengiriman terlambat 1 minggu",   customer: "Siti R.",  status: "in_review", ago: "3 hari lalu" },
  { subject: "Barang rusak saat diterima",      customer: "Ahmad F.", status: "open",      ago: "5 hari lalu" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Status pill
// ─────────────────────────────────────────────────────────────────────────────

type St = "paid"|"pending"|"processing"|"shipped"|"completed"|"cancelled"|"open"|"in_review";
const ST: Record<St, { label: string; cls: string }> = {
  paid:        { label: "Lunas",     cls: "bg-[#C9E9F6] text-[#0C4A6E]" },
  pending:     { label: "Menunggu",  cls: "bg-[#FFF0B6] text-[#3D2900]" },
  processing:  { label: "Diproses",  cls: "bg-[#A3B1FF]/40 text-[#2E1065]" },
  shipped:     { label: "Dikirim",   cls: "bg-[#DEECF8] text-[#103B5E]" },
  completed:   { label: "Selesai",   cls: "bg-[#A9E8AE]/50 text-[#1A472A]" },
  cancelled:   { label: "Batal",     cls: "bg-[#FFAFA3]/50 text-[#7A2E22]" },
  open:        { label: "Open",      cls: "bg-[#FFAFA3]/50 text-[#7A2E22]" },
  in_review:   { label: "Ditinjau",  cls: "bg-[#FFF0B6] text-[#3D2900]" },
};
function Pill({ status }: { status: St }) {
  const c = ST[status] ?? ST.pending;
  return <span className={cn("px-2 py-0.5 rounded-full text-[11px] font-bold", c.cls)}>{c.label}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
// KPI Card  — referensi gambar:
//   • Full pastel background
//   • Icon kecil (28px) circle gelap di kiri atas
//   • Expand icon transparan di kanan atas
//   • Value besar font-heading
//   • Sub-teks + badge trend di bawah
// ─────────────────────────────────────────────────────────────────────────────

interface KpiCardProps {
  title: string;
  value: string;
  sub: string;
  trendPct?: number | null;      // positif=naik, negatif=turun, null=netral
  trendLabel?: string;
  icon: React.ReactNode;
  /** Tailwind bg class — warna background card */
  bg: string;
  /** Tailwind text class — warna teks utama di atas bg ini */
  fg: string;
}

function KpiCard({ title, value, sub, trendPct, trendLabel, icon, bg, fg }: KpiCardProps) {
  const hasTrend = trendPct !== null && trendPct !== undefined;
  const isUp   = hasTrend && trendPct! >= 0;
  const isDown = hasTrend && trendPct! < 0;

  return (
    <div className={cn("relative flex flex-col justify-between p-4 rounded-3xl cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:-translate-y-0.5 select-none", bg)}>
      {/* Top row: icon + expand */}
      <div className="flex items-start justify-between mb-3">
        {/* Icon circle — gelap di atas pastel */}
        <div className={cn("flex size-8 items-center justify-center rounded-full bg-[#3D2900]/15", fg)}>
          {icon}
        </div>
        {/* Expand button */}
        <button
          type="button"
          className={cn("flex size-6 items-center justify-center rounded-lg opacity-40 hover:opacity-80 transition-opacity", fg)}
        >
          <Maximize2 className="size-3" />
        </button>
      </div>

      {/* Title */}
      <p className={cn("text-xs font-semibold opacity-70 mb-1", fg)}>{title}</p>

      {/* Value — besar */}
      <div className={cn("font-body text-2xl font-extrabold tracking-tight leading-none", fg)}>
        {value}
      </div>

      {/* Sub / trend */}
      <div className="mt-3 pt-2.5 border-t border-black/10">
        {hasTrend ? (
          <span className={cn("inline-flex items-center gap-1 text-[11px] font-bold", fg)}>
            {isUp
              ? <TrendingUp className="size-3" />
              : <TrendingDown className="size-3" />}
            {isUp ? "+" : ""}{trendPct}%
            {trendLabel && <span className="font-normal opacity-70 ml-0.5">{trendLabel}</span>}
          </span>
        ) : (
          <span className={cn("text-[11px] font-medium opacity-70", fg)}>{sub}</span>
        )}
      </div>
    </div>
  );
}

// Tooltip chart
function ChartTip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border/30 rounded-2xl px-3 py-2 shadow-lg text-xs font-body">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      <p className="text-muted-foreground">Revenue: <span className="font-bold text-primary">{fmtFull(payload[0]?.value ?? 0)}</span></p>
      <p className="text-muted-foreground">Order: <span className="font-bold text-foreground">{payload[1]?.value ?? 0}</span></p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VARIANT B  (satu-satunya varian aktif)
// ─────────────────────────────────────────────────────────────────────────────

export function VariantB({ onRefresh }: { onRefresh?: () => void }) {
  const [range, setRange] = useState<Range>("30");
  const data = CHART[range];
  const totalRev = data.reduce((s, d) => s + d.revenue, 0);
  const totalOrd = data.reduce((s, d) => s + d.orders, 0);

  const KPI: KpiCardProps[] = [
    {
      title:      "Revenue Bulan Ini",
      value:      fmtShort(24_500_000),
      sub:        "vs bulan lalu",
      trendPct:   12.5,
      trendLabel: "vs bln lalu",
      icon:       <DollarSign className="size-4" />,
      bg:         "bg-[#A9E8AE]",   // pastel green
      fg:         "text-[#1A472A]",
    },
    {
      title:    "Perlu Diproses",
      value:    "7",
      sub:      "Order sudah lunas",
      trendPct: null,
      icon:     <ShoppingBag className="size-4" />,
      bg:       "bg-[#8ED8FF]",   // pastel blue
      fg:       "text-[#0C4A6E]",
    },
    {
      title:    "Pending Bayar",
      value:    "12",
      sub:      "Menunggu pembayaran",
      trendPct: null,
      icon:     <Clock className="size-4" />,
      bg:       "bg-[#FFF37E]",   // pastel yellow
      fg:       "text-[#3D2900]",
    },
    {
      title:    "Total Customer",
      value:    fmtNum(148),
      sub:      "Pengguna terdaftar",
      trendPct:   8,
      trendLabel: "bulan ini",
      icon:     <Users className="size-4" />,
      bg:       "bg-[#FFC0DD]",   // pastel pink
      fg:       "text-[#831843]",
    },
    {
      title:    "Member Aktif",
      value:    "31",
      sub:      "Membership Plus",
      trendPct:  -3,
      trendLabel: "vs bln lalu",
      icon:     <Star className="size-4" />,
      bg:       "bg-[#A3B1FF]",   // pastel purple
      fg:       "text-[#2E1065]",
    },
    {
      title:    "Complaint Terbuka",
      value:    "3",
      sub:      "Perlu ditangani",
      trendPct: null,
      icon:     <MessageCircle className="size-4" />,
      bg:       "bg-[#FFAFA3]",   // pastel peach/red
      fg:       "text-[#7A2E22]",
    },
  ];

  // Shadow helper — semua bento cell pakai shadow lembut yang sama
  const cell = "rounded-3xl bg-card";
  const shadow = { boxShadow: "0 2px 14px rgba(61,41,0,0.08)" } as const;

  return (
    <div className="space-y-4 pb-20 font-body">

      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-body text-2xl md:text-3xl font-extrabold text-foreground tracking-tight">
              Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-primary text-primary-100">
              <Zap className="size-3 fill-current" />
              RoboEdu Admin
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">Ini ringkasan aktivitas terkini.</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-full text-sm font-semibold bg-card border border-border/30 text-foreground hover:bg-muted transition-colors"
          style={shadow}
        >
          <RefreshCw className="size-3.5" />
          Refresh
        </button>
      </div>

      {/* ════════════════════════════════════
          BENTO GRID  — 6 col desktop
          ════════════════════════════════════ */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">

        {/* ── Row 1: 6 KPI cards, 1 col each ── */}
        {KPI.map((k) => (
          <div key={k.title} className="col-span-1">
            <KpiCard {...k} />
          </div>
        ))}

        {/* ── Row 2: Grafik (4 col) + Order Terbaru (2 col) ── */}

        {/* Grafik Penjualan */}
        <div
          className={cn(cell, "col-span-2 md:col-span-3 lg:col-span-4 flex flex-col p-5")}
          style={shadow}
        >
          {/* Chart header */}
          <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
            <div>
              <h3 className="font-body text-base font-extrabold text-foreground">Grafik Penjualan</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {fmtFull(totalRev)}
                <span className="mx-1 text-border">·</span>
                {totalOrd} transaksi
              </p>
            </div>
            {/* Range toggle */}
            <div className="flex items-center gap-1 bg-muted rounded-full p-1">
              {(["7","30","90"] as Range[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold transition-all",
                    range === r ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {r === "7" ? "7h" : r === "30" ? "30h" : "3bl"}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts area */}
          <div className="flex-1 min-h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2483D0" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2483D0" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE6" vertical={false} />
                <XAxis
                  dataKey="lbl"
                  tick={{ fontSize: 10, fill: "#8F8267", fontFamily: "var(--font-outfit)" }}
                  axisLine={false} tickLine={false}
                  interval={range === "7" ? 0 : range === "30" ? 4 : 9}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#8F8267", fontFamily: "var(--font-outfit)" }}
                  axisLine={false} tickLine={false}
                  tickFormatter={(v) => fmtShort(v)}
                />
                <Tooltip content={<ChartTip />} />
                <Area
                  type="monotone" dataKey="revenue"
                  stroke="#2483D0" strokeWidth={2}
                  fill="url(#gRev)" dot={false}
                  activeDot={{ r: 4, fill: "#2483D0", strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Terbaru */}
        <div
          className={cn(cell, "col-span-2 md:col-span-3 lg:col-span-2 flex flex-col p-5")}
          style={shadow}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-body text-sm font-extrabold text-foreground">Order Terbaru</h3>
            <button type="button" className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-primary-700">
              Semua <ChevronRight className="size-3" />
            </button>
          </div>
          <div className="flex-1 space-y-1.5 overflow-hidden">
            {RECENT_ORDERS.map((o) => (
              <div key={o.no} className="flex items-center gap-2.5 px-2.5 py-2 rounded-2xl hover:bg-muted/50 transition-colors cursor-pointer group">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-foreground truncate group-hover:text-primary transition-colors">{o.customer}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{o.no}</p>
                </div>
                <div className="shrink-0 flex flex-col items-end gap-1">
                  <Pill status={o.status as St} />
                  <span className="text-[11px] font-bold text-foreground">{fmtShort(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Row 3: Produk Terlaris (3 col) + Stok Menipis (2 col) + Complaint (1 col) ── */}

        {/* Produk Terlaris */}
        <div
          className={cn(cell, "col-span-2 md:col-span-3 lg:col-span-3 flex flex-col p-5")}
          style={shadow}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-xl bg-[#FFD9A0] text-[#7C2D12]">
                <Flame className="size-4" />
              </div>
              <div>
                <h3 className="font-body text-sm font-extrabold text-foreground leading-tight">Produk Terlaris</h3>
                <p className="text-[11px] text-muted-foreground">Bulan ini</p>
              </div>
            </div>
            <button type="button" className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-primary-700">
              Laporan <ArrowUpRight className="size-3" />
            </button>
          </div>
          <div className="space-y-3">
            {TOP_PRODUCTS.map((p, i) => {
              const pct = Math.round((p.sold / TOP_PRODUCTS[0].sold) * 100);
              return (
                <div key={p.name} className="flex items-center gap-3">
                  <span className={cn(
                    "flex size-6 items-center justify-center rounded-full text-[11px] font-extrabold shrink-0",
                    i === 0 ? "bg-[#FFF37E] text-[#3D2900]"
                    : i === 1 ? "bg-[#ECEAE6] text-muted-foreground"
                    : "bg-muted/50 text-muted-foreground"
                  )}>
                    {i === 0 ? <Trophy className="size-3 fill-[#D97706] text-[#D97706]" /> : i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <p className="text-xs font-semibold text-foreground truncate">{p.name}</p>
                      <span className="text-[11px] font-bold text-muted-foreground shrink-0">{fmtNum(p.sold)}×</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stok Menipis */}
        <div
          className={cn(cell, "col-span-2 md:col-span-2 lg:col-span-2 flex flex-col p-5")}
          style={shadow}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-xl bg-[#FFAFA3] text-[#7A2E22]">
                <Package className="size-4" />
              </div>
              <div>
                <h3 className="font-body text-sm font-extrabold text-foreground leading-tight">Stok Menipis</h3>
                <p className="text-[11px] text-muted-foreground">Perlu restock</p>
              </div>
            </div>
            <button type="button" className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-primary-700">
              Inventori <ChevronRight className="size-3" />
            </button>
          </div>
          <div className="flex-1 space-y-2">
            {LOW_STOCK.map((item) => (
              <div key={item.name} className="flex items-center gap-2 px-3 py-2.5 rounded-2xl bg-[#FFAFA3]/20 hover:bg-[#FFAFA3]/35 transition-colors cursor-pointer">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{item.name}</p>
                  <p className="text-[11px] text-muted-foreground">{item.variant}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-extrabold text-[#7A2E22]">{item.stock}</span>
                  <span className="text-[11px] text-[#7A2E22]/50"> /{item.threshold}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Complaint */}
        <div
          className={cn(cell, "col-span-2 md:col-span-1 lg:col-span-1 flex flex-col p-5")}
          style={shadow}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-xl bg-[#A3B1FF]/50 text-[#2E1065]">
                <MessageCircle className="size-4" />
              </div>
              <h3 className="font-body text-sm font-extrabold text-foreground leading-tight">Complaint</h3>
            </div>
            <button type="button" className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-primary-700">
              Semua <ChevronRight className="size-3" />
            </button>
          </div>
          <div className="flex-1 space-y-2">
            {COMPLAINTS.map((c) => (
              <div key={c.subject} className="p-3 rounded-2xl bg-muted/40 hover:bg-muted/70 transition-colors cursor-pointer space-y-1.5">
                <div className="flex items-start justify-between gap-1">
                  <p className="text-xs font-semibold text-foreground leading-tight line-clamp-2 flex-1">{c.subject}</p>
                  <Pill status={c.status as St} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">{c.customer}</span>
                  <span className="text-[11px] text-muted-foreground">{c.ago}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>{/* /bento grid */}
    </div>
  );
}

// Alias supaya page.tsx tidak error
export const VariantA = VariantB;
export const VariantC = VariantB;
