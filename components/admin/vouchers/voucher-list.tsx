"use client";

import React, { useState, useMemo } from "react";
import type { Voucher, PaginationMeta, UUID } from "@/types";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
  AdminStatusDotBadge,
  AdminActionMenu,
  type ActionMenuItem,
} from "@/components/admin/ui";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";
import {
  Trash2Icon,
  TicketIcon,
  Pencil,
  Bookmark,
  BookmarkCheck,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import {
  useLandingFeaturedVouchers,
  useAddFeaturedVoucher,
  useRemoveFeaturedVoucher,
} from "@/hooks/admin/landing-config/use-landing-featured";

const MAX_FEATURED_VOUCHERS = 6;

export interface VoucherTableProps {
  data: Voucher[];
  isLoading?: boolean;
  meta?: PaginationMeta;
  page?: number;
  onPageChange?: (page: number) => void;
  onEdit?: (voucher: Voucher) => void;
  onDelete?: (id: UUID) => Promise<void> | void;
}

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const COLUMNS = [
  { key: "voucher", header: "Voucher" },
  { key: "diskon", header: "Diskon" },
  { key: "limit", header: "Limit Penggunaan" },
  { key: "berlaku", header: "Masa Berlaku" },
  { key: "status", header: "Status", headerClassName: "w-28" },
  { key: "aksi", header: "Aksi", headerClassName: "w-14 text-right" },
] as const;

export function VoucherList({
  data,
  isLoading,
  meta,
  page = 1,
  onPageChange,
  onEdit,
  onDelete,
}: VoucherTableProps) {
  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<Voucher | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Featured vouchers ─────────────────────────────────────────────────
  const { data: featuredEntries } = useLandingFeaturedVouchers();
  const addFeatured    = useAddFeaturedVoucher();
  const removeFeatured = useRemoveFeaturedVoucher();

  const featuredCount       = featuredEntries?.length ?? 0;
  const isAtLimit           = featuredCount >= MAX_FEATURED_VOUCHERS;
  const featuredByVoucherId = useMemo(() => {
    const map = new Map<string, string>();
    featuredEntries?.forEach((e) => map.set(e.voucher_id, e.id));
    return map;
  }, [featuredEntries]);

  const handleToggleFeatured = (voucher: Voucher) => {
    const entryId = featuredByVoucherId.get(voucher.id);
    if (entryId) {
      removeFeatured.mutate(entryId);
    } else {
      addFeatured.mutate(voucher.id);
    }
  };

  // Delete
  const handleDeleteConfirm = async () => {
    if (!deleteTarget || !onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(deleteTarget.id);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      <AdminTableShell
        columns={[...COLUMNS]}
        rows={data}
        loading={isLoading}
        emptyMessage={
          <div className="flex flex-col items-center gap-3 py-16">
            <TicketIcon className="size-10 text-muted-foreground/40" />
            <p className="font-body text-sm text-muted-foreground">
              Belum ada voucher atau tidak ada yang cocok dengan filter.
            </p>
          </div>
        }
        page={page}
        pageSize={meta?.per_page ?? 10}
        renderRow={(voucher, displayNo) => {
          const isFeatured = featuredByVoucherId.has(voucher.id);
          const isPending =
            (addFeatured.isPending && addFeatured.variables === voucher.id) ||
            (removeFeatured.isPending &&
              removeFeatured.variables === featuredByVoucherId.get(voucher.id));

          // Featured item disabled when voucher is inactive or at limit (and not already featured)
          const featuredDisabled =
            !voucher.is_active || (isAtLimit && !isFeatured) || isPending;

          const menuItems: ActionMenuItem[] = [
            ...(onEdit
              ? [
                  {
                    label: "Edit Voucher",
                    icon: <Pencil className="size-4" />,
                    onClick: () => onEdit(voucher),
                  },
                ]
              : []),
            {
              label: isFeatured ? "Hapus dari Landing" : "Tampilkan di Landing",
              icon: isFeatured ? (
                <BookmarkCheck className="size-4 text-primary" />
              ) : (
                <Bookmark className="size-4" />
              ),
              onClick: () => handleToggleFeatured(voucher),
              disabled: featuredDisabled,
            },
            ...(onDelete
              ? [
                  {
                    label: "Hapus Voucher",
                    icon: <Trash2Icon className="size-4" />,
                    onClick: () => setDeleteTarget(voucher),
                    variant: "destructive" as const,
                  },
                ]
              : []),
          ];

          return (
            <AdminTableRow key={voucher.id}>
              {/* No. */}
              <AdminTableCell className="w-12 text-center text-xs font-semibold text-muted-foreground">
                {displayNo}
              </AdminTableCell>

              {/* Voucher */}
              <AdminTableCell>
                <div className="font-body font-bold text-foreground text-sm line-clamp-1">
                  {voucher.code}
                </div>
                <div className="text-xs text-muted-foreground">{voucher.name}</div>
              </AdminTableCell>

              {/* Diskon */}
              <AdminTableCell>
                <span className="font-bold text-foreground text-sm">
                  {voucher.discount_type === "PERCENTAGE"
                    ? `${voucher.discount_value}%`
                    : formatIDR(voucher.discount_value)}
                </span>
                {voucher.discount_type === "PERCENTAGE" && voucher.maximum_discount && (
                  <div className="text-xs text-muted-foreground font-normal">
                    Maks: {formatIDR(voucher.maximum_discount)}
                  </div>
                )}
              </AdminTableCell>

              {/* Limit Penggunaan */}
              <AdminTableCell>
                <span
                  className={cn(
                    "text-sm font-medium",
                    voucher.usage_limit && voucher.used_count >= voucher.usage_limit
                      ? "text-danger"
                      : "text-foreground",
                  )}
                >
                  {voucher.used_count} / {voucher.usage_limit ?? "∞"}
                </span>
              </AdminTableCell>

              {/* Masa Berlaku */}
              <AdminTableCell className="text-sm text-foreground">
                {voucher.end_at
                  ? new Date(voucher.end_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "-"}
              </AdminTableCell>

              {/* Status */}
              <AdminTableCell>
                <AdminStatusDotBadge
                  status={voucher.is_active ? "ACTIVE" : "INACTIVE"}
                />
              </AdminTableCell>

              {/* Aksi */}
              <AdminTableCell className="text-right">
                <AdminActionMenu items={menuItems} />
              </AdminTableCell>
            </AdminTableRow>
          );
        }}
        footer={
          meta && meta.total_pages > 1 && onPageChange ? (
            <div className="w-full flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-body">
                {meta.total_count} voucher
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

      {/* Confirm Delete */}
      <ConfirmDeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Voucher?"
        description="Voucher yang dihapus tidak dapat dipulihkan."
        itemName={deleteTarget ? `${deleteTarget.code} — ${deleteTarget.name}` : undefined}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
      />
    </div>
  );
}
