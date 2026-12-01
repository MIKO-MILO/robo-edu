"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calendar, User, Eye, Pencil, Package } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
} from "@/components/admin/ui/admin-table-shell";
import { AdminStatusDotBadge } from "@/components/admin/ui/admin-status-dot-badge";
import { AdminActionMenu } from "@/components/admin/ui/admin-action-menu";
import type { AdminComplaintRow } from "./complaint-list-types";

export interface ComplaintTableProps {
  data: AdminComplaintRow[];
  isLoading?: boolean;
  /** Total number of complaints across all pages (from API meta.total_count) */
  totalCount?: number;
  /** Total number of pages (from API meta.total_pages) */
  totalPages?: number;
  /** Current page (1-based) */
  currentPage?: number;
  /** Called when user clicks a page button */
  onPageChange?: (page: number) => void;
}

function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(isoString));
}

const COMPLAINT_COLUMNS = [
  { key: "subject", header: "Subjek Klaim" },
  { key: "customer", header: "Customer" },
  { key: "product", header: "Produk yang Diklaim" },
  { key: "status", header: "Status", headerClassName: "w-28" },
  { key: "created_at", header: "Tgl. Diajukan" },
  {
    key: "actions",
    header: "Aksi",
    headerClassName: "text-center",
    className: "text-center",
  },
];

/**
 * Organism — tabel utama daftar klaim admin.
 * Dibungkus dengan AdminTableShell (auto No. column, soft shadow, Warm Minimal styling).
 * Kolom aksi: tombol Detail standalone + AdminActionMenu ("Lihat Detail", "Update Status").
 */
export function ComplaintTable({
  data,
  isLoading = false,
  totalCount,
  totalPages = 1,
  currentPage = 1,
  onPageChange,
}: ComplaintTableProps) {
  const router = useRouter();

  const showFooter =
    (totalPages > 1 && !!onPageChange) ||
    (typeof totalCount === "number" && totalCount > 0);

  const footer = showFooter ? (
    <>
      {typeof totalCount === "number" && (
        <span>Total {totalCount} klaim</span>
      )}
      {totalPages > 1 && onPageChange && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </>
  ) : undefined;

  return (
    <AdminTableShell<AdminComplaintRow>
      columns={COMPLAINT_COLUMNS}
      rows={data}
      showNo={true}
      page={currentPage}
      pageSize={20}
      loading={isLoading}
      skeletonRows={5}
      emptyMessage="Tidak ada klaim ditemukan. Coba ubah kata kunci pencarian atau filter yang diterapkan."
      footer={footer}
      renderRow={(complaint, displayNo) => (
        <AdminTableRow
          key={complaint.id}
          className="cursor-pointer group"
          onClick={() => router.push(`/admin/complaints/${complaint.id}`)}
        >
          {/* Auto No. Column */}
          <AdminTableCell className="text-center font-medium text-xs text-muted-foreground w-12">
            {displayNo}
          </AdminTableCell>

          {/* Subject */}
          <AdminTableCell className="max-w-[220px]">
            <div
              className="font-semibold text-foreground group-hover:text-primary transition-colors truncate"
              title={complaint.subject}
            >
              {complaint.subject}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5 font-mono">
              #{complaint.order_number}
            </div>
          </AdminTableCell>

          {/* Customer */}
          <AdminTableCell>
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              <User className="size-3.5 text-muted-foreground shrink-0" />
              <span className="truncate max-w-[140px]">
                {complaint.customer_name}
              </span>
            </div>
            <div className="text-xs text-muted-foreground mt-0.5 truncate max-w-[160px]">
              {complaint.customer_email}
            </div>
          </AdminTableCell>

          {/* Product */}
          <AdminTableCell className="max-w-[200px]">
            <div className="flex items-center gap-1.5">
              <Package className="size-3.5 text-muted-foreground shrink-0" />
              <span
                className="text-xs font-medium text-foreground truncate"
                title={complaint.product_name}
              >
                {complaint.product_name}
              </span>
            </div>
          </AdminTableCell>

          {/* Status */}
          <AdminTableCell>
            <AdminStatusDotBadge status={complaint.status} size="sm" />
          </AdminTableCell>

          {/* Date */}
          <AdminTableCell>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="size-3.5 shrink-0" />
              {formatDate(complaint.created_at)}
            </div>
          </AdminTableCell>

          {/* Action */}
          <AdminTableCell
            className="text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center gap-1.5">
              {/* Standalone Detail */}
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/admin/complaints/${complaint.id}`);
                }}
                className="rounded-xl px-2.5 py-1 text-xs gap-1 font-body"
                title="Lihat Detail"
              >
                <Eye className="size-3.5" />
                <span>Detail</span>
              </Button>

              {/* AdminActionMenu */}
              <AdminActionMenu
                items={[
                  {
                    label: "Lihat Detail",
                    icon: <Eye className="size-3.5" />,
                    onClick: () =>
                      router.push(`/admin/complaints/${complaint.id}`),
                  },
                  {
                    label: "Update Status",
                    icon: <Pencil className="size-3.5" />,
                    onClick: () =>
                      router.push(`/admin/complaints/${complaint.id}`),
                  },
                ]}
              />
            </div>
          </AdminTableCell>
        </AdminTableRow>
      )}
    />
  );
}
