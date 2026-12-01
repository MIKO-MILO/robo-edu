"use client";

/**
 * PROTOTYPE — Admin Reviews Page (Warm Minimal, font Outfit only)
 *
 * Komponen yang di-cover:
 *   - 4 KPI stat cards
 *   - Toolbar: search input + 2 filter dropdown (Status, Rating) + 1 sort dropdown
 *   - Filter chips aktif (dismiss per chip)
 *   - Sortable table header
 *   - 8 kolom: Produk, Customer, Rating (bintang), Komentar, Tanggal, Status badge,
 *              Featured toggle, Aksi (3 button: hide/show, detail, hapus)
 *   - Loading skeleton rows
 *   - Empty state
 *   - Pagination
 *   - Confirm delete dialog
 *   - Toast notifikasi
 */

import React, { useState, useMemo } from "react";
import {
  Search, X, Star, Eye, EyeOff, Trash2, ExternalLink,
  ChevronUp, ChevronDown, ChevronsUpDown, MessageSquare,
  CheckCircle2, Filter, Inbox, AlertTriangle,
  Loader2, ChevronLeft, ChevronRight,
  MoreHorizontal, Pencil, Bookmark, BookmarkCheck,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

// ─────────────────────────────────────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────────────────────────────────────

type ReviewStatus = "PUBLISHED" | "HIDDEN";

interface MockReview {
  id: string;
  product_name: string;
  user_name: string;
  user_email: string;
  rating: number;
  comment: string;
  created_at: string;
  status: ReviewStatus;
  featured: boolean;
}

const MOCK_DATA: MockReview[] = [
  { id: "1", product_name: "Kit Robot Starter v2",    user_name: "Budi Santoso",    user_email: "budi@email.com",    rating: 5, comment: "Produk sangat bagus, anak saya senang sekali merakitnya! Kualitas komponen premium dan petunjuk sangat jelas.", created_at: "2024-11-25T10:00:00Z", status: "PUBLISHED", featured: true  },
  { id: "2", product_name: "Sensor Ultrasonic Pro",   user_name: "Siti Rahayu",     user_email: "siti@email.com",    rating: 4, comment: "Sensor akurat dan responsif. Pengiriman cepat, packaging aman. Rekomendasi untuk proyek Arduino.", created_at: "2024-11-24T14:30:00Z", status: "PUBLISHED", featured: false },
  { id: "3", product_name: "Controller Arduino Nano", user_name: "Ahmad Fauzi",     user_email: "ahmad@email.com",   rating: 2, comment: "Barang tiba tapi ada satu pin yang bengkok. Sudah diluruskan manual tapi agak kecewa.", created_at: "2024-11-23T09:15:00Z", status: "HIDDEN",    featured: false },
  { id: "4", product_name: "Servo Motor Set",         user_name: "Dewi Lestari",    user_email: "dewi@email.com",    rating: 5, comment: "Servo sangat smooth dan torsi kuat. Cocok banget untuk robot arm proyek sekolah.", created_at: "2024-11-22T16:45:00Z", status: "PUBLISHED", featured: true  },
  { id: "5", product_name: "LED Matrix Display",      user_name: "Rudi Hartono",    user_email: "rudi@email.com",    rating: 3, comment: "Displaynya oke tapi library-nya agak susah dipahami. Butuh waktu lama untuk setup pertama kali.", created_at: "2024-11-21T11:20:00Z", status: "PUBLISHED", featured: false },
  { id: "6", product_name: "Kit Robot Starter v2",    user_name: "Rina Wati",       user_email: "rina@email.com",    rating: 5, comment: "Sudah beli 3 kali, kualitas konsisten! Packing sangat aman dan pengiriman selalu tepat waktu.", created_at: "2024-11-20T08:00:00Z", status: "PUBLISHED", featured: false },
  { id: "7", product_name: "Sensor Ultrasonic Pro",   user_name: "Joko Widodo",     user_email: "joko@email.com",    rating: 1, comment: "Sensor mati setelah 2 hari pemakaian. Sangat kecewa dengan kualitas produk ini.", created_at: "2024-11-19T15:30:00Z", status: "HIDDEN",    featured: false },
  { id: "8", product_name: "Battery Pack 9V",         user_name: "Maya Indah",      user_email: "maya@email.com",    rating: 4, comment: "Tahan lama dan aman digunakan. Sudah test 6 jam non-stop tanpa overheat.", created_at: "2024-11-18T12:00:00Z", status: "PUBLISHED", featured: false },
  { id: "9", product_name: "Controller Arduino Nano", user_name: "Hendra Gunawan",  user_email: "hendra@email.com",  rating: 5, comment: "Original dan kompatibel dengan semua shield. Harga terjangkau untuk kualitas ini.", created_at: "2024-11-17T09:45:00Z", status: "PUBLISHED", featured: false },
  { id: "10",product_name: "LED Matrix Display",      user_name: "Fitri Handayani", user_email: "fitri@email.com",   rating: 4, comment: "Terang dan colorful. Perfect untuk proyek display skor atau info panel.", created_at: "2024-11-16T14:00:00Z", status: "PUBLISHED", featured: true  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

const SOFT_SHADOW = { boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)" } as const;

// Status badge
function StatusBadge({ status }: { status: ReviewStatus }) {
  return status === "PUBLISHED" ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#4C684E]/10 text-[#4C684E]">
      <span className="size-1.5 rounded-full bg-[#4C684E]" />
      Tampil
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-muted text-muted-foreground">
      <span className="size-1.5 rounded-full bg-muted-foreground" />
      Disembunyikan
    </span>
  );
}

// Star rating
function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={cn("size-3", s <= rating ? "fill-amber-400 text-amber-400" : "text-border fill-transparent")} />
      ))}
      <span className="text-[11px] font-bold text-muted-foreground ml-0.5">{rating}.0</span>
    </div>
  );
}

// Action button
function ABtn({ children, onClick, className, title, disabled }: {
  children: React.ReactNode; onClick?: () => void; className?: string; title?: string; disabled?: boolean;
}) {
  return (
    <button type="button" title={title} disabled={disabled} onClick={onClick}
      className={cn("inline-flex items-center justify-center rounded-xl border border-border/30 bg-card text-foreground transition-all hover:bg-muted disabled:opacity-40 disabled:pointer-events-none", className)}>
      {children}
    </button>
  );
}

// Select
function Sel({ value, onChange, placeholder, options, className }: {
  value: string; onChange: (v: string) => void; placeholder: string;
  options: { value: string; label: string }[]; className?: string;
}) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className={cn("h-9 rounded-2xl border border-border/30 bg-card px-3 text-xs font-body text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer", className)}>
      <option value="ALL">{placeholder}</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

// Toast
function Toast({ msg, type, onClose }: { msg: string; type: "success" | "error"; onClose: () => void }) {
  return (
    <div className={cn("fixed bottom-20 left-1/2 -translate-x-1/2 z-[9998] flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-semibold shadow-lg",
      type === "success" ? "bg-[#4C684E]/10 text-[#4C684E] border border-[#4C684E]/20" : "bg-danger-bg text-danger border border-danger/20"
    )} style={SOFT_SHADOW}>
      {type === "success" ? <CheckCircle2 className="size-4 shrink-0" /> : <AlertTriangle className="size-4 shrink-0" />}
      {msg}
      <button type="button" onClick={onClose} className="ml-1 opacity-60 hover:opacity-100"><X className="size-3.5" /></button>
    </div>
  );
}

// Delete confirm dialog
function DeleteDialog({ item, onCancel, onConfirm, loading }: {
  item: MockReview; onCancel: () => void; onConfirm: () => void; loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm" onClick={onCancel}>
      <div className="bg-card rounded-3xl p-6 w-full max-w-sm space-y-4" style={{ boxShadow: "0 8px 48px rgba(61,41,0,0.15)" }} onClick={e => e.stopPropagation()}>
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-danger-bg text-danger">
            <AlertTriangle className="size-6" />
          </div>
          <div>
            <h3 className="font-body font-extrabold text-base text-foreground">Hapus Ulasan?</h3>
            <p className="text-xs text-muted-foreground mt-1">Tindakan ini tidak dapat dibatalkan.</p>
          </div>
        </div>
        <div className="rounded-2xl bg-background px-4 py-2.5 text-xs text-center" style={{ boxShadow: "inset 0 1px 4px rgba(61,41,0,0.05)" }}>
          <span className="text-muted-foreground">Ulasan dari </span>
          <span className="font-bold text-foreground">{item.user_name}</span>
          <span className="text-muted-foreground"> tentang </span>
          <span className="font-bold text-foreground">{item.product_name}</span>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} disabled={loading}
            className="flex-1 h-10 rounded-full border border-border/30 bg-card text-foreground text-sm font-semibold hover:bg-muted transition-all disabled:opacity-50"
            style={SOFT_SHADOW}>
            Batal
          </button>
          <button type="button" onClick={onConfirm} disabled={loading}
            className="flex-1 h-10 rounded-full bg-danger text-white text-sm font-semibold hover:bg-danger/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            style={SOFT_SHADOW}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            {loading ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main prototype component
// ─────────────────────────────────────────────────────────────────────────────

type SortKey = "product_name" | "user_name" | "rating" | "created_at";
type SortDir = "asc" | "desc";

export function ReviewsPrototypePage() {
  // State
  const [data, setData] = useState<MockReview[]>(MOCK_DATA);
  const [search, setSearch]           = useState("");
  const [statusFilter, setStatus]     = useState("ALL");
  const [ratingFilter, setRating]     = useState("ALL");
  const [sort, setSort]               = useState<SortKey>("created_at");
  const [sortDir, setSortDir]         = useState<SortDir>("desc");
  const [page, setPage]               = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<MockReview | null>(null);
  const [deleting, setDeleting]       = useState(false);
  const [toast, setToast]             = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [togglingId, setTogglingId]   = useState<string | null>(null);
  const [isLoading]                   = useState(false);

  const PAGE_SIZE = 5;

  // Show toast
  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Sort handler
  const handleSort = (key: SortKey) => {
    if (sort === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSort(key); setSortDir("desc"); }
    setPage(1);
  };

  // Filter + sort
  const filtered = useMemo(() => {
    let r = [...data];
    if (search) r = r.filter(x => x.product_name.toLowerCase().includes(search.toLowerCase()) || x.user_name.toLowerCase().includes(search.toLowerCase()) || x.comment.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== "ALL") r = r.filter(x => x.status === statusFilter);
    if (ratingFilter !== "ALL") r = r.filter(x => x.rating === Number(ratingFilter));
    r.sort((a, b) => {
      let va: string | number = a[sort] as string | number;
      let vb: string | number = b[sort] as string | number;
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return r;
  }, [data, search, statusFilter, ratingFilter, sort, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Stats
  const stats = useMemo(() => ({
    total: data.length,
    avg: data.length ? (data.reduce((s, r) => s + r.rating, 0) / data.length).toFixed(1) : "0",
    visible: data.filter(r => r.status === "PUBLISHED").length,
    hidden: data.filter(r => r.status === "HIDDEN").length,
  }), [data]);

  // Active filter chips
  const activeFilters: { label: string; onRemove: () => void }[] = [];
  if (search) activeFilters.push({ label: `"${search}"`, onRemove: () => { setSearch(""); setPage(1); } });
  if (statusFilter !== "ALL") activeFilters.push({ label: statusFilter === "PUBLISHED" ? "Tampil" : "Disembunyikan", onRemove: () => { setStatus("ALL"); setPage(1); } });
  if (ratingFilter !== "ALL") activeFilters.push({ label: `${ratingFilter} Bintang`, onRemove: () => { setRating("ALL"); setPage(1); } });

  // Toggle status
  const handleToggle = async (review: MockReview) => {
    setTogglingId(review.id);
    await new Promise(r => setTimeout(r, 600)); // simulate latency
    const newStatus: ReviewStatus = review.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED";
    setData(prev => prev.map(r => r.id === review.id ? { ...r, status: newStatus } : r));
    showToast(newStatus === "HIDDEN" ? "Ulasan disembunyikan" : "Ulasan ditampilkan");
    setTogglingId(null);
  };

  // Toggle featured
  const handleToggleFeatured = (review: MockReview) => {
    if (review.status !== "PUBLISHED" && !review.featured) return;
    setData(prev => prev.map(r => r.id === review.id ? { ...r, featured: !r.featured } : r));
    showToast(review.featured ? "Dihapus dari landing page" : "Ditampilkan di landing page");
  };

  // Delete
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await new Promise(r => setTimeout(r, 800));
    setData(prev => prev.filter(r => r.id !== deleteTarget.id));
    showToast(`Ulasan dari ${deleteTarget.user_name} dihapus`);
    setDeleting(false);
    setDeleteTarget(null);
  };

  // Sort icon
  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sort !== col) return <ChevronsUpDown className="size-3 text-muted-foreground/40 ml-0.5" />;
    return sortDir === "asc"
      ? <ChevronUp className="size-3 text-primary ml-0.5" />
      : <ChevronDown className="size-3 text-primary ml-0.5" />;
  };

  return (
    <div className="space-y-5 pb-16 font-body">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">Admin Panel</p>
          <h1 className="font-body text-2xl font-extrabold text-foreground tracking-tight">Moderasi Ulasan</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Kelola ulasan produk dari customer — tampilkan, sembunyikan, atau hapus.</p>
        </div>
      </div>

      {/* ── 4 KPI stat cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Ulasan",    value: stats.total,   icon: <MessageSquare className="size-4" />, accent: "#8ED8FF", accentText: "#0C4A6E" },
          { label: "Rata-rata Rating",value: `${stats.avg}/5`, icon: <Star className="size-4 fill-amber-400 text-amber-400" />, accent: "#FFF37E", accentText: "#3D2900" },
          { label: "Tampil",          value: stats.visible, icon: <CheckCircle2 className="size-4" />, accent: "#A9E8AE", accentText: "#1A472A" },
          { label: "Disembunyikan",   value: stats.hidden,  icon: <EyeOff className="size-4" />,        accent: "#ECEAE6", accentText: "#8F8267" },
        ].map(c => (
          <div key={c.label} className="flex items-center gap-3 p-4 rounded-3xl bg-card" style={SOFT_SHADOW}>
            <div className="flex size-10 items-center justify-center rounded-full shrink-0"
              style={{ backgroundColor: c.accent, color: c.accentText }}>
              {c.icon}
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold">{c.label}</p>
              <p className="font-body font-extrabold text-xl text-foreground leading-tight">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div className="rounded-3xl bg-card p-4" style={SOFT_SHADOW}>
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Cari produk, customer, atau komentar..."
              className="h-9 w-full rounded-2xl border border-border/30 bg-background pl-9 pr-9 text-xs font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {search && (
              <button type="button" onClick={() => { setSearch(""); setPage(1); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Filter: Status */}
          <Sel value={statusFilter} onChange={v => { setStatus(v); setPage(1); }} placeholder="Semua Status"
            options={[{ value: "PUBLISHED", label: "Tampil" }, { value: "HIDDEN", label: "Disembunyikan" }]}
            className="min-w-[150px]" />

          {/* Filter: Rating */}
          <Sel value={ratingFilter} onChange={v => { setRating(v); setPage(1); }} placeholder="Semua Rating"
            options={[1,2,3,4,5].map(n => ({ value: String(n), label: `${"★".repeat(n)} ${n} Bintang` }))}
            className="min-w-[140px]" />

          {/* Sort */}
          <Sel value={`${sort}_${sortDir}`}
            onChange={v => {
              const i = v.lastIndexOf("_");
              setSort(v.slice(0, i) as SortKey);
              setSortDir(v.slice(i + 1) as SortDir);
              setPage(1);
            }}
            placeholder="Urutkan"
            options={[
              { value: "created_at_desc", label: "Terbaru" },
              { value: "created_at_asc",  label: "Terlama" },
              { value: "rating_desc",     label: "Rating Tertinggi" },
              { value: "rating_asc",      label: "Rating Terendah" },
            ]}
            className="min-w-[150px]" />
        </div>

        {/* Filter chips */}
        {activeFilters.length > 0 && (
          <div className="flex items-center flex-wrap gap-2 mt-3 pt-3 border-t border-border/15">
            <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-semibold">
              <Filter className="size-3" /> Filter aktif:
            </span>
            {activeFilters.map(f => (
              <span key={f.label}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-primary/8 text-primary-900 border border-primary/20">
                {f.label}
                <button type="button" onClick={f.onRemove} className="hover:text-danger">
                  <X className="size-2.5" />
                </button>
              </span>
            ))}
            <button type="button"
              onClick={() => { setSearch(""); setStatus("ALL"); setRating("ALL"); setPage(1); }}
              className="text-[11px] text-muted-foreground hover:text-danger underline underline-offset-2">
              Hapus semua
            </button>
          </div>
        )}
      </div>

      {/* ── Table ── */}
      <div className="rounded-3xl bg-card overflow-hidden" style={SOFT_SHADOW}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm font-body">
            {/* Head */}
            <thead>
              <tr className="border-b border-border/15 bg-background/60">
                {[
                  { key: null,                       label: "No.",      sortable: false },
                  { key: "product_name" as SortKey, label: "Produk",   sortable: true  },
                  { key: "user_name"    as SortKey, label: "Customer", sortable: true  },
                  { key: "rating"       as SortKey, label: "Rating",   sortable: true  },
                  { key: null,                       label: "Komentar", sortable: false },
                  { key: "created_at"   as SortKey, label: "Tanggal",  sortable: true  },
                  { key: null,                       label: "Status",   sortable: false },
                  { key: null,                       label: "Aksi",     sortable: false },
                ].map((col, i) => (
                  <th key={i}
                    className={cn("px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wide",
                      i === 0 ? "w-12 text-center" : "",
                      i === 7 ? "text-right" : ""
                    )}
                  >
                    {col.sortable && col.key ? (
                      <button type="button" onClick={() => handleSort(col.key!)}
                        className="inline-flex items-center gap-0.5 hover:text-foreground transition-colors">
                        {col.label}<SortIcon col={col.key!} />
                      </button>
                    ) : col.label}
                  </th>
                ))}
              </tr>
            </thead>

            {/* Body */}
            <tbody className="divide-y divide-border/10">
              {isLoading ? (
                Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className={cn("px-4 py-4", j === 0 ? "w-12" : "")}>
                        <div className="h-4 rounded-xl bg-muted/60 animate-pulse" style={{ width: j === 0 ? "24px" : `${60 + Math.random() * 30}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <div className="p-3 rounded-2xl bg-muted/50"><Inbox className="size-7 stroke-[1.5]" /></div>
                      <p className="font-semibold text-foreground text-sm">Tidak ada ulasan ditemukan</p>
                      <p className="text-xs">Coba ubah kata kunci pencarian atau filter yang diterapkan.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((row, rowIdx) => (
                  <tr key={row.id} className="hover:bg-muted/20 transition-colors group">
                    {/* No. */}
                    <td className="px-4 py-3.5 w-12 text-center">
                      <span className="text-xs font-semibold text-muted-foreground">
                        {(page - 1) * PAGE_SIZE + rowIdx + 1}
                      </span>
                    </td>

                    {/* Produk */}
                    <td className="px-4 py-3.5 max-w-[180px]">
                      <p className="font-semibold text-xs text-foreground truncate group-hover:text-primary transition-colors">{row.product_name}</p>
                    </td>

                    {/* Customer */}
                    <td className="px-4 py-3.5 max-w-[160px]">
                      <p className="font-semibold text-xs text-foreground truncate">{row.user_name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{row.user_email}</p>
                    </td>

                    {/* Rating */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StarRow rating={row.rating} />
                    </td>

                    {/* Komentar */}
                    <td className="px-4 py-3.5 max-w-[240px]">
                      <p className="text-xs text-foreground line-clamp-1">{row.comment}</p>
                    </td>

                    {/* Tanggal */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="text-xs text-muted-foreground">{fmtDate(row.created_at)}</p>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>

                    {/* Aksi: Detail + Dropdown titik tiga */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">

                        {/* Detail — tetap standalone */}
                        <ABtn
                          title="Lihat detail"
                          className="h-8 px-2.5 gap-1.5 text-xs font-semibold hover:text-primary hover:border-primary/20">
                          <ExternalLink className="size-3.5" />
                          <span className="hidden sm:inline">Detail</span>
                        </ABtn>

                        {/* Titik tiga — dropdown aksi */}
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <button
                                type="button"
                                className="inline-flex size-8 items-center justify-center rounded-xl border border-border/30 bg-card text-muted-foreground transition-all hover:bg-muted hover:text-foreground focus:outline-none data-open:bg-muted data-open:text-foreground"
                              >
                                {togglingId === row.id
                                  ? <Loader2 className="size-3.5 animate-spin" />
                                  : <MoreHorizontal className="size-4" />
                                }
                              </button>
                            }
                          />

                          <DropdownMenuContent align="end" className="min-w-44">
                            <div className="px-3 py-2 text-[11px] font-semibold text-muted-foreground">
                              Aksi
                            </div>
                            <DropdownMenuSeparator />

                            {/* Edit */}
                            <DropdownMenuItem className="gap-2.5 cursor-pointer text-xs">
                              <Pencil className="size-3.5 text-muted-foreground" />
                              Edit Ulasan
                            </DropdownMenuItem>

                            {/* Hide / Show */}
                            <DropdownMenuItem
                              className="gap-2.5 cursor-pointer text-xs"
                              onSelect={() => void handleToggle(row)}
                            >
                              {row.status === "PUBLISHED" ? (
                                <>
                                  <EyeOff className="size-3.5 text-muted-foreground" />
                                  Sembunyikan
                                </>
                              ) : (
                                <>
                                  <Eye className="size-3.5 text-[#4C684E]" />
                                  <span className="text-[#4C684E]">Tampilkan</span>
                                </>
                              )}
                            </DropdownMenuItem>

                            {/* Featured */}
                            <DropdownMenuItem
                              className="gap-2.5 cursor-pointer text-xs"
                              disabled={row.status !== "PUBLISHED" && !row.featured}
                              onSelect={() => handleToggleFeatured(row)}
                            >
                              {row.featured ? (
                                <>
                                  <BookmarkCheck className="size-3.5 text-primary" />
                                  <span className="text-primary">Hapus dari Landing</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="size-3.5 text-muted-foreground" />
                                  Tampilkan di Landing
                                </>
                              )}
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            {/* Hapus */}
                            <DropdownMenuItem
                              variant="destructive"
                              className="gap-2.5 cursor-pointer text-xs"
                              onSelect={() => setDeleteTarget(row)}
                            >
                              <Trash2 className="size-3.5" />
                              Hapus Ulasan
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer: count + pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3 border-t border-border/10 bg-background/40">
          <p className="text-xs text-muted-foreground">
            Menampilkan <strong className="text-foreground">{Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)}</strong> dari <strong className="text-foreground">{filtered.length}</strong> ulasan
          </p>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="size-8 flex items-center justify-center rounded-xl border border-border/30 bg-card text-foreground hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-all"
                style={SOFT_SHADOW}>
                <ChevronLeft className="size-4" />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} type="button" onClick={() => setPage(i + 1)}
                  className={cn("size-8 flex items-center justify-center rounded-xl text-xs font-bold transition-all",
                    page === i + 1
                      ? "bg-primary text-primary-100 border border-primary"
                      : "border border-border/30 bg-card text-foreground hover:bg-muted"
                  )}
                  style={SOFT_SHADOW}>
                  {i + 1}
                </button>
              ))}

              <button type="button" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                className="size-8 flex items-center justify-center rounded-xl border border-border/30 bg-card text-foreground hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-all"
                style={SOFT_SHADOW}>
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Delete dialog */}
      {deleteTarget && (
        <DeleteDialog
          item={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          loading={deleting}
        />
      )}

      {/* Toast */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
