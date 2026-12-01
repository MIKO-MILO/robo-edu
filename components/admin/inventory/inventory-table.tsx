"use client";

import React from "react";
import type { InventoryVariantRow, PaginationMeta, UUID } from "@/types";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
  AdminStatusDotBadge,
  AdminActionMenu,
  type ActionMenuItem,
} from "@/components/admin/ui";
import { Pagination } from "@/components/ui/pagination";
import { PackageIcon, SlidersHorizontalIcon, Pencil, ChevronRight } from "@/components/ui/icons";
import { LOW_STOCK_THRESHOLD } from "@/lib/api/endpoints/inventory";

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Map stock level to AdminStatusDotBadge status key */
function stockStatusKey(stock: number): { statusKey: string; label: string } {
  if (stock === 0) return { statusKey: "OUT_OF_STOCK", label: String(stock) };
  if (stock <= LOW_STOCK_THRESHOLD) return { statusKey: "PENDING", label: String(stock) };
  return { statusKey: "ACTIVE", label: String(stock) };
}

export interface InventoryTableProps {
  data: InventoryVariantRow[];
  isLoading?: boolean;
  meta?: PaginationMeta;
  page?: number;
  onPageChange?: (page: number) => void;
  onAdjust?: (row: InventoryVariantRow) => void;
  onEditVariant?: (row: InventoryVariantRow) => void;
  isAdjustingId?: UUID | null;
}

const COLUMNS = [
  { key: "produk",  header: "Produk" },
  { key: "varian", header: "Varian" },
  { key: "status", header: "Status", headerClassName: "w-28" },
  { key: "stok",    header: "Stok / Kuota" },
  { key: "harga",   header: "Harga" },
  { key: "aksi", header: "Aksi", headerClassName: "w-14 text-right" },
] as const;

export function InventoryTable({
  data,
  isLoading,
  meta,
  page = 1,
  onPageChange,
  onAdjust,
  onEditVariant,
  isAdjustingId,
}: InventoryTableProps) {
  return (
    <AdminTableShell
      columns={[...COLUMNS]}
      rows={data}
      loading={isLoading}
      skeletonRows={6}
      page={page}
      pageSize={meta?.per_page ?? 15}
      emptyMessage={
        <div className="flex flex-col items-center gap-3 py-16">
          <PackageIcon className="size-10 text-muted-foreground/40" />
          <p className="font-body text-sm text-muted-foreground">
            Tidak ada varian produk yang ditemukan. Coba ubah filter pencarian.
          </p>
        </div>
      }
      renderRow={(row, displayNo) => {
        const menuItems: ActionMenuItem[] = [
          ...(onAdjust
            ? [{
                label: "Atur Stok",
                icon: <SlidersHorizontalIcon className="size-4" />,
                onClick: () => onAdjust(row),
                disabled: isAdjustingId === row.variant_id,
              }]
            : []),
          ...(onEditVariant
            ? [{
                label: "Edit Varian",
                icon: <Pencil className="size-4" />,
                onClick: () => onEditVariant(row),
              }]
            : []),
        ];

        return (
          <AdminTableRow key={row.variant_id}>
            {/* No. */}
            <AdminTableCell className="w-12 text-center text-xs font-semibold text-muted-foreground">
              {displayNo}
            </AdminTableCell>

            {/* Produk */}
            <AdminTableCell>
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent-yellow/30">
                  <PackageIcon className="size-4 text-foreground" />
                </div>
                <div>
                  <p className="font-body font-bold text-foreground text-sm leading-tight">
                    {row.product_name}
                  </p>
                  <p className="font-body text-xs text-muted-foreground">
                    SKU: <code className="font-mono">{row.product_sku}</code>
                    {" · "}
                    {row.category_name}
                  </p>
                </div>
              </div>
            </AdminTableCell>

            {/* Varian */}
            <AdminTableCell>
              <p className="font-body font-semibold text-foreground text-sm">
                {row.variant_name}
              </p>
              <span className="rounded-lg bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                {row.variant_sku}
              </span>
            </AdminTableCell>

            {/* Status */}
            <AdminTableCell>
              <AdminStatusDotBadge status={row.status} />
            </AdminTableCell>

            {/* Stok */}
            <AdminTableCell>
              <AdminStatusDotBadge
                status={stockStatusKey(row.stock).statusKey}
                customLabel={stockStatusKey(row.stock).label}
              />
              {row.stock <= LOW_STOCK_THRESHOLD && (
                <p className="mt-0.5 font-body text-[11px] text-warning">
                  {row.stock === 0 ? "Habis" : "Stok menipis"}
                </p>
              )}
            </AdminTableCell>

            {/* Harga */}
            <AdminTableCell>
              <span className="font-body font-semibold text-foreground text-sm">
                {formatIDR(row.price)}
              </span>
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
              {meta.total_count} varian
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
