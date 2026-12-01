"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Phone,
  Eye,
  ShoppingBag,
  User,
  UserCheck,
  UserX,
  Inbox,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
} from "@/components/admin/ui/admin-table-shell";
import { AdminStatusDotBadge } from "@/components/admin/ui/admin-status-dot-badge";
import { AdminActionMenu } from "@/components/admin/ui/admin-action-menu";
import type { AdminCustomerRow } from "./customer-list-types";

export interface CustomerTableProps {
  data: AdminCustomerRow[];
  isLoading?: boolean;
  page?: number;
  pageSize?: number;
  totalCount?: number;
  filteredCount?: number;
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

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const CUSTOMER_COLUMNS = [
  { key: "customer", header: "Pelanggan" },
  { key: "contact", header: "Kontak" },
  { key: "membership", header: "Tipe Akun" },
  { key: "status", header: "Status", headerClassName: "w-28" },
  { key: "total_spent", header: "Total Belanja (LTV)" },
  { key: "last_order", header: "Pesanan Terakhir" },
  { key: "created_at", header: "Terdaftar" },
  {
    key: "actions",
    header: "Aksi",
    headerClassName: "text-center",
    className: "text-center",
  },
];

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

/**
 * Organism — tabel data pelanggan di halaman /admin/customers.
 * Desktop: AdminTableShell 9 kolom (No. auto), soft shadow, AdminStatusDotBadge, AdminActionMenu.
 * Mobile: Card list rounded-3xl soft shadow.
 */
export function CustomerTable({
  data,
  isLoading = false,
  page = 1,
  pageSize = 10,
  totalCount,
  filteredCount,
  totalPages = 1,
  onPageChange,
}: CustomerTableProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleToggleStatus = async (customer: AdminCustomerRow) => {
    try {
      const res = await fetch(`/api/admin/users/${customer.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !customer.is_active }),
      });
      if (res.ok) {
        queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
      }
    } catch (err) {
      console.error("Failed to toggle customer status:", err);
    }
  };

  const showFooter =
    (totalPages > 1 && !!onPageChange) ||
    (typeof totalCount === "number" && totalCount > 0);

  const footer = showFooter ? (
    <>
      <span>
        Menampilkan{" "}
        <strong className="text-foreground font-semibold">
          {filteredCount ?? data.length}
        </strong>{" "}
        dari {totalCount ?? data.length} pelanggan
      </span>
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
      {/* Desktop: Table (>= lg) */}
      <div className="hidden lg:block">
        <AdminTableShell<AdminCustomerRow>
          columns={CUSTOMER_COLUMNS}
          rows={data}
          showNo={true}
          page={page}
          pageSize={pageSize}
          loading={isLoading}
          skeletonRows={5}
          emptyMessage="Tidak ada pelanggan ditemukan. Coba ubah kata kunci pencarian atau filter yang diterapkan."
          footer={footer}
          renderRow={(customer, displayNo) => (
            <AdminTableRow
              key={customer.id}
              className="cursor-pointer group"
              onClick={() => router.push(`/admin/customers/${customer.id}`)}
            >
              {/* Auto No. Column */}
              <AdminTableCell className="text-center font-medium text-xs text-muted-foreground w-12">
                {displayNo}
              </AdminTableCell>

              {/* Pelanggan (Avatar + Nama + Email) */}
              <AdminTableCell>
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-full bg-primary/10 border border-primary/20 text-primary font-body font-semibold text-xs flex items-center justify-center shrink-0">
                    {getInitials(customer.name)}
                  </div>
                  <div>
                    <div className="font-body font-bold text-foreground group-hover:text-primary transition-colors text-sm">
                      {customer.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {customer.email}
                    </div>
                  </div>
                </div>
              </AdminTableCell>

              {/* Kontak */}
              <AdminTableCell>
                <div className="text-xs text-foreground flex items-center gap-1">
                  <Phone className="size-3 text-muted-foreground" />
                  <span>{customer.phone || "-"}</span>
                </div>
              </AdminTableCell>

              {/* Tipe Akun / Membership Status */}
              <AdminTableCell>
                <AdminStatusDotBadge
                  status={customer.membership_status}
                  size="sm"
                  customLabel={
                    customer.membership_status === "MEMBER"
                      ? "Member Plus"
                      : "Standar"
                  }
                />
              </AdminTableCell>

              {/* Status Akun */}
              <AdminTableCell>
                <AdminStatusDotBadge
                  status={customer.is_active ? "ACTIVE" : "INACTIVE"}
                  size="sm"
                  customLabel={customer.is_active ? "Aktif" : "Nonaktif"}
                />
              </AdminTableCell>

              {/* Total Belanja (LTV) & Total Orders */}
              <AdminTableCell>
                <div className="font-body font-bold text-foreground">
                  {formatIDR(customer.total_spent)}
                </div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                  <ShoppingBag className="size-3" />
                  {customer.total_orders} Pesanan
                </div>
              </AdminTableCell>

              {/* Pesanan Terakhir */}
              <AdminTableCell>
                {customer.last_order_at ? (
                  <div>
                    <div className="text-xs text-foreground font-medium flex items-center gap-1">
                      <Calendar className="size-3 text-muted-foreground" />
                      {formatDate(customer.last_order_at)}
                    </div>
                    {customer.last_order_status && (
                      <div className="mt-1">
                        <AdminStatusDotBadge
                          status={customer.last_order_status}
                          size="sm"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground italic">
                    Belum pernah belanja
                  </span>
                )}
              </AdminTableCell>

              {/* Terdaftar */}
              <AdminTableCell className="text-xs text-muted-foreground">
                {formatDate(customer.created_at)}
              </AdminTableCell>

              {/* Aksi */}
              <AdminTableCell
                className="text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/admin/customers/${customer.id}`);
                    }}
                    className="rounded-xl px-2.5 py-1 text-xs gap-1 font-body"
                    title="Lihat Detail"
                  >
                    <Eye className="size-3.5" />
                    <span>Detail</span>
                  </Button>

                  <AdminActionMenu
                    items={[
                      {
                        label: "Lihat Profil",
                        icon: <User className="size-3.5" />,
                        onClick: () =>
                          router.push(`/admin/customers/${customer.id}`),
                      },
                      {
                        label: customer.is_active
                          ? "Nonaktifkan Akun"
                          : "Aktifkan Akun",
                        icon: customer.is_active ? (
                          <UserX className="size-3.5" />
                        ) : (
                          <UserCheck className="size-3.5" />
                        ),
                        variant: customer.is_active ? "destructive" : "default",
                        onClick: () => handleToggleStatus(customer),
                      },
                    ]}
                  />
                </div>
              </AdminTableCell>
            </AdminTableRow>
          )}
        />
      </div>

      {/* Mobile: Card-based Layout (< lg) */}
      <div className="lg:hidden space-y-3">
        {/* Mobile skeleton */}
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={`sk-m-${i}`}
              className="bg-card p-4 rounded-3xl space-y-3 animate-pulse"
              style={SOFT_SHADOW}
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-3/4 rounded-lg" />
                  <Skeleton className="h-3 w-1/2 rounded-lg" />
                </div>
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}

        {/* Mobile empty state */}
        {!isLoading && data.length === 0 && (
          <div
            className="bg-card p-12 text-center rounded-3xl"
            style={SOFT_SHADOW}
          >
            <div className="flex flex-col items-center justify-center gap-3">
              <Inbox className="size-10 text-muted-foreground/40" />
              <p className="font-body font-semibold text-sm text-foreground">
                Tidak ada pelanggan ditemukan
              </p>
              <p className="text-xs text-muted-foreground font-body">
                Coba ubah kata kunci pencarian atau filter yang diterapkan.
              </p>
            </div>
          </div>
        )}

        {/* Mobile cards */}
        {!isLoading &&
          data.map((customer) => (
            <div
              key={customer.id}
              role="button"
              tabIndex={0}
              onClick={() => router.push(`/admin/customers/${customer.id}`)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  router.push(`/admin/customers/${customer.id}`);
                }
              }}
              className="w-full text-left bg-card p-4 rounded-3xl transition-all active:scale-[0.99] cursor-pointer"
              style={SOFT_SHADOW}
            >
              {/* Header: Avatar + Nama + Status Badges */}
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-full bg-primary/10 border border-primary/20 text-primary font-body font-semibold text-sm flex items-center justify-center shrink-0">
                  {getInitials(customer.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-body font-bold text-foreground text-sm truncate">
                    {customer.name}
                  </div>
                  <div className="text-xs text-muted-foreground truncate mt-0.5">
                    {customer.email}
                  </div>
                  {customer.phone && (
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Phone className="size-3" />
                      <span className="truncate">{customer.phone}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 items-end shrink-0">
                  <AdminStatusDotBadge
                    status={customer.membership_status}
                    size="sm"
                    customLabel={
                      customer.membership_status === "MEMBER"
                        ? "Member Plus"
                        : "Standar"
                    }
                  />
                  <AdminStatusDotBadge
                    status={customer.is_active ? "ACTIVE" : "INACTIVE"}
                    size="sm"
                    customLabel={customer.is_active ? "Aktif" : "Nonaktif"}
                  />
                </div>
              </div>

              {/* Body: LTV + Orders + Last Order */}
              <div className="mt-3 pt-3 border-t border-border/10 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10px] font-body text-muted-foreground">
                    Total Belanja
                  </div>
                  <div className="font-body font-bold text-foreground text-sm mt-0.5">
                    {formatIDR(customer.total_spent)}
                  </div>
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                    <ShoppingBag className="size-3" />
                    {customer.total_orders} Pesanan
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-body text-muted-foreground">
                    Pesanan Terakhir
                  </div>
                  {customer.last_order_at ? (
                    <>
                      <div className="text-xs font-semibold text-foreground flex items-center gap-1 mt-0.5">
                        <Calendar className="size-3 text-muted-foreground shrink-0" />
                        {formatDate(customer.last_order_at)}
                      </div>
                      {customer.last_order_status && (
                        <div className="mt-1">
                          <AdminStatusDotBadge
                            status={customer.last_order_status}
                            size="sm"
                          />
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-[11px] text-muted-foreground italic mt-0.5">
                      Belum pernah belanja
                    </div>
                  )}
                </div>
              </div>

              {/* Footer: Terdaftar + Tombol Aksi */}
              <div className="mt-3 pt-3 border-t border-border/10 flex items-center justify-between gap-2">
                <div className="text-[11px] text-muted-foreground font-body">
                  Terdaftar: {formatDate(customer.created_at)}
                </div>
                <div
                  className="flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/admin/customers/${customer.id}`);
                    }}
                    className="rounded-xl px-2.5 py-1 text-xs gap-1 font-body"
                  >
                    <Eye className="size-3.5" />
                    <span>Detail</span>
                  </Button>

                  <AdminActionMenu
                    items={[
                      {
                        label: "Lihat Profil",
                        icon: <User className="size-3.5" />,
                        onClick: () =>
                          router.push(`/admin/customers/${customer.id}`),
                      },
                      {
                        label: customer.is_active
                          ? "Nonaktifkan Akun"
                          : "Aktifkan Akun",
                        icon: customer.is_active ? (
                          <UserX className="size-3.5" />
                        ) : (
                          <UserCheck className="size-3.5" />
                        ),
                        variant: customer.is_active ? "destructive" : "default",
                        onClick: () => handleToggleStatus(customer),
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          ))}

        {/* Mobile pagination */}
        {totalPages > 1 && onPageChange && (
          <div className="lg:hidden flex flex-col items-center gap-2 pt-3">
            <span className="text-xs text-muted-foreground font-body">
              Menampilkan {filteredCount ?? data.length} dari {totalCount ?? data.length} pelanggan
            </span>
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </div>
    </>
  );
}
