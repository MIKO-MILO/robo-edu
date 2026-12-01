"use client";

import React from "react";
import type { ProductListItem, PaginationMeta, ProductStatus } from "@/types";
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
  Trash2Icon,
  PackageIcon,
  Pencil,
  CheckCircle2,
  Ban,
} from "@/components/ui/icons";

export interface ProductTableProps {
  data: ProductListItem[];
  isLoading?: boolean;
  meta?: PaginationMeta;
  page?: number;
  onPageChange?: (page: number) => void;
  onEdit?: (product: ProductListItem) => void;
  onDelete?: (product: ProductListItem) => void;
  onStatusChange?: (product: ProductListItem, newStatus: ProductStatus) => void;
}

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const COLUMNS = [
  { key: "produk",   header: "Produk" },
  { key: "kategori", header: "Kategori" },
  { key: "harga",    header: "Harga Base" },
  { key: "status",   header: "Status",   headerClassName: "w-32" },
  { key: "aksi",     header: "Aksi",     headerClassName: "w-16 text-right" },
] as const;

export function ProductTable({
  data,
  isLoading,
  meta,
  page = 1,
  onPageChange,
  onEdit,
  onDelete,
  onStatusChange,
}: ProductTableProps) {
  return (
    <div className="w-full space-y-4">
      <AdminTableShell
        columns={[...COLUMNS]}
        rows={data}
        loading={isLoading}
        page={page}
        pageSize={meta?.per_page ?? 10}
        emptyMessage={
          <div className="flex flex-col items-center gap-3 py-16">
            <PackageIcon className="size-10 text-muted-foreground/40" />
            <p className="font-body text-sm text-muted-foreground">
              Belum ada produk atau tidak ada yang cocok dengan filter.
            </p>
          </div>
        }
        renderRow={(product, displayNo) => {
          // Build toggle-active menu item based on current status
          const isActive = product.status === "ACTIVE";
          const toggleItem: ActionMenuItem | null =
            onStatusChange
              ? isActive
                ? {
                    label: "Nonaktifkan",
                    icon: <Ban className="size-4" />,
                    onClick: () => onStatusChange(product, "INACTIVE"),
                  }
                : {
                    label: "Aktifkan",
                    icon: <CheckCircle2 className="size-4" />,
                    onClick: () => onStatusChange(product, "ACTIVE"),
                  }
              : null;

          const menuItems: ActionMenuItem[] = [
            ...(onEdit
              ? [{ label: "Edit Produk", icon: <Pencil className="size-4" />, onClick: () => onEdit(product) }]
              : []),
            ...(toggleItem ? [toggleItem] : []),
            ...(onDelete
              ? [{
                  label: "Hapus Produk",
                  icon: <Trash2Icon className="size-4" />,
                  onClick: () => onDelete(product),
                  variant: "destructive" as const,
                }]
              : []),
          ];

          return (
            <AdminTableRow key={product.id}>
              {/* No. */}
              <AdminTableCell className="w-12 text-center text-xs font-semibold text-muted-foreground">
                {displayNo}
              </AdminTableCell>

              {/* Produk — name + SKU only, no thumbnail */}
              <AdminTableCell>
                <div className="min-w-0">
                  <div className="font-body font-bold text-foreground text-sm line-clamp-1">
                    {product.name}
                  </div>
                  <div className="text-xs text-muted-foreground font-mono">
                    SKU: {product.sku}
                  </div>
                </div>
              </AdminTableCell>

              {/* Kategori */}
              <AdminTableCell className="text-sm font-medium text-foreground">
                {product.category?.name || "-"}
              </AdminTableCell>

              {/* Harga */}
              <AdminTableCell>
                <span className="font-body font-bold text-foreground text-sm">
                  {formatIDR(product.price.base_price)}
                </span>
                {product.price.reseller_price !== null && (
                  <div className="text-xs text-emerald-700 font-normal">
                    Reseller: {formatIDR(product.price.reseller_price)}
                  </div>
                )}
              </AdminTableCell>

              {/* Status — fixed width prevents layout shift between badge lengths */}
              <AdminTableCell className="w-32">
                <AdminStatusDotBadge status={product.status} />
              </AdminTableCell>

              {/* Aksi */}
              <AdminTableCell className="w-16 text-right">
                <AdminActionMenu items={menuItems} />
              </AdminTableCell>
            </AdminTableRow>
          );
        }}
        footer={
          meta && meta.total_pages > 1 && onPageChange ? (
            <div className="w-full flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-body">
                {meta.total_count} produk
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
    </div>
  );
}
