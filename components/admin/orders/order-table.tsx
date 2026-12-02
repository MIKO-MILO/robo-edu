"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar, User, Eye, Pencil } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
} from "@/components/admin/ui/admin-table-shell";
import { AdminStatusDotBadge } from "@/components/admin/ui/admin-status-dot-badge";
import { AdminActionMenu } from "@/components/admin/ui/admin-action-menu";
import type { AdminOrderRow } from "./order-list-types";
import { deriveOrderDisplayStatus } from "./order-display-status";
import { OrderStatusDialog } from "./order-status-dialog";
import type { OrderStatus } from "@/types/enums";
import { ADMIN_ORDERS_QUERY_KEY } from "@/hooks/admin/orders/use-admin-orders";

export interface OrderTableProps {
  data: AdminOrderRow[];
  isLoading?: boolean;
  page?: number;
  pageSize?: number;
  totalCount?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoString));
}

const ORDER_COLUMNS = [
  { key: "order_number", header: "No. Order" },
  { key: "customer", header: "Customer" },
  { key: "item", header: "Item & Produk" },
  { key: "total", header: "Total Tagihan" },
  { key: "status", header: "Status Pesanan" },
  {
    key: "actions",
    header: "Aksi",
    headerClassName: "text-center",
    className: "text-center",
  },
];

/**
 * Organism — tabel utama daftar pesanan admin.
 * Dibungkus dengan AdminTableShell (auto kolom No., soft shadow, Warm Minimal styling).
 * Kolom aksi: tombol Detail standalone + AdminActionMenu ("Edit Status").
 */
export function OrderTable({
  data,
  isLoading = false,
  page = 1,
  pageSize = 10,
  totalCount,
  totalPages = 1,
  onPageChange,
}: OrderTableProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // ── Dialog state ──────────────────────────────────────────────────────
  const [dialogOrder, setDialogOrder] = React.useState<{
    id: string;
    order_number: string;
    status: OrderStatus;
  } | null>(null);

  const handleEditStatus = (
    e: React.MouseEvent,
    order: AdminOrderRow,
  ) => {
    e.stopPropagation();
    setDialogOrder({
      id: order.id,
      order_number: order.order_number,
      status: order.status,
    });
  };

  const handleDialogSuccess = (_newStatus: OrderStatus) => {
    queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
  };

  const showFooter =
    (totalPages > 1 && !!onPageChange) ||
    (typeof totalCount === "number" && totalCount > 0);

  const footer = showFooter ? (
    <>
      {typeof totalCount === "number" && (
        <span>Total {totalCount} pesanan</span>
      )}
      {totalPages > 1 && onPageChange && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </>
  ) : undefined;

  return (
    <>
      <AdminTableShell<AdminOrderRow>
        columns={ORDER_COLUMNS}
        rows={data}
        showNo={true}
        page={page}
        pageSize={pageSize}
        loading={isLoading}
        skeletonRows={5}
        emptyMessage="Tidak ada pesanan ditemukan. Coba ubah kata kunci pencarian atau filter yang diterapkan."
        footer={footer}
        renderRow={(order, displayNo) => (
          <AdminTableRow
            key={order.id}
            className="cursor-pointer group"
            onClick={() => router.push(`/admin/orders/${order.id}`)}
          >
            {/* Auto No. Column */}
            <AdminTableCell className="text-center font-medium text-xs text-muted-foreground w-12">
              {displayNo}
            </AdminTableCell>

            {/* Order Number & Date */}
            <AdminTableCell>
              <div className="font-body font-bold text-foreground group-hover:text-primary transition-colors">
                {order.order_number}
              </div>
              {order.is_dropship === true && (
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-body font-bold select-none bg-purple-100 text-purple-700">
                  <span className="size-1.5 rounded-full bg-purple-600" />
                  Dropship
                </span>
              )}
              <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <Calendar className="size-3" />
                {formatDate(order.created_at)}
              </div>
            </AdminTableCell>

            {/* Customer */}
            <AdminTableCell>
              <div className="font-semibold text-foreground flex items-center gap-1.5">
                <User className="size-3.5 text-muted-foreground shrink-0" />
                <span>{order.customer_name}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {order.customer_email}
              </div>
            </AdminTableCell>

            {/* Item */}
            <AdminTableCell className="max-w-xs">
              <div
                className="truncate font-medium text-foreground text-xs"
                title={order.first_item_name}
              >
                {order.first_item_name}
              </div>
              {order.item_count > 1 && (
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  +{order.item_count - 1} produk lainnya
                </div>
              )}
            </AdminTableCell>

            {/* Total */}
            <AdminTableCell>
              <div className="font-body font-bold text-foreground">
                {formatIDR(order.total)}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {order.payment_method}
              </div>
            </AdminTableCell>

            {/* Status */}
            <AdminTableCell>
              {(() => {
                const display = deriveOrderDisplayStatus(
                  order.status,
                  order.payment_status
                );
                return (
                  <AdminStatusDotBadge
                    status={order.status}
                    customLabel={display.label}
                    size="sm"
                  />
                );
              })()}
            </AdminTableCell>

            {/* Action */}
            <AdminTableCell
              className="text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-center gap-1.5">
                {/* Detail — Standalone */}
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/admin/orders/${order.id}`);
                  }}
                  className="rounded-xl px-2.5 py-1 text-xs gap-1 font-body"
                  title="Lihat Detail"
                >
                  <Eye className="size-3.5" />
                  <span>Detail</span>
                </Button>

                {/* Dropdown Action Menu */}
                <AdminActionMenu
                  items={[
                    {
                      label: "Edit Status",
                      icon: <Pencil className="size-3.5" />,
                      onClick: () =>
                        setDialogOrder({
                          id: order.id,
                          order_number: order.order_number,
                          status: order.status,
                        }),
                    },
                  ]}
                />
              </div>
            </AdminTableCell>
          </AdminTableRow>
        )}
      />

      {/* Edit Status Dialog */}
      {dialogOrder && (
        <OrderStatusDialog
          open={!!dialogOrder}
          onOpenChange={(open) => {
            if (!open) setDialogOrder(null);
          }}
          orderId={dialogOrder.id}
          orderNumber={dialogOrder.order_number}
          currentStatus={dialogOrder.status}
          onSuccess={handleDialogSuccess}
        />
      )}
    </>
  );
}
