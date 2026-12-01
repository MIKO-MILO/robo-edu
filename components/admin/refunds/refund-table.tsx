"use client";

import React from "react";
import Link from "next/link";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
  AdminStatusDotBadge,
  AdminActionMenu,
  type ActionMenuItem,
} from "@/components/admin/ui";
import { Pagination } from "@/components/ui/pagination";
import {
  User,
  Calendar,
  ExternalLink,
  Upload,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface RefundRow {
  id: string;
  order_id: string | null;
  order_number: string | null;
  customer: { id: string; name: string | null; email: string | null } | null;
  amount: number;
  method: "MIDTRANS_API" | "MANUAL";
  status: "PENDING" | "SUCCESS" | "FAILED";
  proof_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface RefundMeta {
  current_page: number;
  per_page: number;
  total_pages: number;
  total_count: number;
  has_next_page: boolean;
  has_prev_page: boolean;
}

export interface RefundTableProps {
  rows: RefundRow[];
  meta: RefundMeta;
  isLoading: boolean;
  page: number;
  onPageChange: (page: number) => void;
  onUploadProof?: (refundId: string) => void;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// Method pill — simpler than a full dot-badge since it's not a domain status enum
function MethodPill({ method }: { method: "MIDTRANS_API" | "MANUAL" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-body font-semibold",
        method === "MIDTRANS_API"
          ? "bg-accent-soft-blue/60 text-foreground"
          : "bg-accent-orange/40 text-foreground",
      )}
    >
      {method === "MIDTRANS_API" ? "Otomatis" : "Manual"}
    </span>
  );
}

// Map refund status to AdminStatusDotBadge keys
const REFUND_STATUS_MAP: Record<string, string> = {
  PENDING: "PENDING",   // yellow
  SUCCESS: "COMPLETED", // green
  FAILED:  "FAILED",    // red
};

const REFUND_STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  SUCCESS: "Sukses",
  FAILED:  "Gagal",
};

// ── Columns ────────────────────────────────────────────────────────────────────

const COLUMNS = [
  { key: "order",    header: "No. Order" },
  { key: "customer", header: "Customer" },
  { key: "nominal",  header: "Nominal" },
  { key: "metode",   header: "Metode",  headerClassName: "w-28" },
  { key: "status",   header: "Status",  headerClassName: "w-28" },
  { key: "tanggal",  header: "Tanggal", headerClassName: "w-32" },
  { key: "aksi",     header: "Aksi",    headerClassName: "w-14 text-right" },
] as const;

// ── Component ──────────────────────────────────────────────────────────────────

export function RefundTable({
  rows,
  meta,
  isLoading,
  page,
  onPageChange,
  onUploadProof,
}: RefundTableProps) {
  return (
    <AdminTableShell
      columns={[...COLUMNS]}
      rows={rows}
      loading={isLoading}
      skeletonRows={6}
      page={page}
      pageSize={meta.per_page}
      emptyMessage="Tidak ada refund ditemukan. Coba ubah kata kunci pencarian atau filter yang diterapkan."
        
      renderRow={(row, displayNo) => {
        const menuItems: ActionMenuItem[] = [
          ...(row.order_id
            ? [{
                label: "Lihat Order",
                icon: <ExternalLink className="size-4" />,
                onClick: () => {
                  window.location.href = `/admin/orders/${row.order_id}`;
                },
              }]
            : []),
          ...(row.method === "MANUAL" && !row.proof_url && onUploadProof
            ? [{
                label: "Upload Bukti Transfer",
                icon: <Upload className="size-4" />,
                onClick: () => onUploadProof(row.id),
              }]
            : []),
        ];

        return (
          <AdminTableRow key={row.id}>
            {/* No. */}
            <AdminTableCell className="w-12 text-center text-xs font-semibold text-muted-foreground">
              {displayNo}
            </AdminTableCell>

            {/* No. Order */}
            <AdminTableCell>
              {row.order_id && row.order_number ? (
                <Link href={`/admin/orders/${row.order_id}`}>
                  <span className="font-mono text-xs font-semibold text-primary hover:underline">
                    #{row.order_number}
                  </span>
                </Link>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </AdminTableCell>

            {/* Customer */}
            <AdminTableCell>
              {row.customer ? (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <User className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate max-w-[140px]">{row.customer.name ?? "—"}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-[160px]">
                    {row.customer.email ?? "—"}
                  </div>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </AdminTableCell>

            {/* Nominal */}
            <AdminTableCell>
              <span className="font-body font-semibold text-sm text-foreground">
                {formatRupiah(row.amount)}
              </span>
            </AdminTableCell>

            {/* Metode */}
            <AdminTableCell className="w-28">
              <MethodPill method={row.method} />
            </AdminTableCell>

            {/* Status */}
            <AdminTableCell className="w-28">
              <AdminStatusDotBadge
                status={REFUND_STATUS_MAP[row.status] ?? row.status}
                customLabel={REFUND_STATUS_LABEL[row.status] ?? row.status}
              />
            </AdminTableCell>

            {/* Tanggal */}
            <AdminTableCell className="w-32">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="size-3.5 shrink-0" />
                {formatDate(row.created_at)}
              </div>
            </AdminTableCell>

            {/* Aksi */}
            <AdminTableCell className="w-14 text-right">
              {menuItems.length > 0 ? (
                <AdminActionMenu items={menuItems} />
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </AdminTableCell>
          </AdminTableRow>
        );
      }}
      footer={
        meta.total_pages > 1 ? (
          <div className="w-full flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-body">
              {rows.length} dari {meta.total_count} refund
            </span>
            <Pagination
              currentPage={meta.current_page}
              totalPages={meta.total_pages}
              onPageChange={onPageChange}
            />
          </div>
        ) : null
      }
    />
  );
}
