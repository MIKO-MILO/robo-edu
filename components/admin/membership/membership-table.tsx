"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Phone,
  Calendar,
  Eye,
  ShoppingBag,
  Clock,
  ExternalLink,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
  AdminStatusDotBadge,
} from "@/components/admin/ui";
import type { AdminMemberRow } from "./membership-list-types";

export interface ResellerTableProps {
  data: AdminMemberRow[];
  isLoading?: boolean;
  page?: number;
  pageSize?: number;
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

/**
 * Hitung status membership untuk AdminStatusDotBadge.
 * Mengembalikan status key yang cocok dengan statusConfig di admin-status-dot-badge.
 */
function getMembershipStatusKey(
  status: string,
  expiresAt: string | null,
): { statusKey: string; customLabel?: string } {
  if (status !== "MEMBER") {
    return { statusKey: "NOT_MEMBER", customLabel: "Non-Member" };
  }
  if (expiresAt) {
    const diff = new Date(expiresAt).getTime() - Date.now();
    const days = Math.ceil(diff / 86_400_000);
    if (days < 0) {
      return { statusKey: "EXPIRED", customLabel: "Expired" };
    }
    if (days <= 30) {
      return { statusKey: "PENDING", customLabel: `Aktif · ${days}h lagi` };
    }
  }
  return { statusKey: "MEMBER" };
}

const COLUMNS = [
  { key: "member", header: "Member" },
  { key: "kontak", header: "Kontak" },
  { key: "status", header: "Status", headerClassName: "w-28" },
  { key: "bergabung", header: "Bergabung" },
  { key: "aktif", header: "Masa Aktif" },
  { key: "pembelian", header: "Pembelian" },
  { key: "aksi", header: "Aksi", headerClassName: "text-center" },
] as const;

export function ResellerTable({
  data,
  isLoading = false,
  page = 1,
  pageSize = 20,
}: ResellerTableProps) {
  const router = useRouter();

  return (
    <AdminTableShell
      columns={[...COLUMNS]}
      rows={data}
      loading={isLoading}
      skeletonRows={5}
      emptyMessage="Tidak ada member ditemukan. Coba ubah kata kunci pencarian atau filter yang diterapkan."
      page={page}
      pageSize={pageSize}
      renderRow={(member, displayNo) => {
        const { statusKey, customLabel } = getMembershipStatusKey(
          member.membership_status,
          member.membership_expires_at,
        );

        return (
          <AdminTableRow
            key={member.id}
            className="cursor-pointer group"
            onClick={() => router.push(`/admin/membership/${member.id}`)}
          >
            {/* No. */}
            <AdminTableCell className="w-12 text-center text-xs font-semibold text-muted-foreground">
              {displayNo}
            </AdminTableCell>

            {/* Member (Avatar + Nama + Email) */}
            <AdminTableCell>
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-full bg-primary/10 text-primary font-body font-semibold text-xs flex items-center justify-center shrink-0">
                  {getInitials(member.name)}
                </div>
                <div>
                  <div className="font-body font-bold text-foreground group-hover:text-primary transition-colors text-sm">
                    {member.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{member.email}</div>
                </div>
              </div>
            </AdminTableCell>

            {/* Kontak */}
            <AdminTableCell>
              <div className="text-xs text-foreground flex items-center gap-1">
                <Phone className="size-3 text-muted-foreground shrink-0" />
                <span>{member.phone || "-"}</span>
              </div>
            </AdminTableCell>

            {/* Status */}
            <AdminTableCell>
              <AdminStatusDotBadge
                status={statusKey}
                customLabel={customLabel}
              />
              {!member.is_active && (
                <div className="text-[11px] text-danger flex items-center gap-1 mt-0.5 font-body">
                  Akun nonaktif
                </div>
              )}
            </AdminTableCell>

            {/* Bergabung */}
            <AdminTableCell>
              <div className="text-xs text-foreground flex items-center gap-1">
                <Calendar className="size-3 text-muted-foreground shrink-0" />
                {formatDate(member.created_at)}
              </div>
            </AdminTableCell>

            {/* Masa Aktif */}
            <AdminTableCell>
              {member.membership_expires_at ? (
                <div className="text-xs text-foreground flex items-center gap-1">
                  <Clock className="size-3 text-muted-foreground shrink-0" />
                  {formatDate(member.membership_expires_at)}
                </div>
              ) : (
                <span className="text-xs text-muted-foreground italic">-</span>
              )}
            </AdminTableCell>

            {/* Pembelian */}
            <AdminTableCell>
              <div className="text-xs text-foreground flex items-center gap-1">
                <ShoppingBag className="size-3 text-muted-foreground shrink-0" />
                {member.purchase_count} Pembelian
              </div>
            </AdminTableCell>

            {/* Aksi */}
            <AdminTableCell
              className="text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => router.push(`/admin/membership/${member.id}`)}
                className="gap-1.5 rounded-xl border-border/30 h-8 px-2.5 text-xs font-semibold"
              >
                <Eye className="size-3.5" />
                <span>Detail</span>
              </Button>
            </AdminTableCell>
          </AdminTableRow>
        );
      }}
    />
  );
}
