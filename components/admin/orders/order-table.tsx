"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar, User, Eye, Pencil, XCircle } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/admin/status-badge";
import type { AdminOrderRow } from "./order-list-types";
import { deriveOrderDisplayStatus } from "./order-display-status";
import { OrderStatusDialog } from "./order-status-dialog";
import type { OrderStatus } from "@/types/enums";
import { ADMIN_ORDERS_QUERY_KEY } from "@/hooks/admin/orders/use-admin-orders";

export interface OrderTableProps {
  data: AdminOrderRow[];
  isLoading?: boolean;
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

const SKELETON_ROWS = 5;

/**
 * Organism — tabel utama daftar pesanan admin.
 * - Klik baris atau tombol Detail (icon) → navigasi ke halaman detail.
 * - Tombol "Edit Status" → buka OrderStatusDialog inline, invalidate query setelah sukses.
 * - Loading state: skeleton rows.
 * - Empty state: icon + pesan.
 */
export function OrderTable({ data, isLoading = false }: OrderTableProps) {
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
    // Invalidate semua query pesanan agar tabel refresh otomatis.
    queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
  };

  return (
    <>
      <div className="bg-card rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse font-body text-sm">
          <thead>
            <tr className="border-b border-border/20 bg-accent-soft-blue/40 text-xs font-body font-bold uppercase tracking-wider text-muted-foreground">
              <th className="py-3.5 px-4">No. Order</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Item &amp; Produk</th>
              <th className="py-3.5 px-4">Total Tagihan</th>
              <th className="py-3.5 px-4">Status Pesanan</th>
              <th className="py-3.5 px-4 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {/* Loading skeleton */}
            {isLoading &&
              Array.from({ length: SKELETON_ROWS }).map((_, i) => (
                <tr key={`sk-${i}`}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="py-3.5 px-4">
                      <Skeleton className="h-4 w-full max-w-[120px] rounded-lg" />
                    </td>
                  ))}
                </tr>
              ))}

            {/* Empty state */}
            {!isLoading && data.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center text-muted-foreground"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <XCircle className="size-8 text-muted-foreground" />
                    <p className="font-body font-semibold text-sm">
                      Tidak ada pesanan ditemukan
                    </p>
                    <p className="text-xs">
                      Coba ubah kata kunci pencarian atau filter status.
                    </p>
                  </div>
                </td>
              </tr>
            )}

            {/* Data rows */}
            {!isLoading &&
              data.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-muted/30 transition-colors group cursor-pointer"
                  onClick={() => router.push(`/admin/orders/${order.id}`)}
                >
                  {/* Order Number & Date */}
                  <td className="py-3.5 px-4">
                    <div className="font-body font-bold text-foreground group-hover:text-primary transition-colors">
                      {order.order_number}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Calendar className="size-3" />
                      {formatDate(order.created_at)}
                    </div>
                  </td>

                  {/* Customer */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-foreground flex items-center gap-1.5">
                      <User className="size-3.5 text-muted-foreground shrink-0" />
                      <span>{order.customer_name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {order.customer_email}
                    </div>
                  </td>

                  {/* Item */}
                  <td className="py-3.5 px-4 max-w-xs">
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
                  </td>

                  {/* Total */}
                  <td className="py-3.5 px-4">
                    <div className="font-body font-bold text-foreground">
                      {formatIDR(order.total)}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {order.payment_method}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    {(() => {
                      const display = deriveOrderDisplayStatus(order.status, order.payment_status);
                      return (
                        <StatusBadge
                          status={order.status}
                          customLabel={display.label}
                          statusTheme={display.theme}
                          size="sm"
                          neo={false}
                        />
                      );
                    })()}
                  </td>

                  {/* Action */}
                  <td
                    className="py-3.5 px-4 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      {/* Detail — icon only */}
                      <Button
                        neo={false}
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/admin/orders/${order.id}`);
                        }}
                        className="rounded-xl px-2"
                        title="Lihat Detail"
                      >
                        <Eye className="size-3.5" />
                      </Button>

                      {/* Edit Status */}
                      <Button
                        neo={false}
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={(e) => handleEditStatus(e, order)}
                        className="gap-1 rounded-xl"
                      >
                        <Pencil className="size-3.5" />
                        <span>Edit Status</span>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Edit Status Dialog — dikontrol dari baris tabel */}
    {dialogOrder && (
      <OrderStatusDialog
        open={!!dialogOrder}
        onOpenChange={(open) => { if (!open) setDialogOrder(null); }}
        orderId={dialogOrder.id}
        orderNumber={dialogOrder.order_number}
        currentStatus={dialogOrder.status}
        onSuccess={handleDialogSuccess}
      />
    )}
    </>
  );
}
