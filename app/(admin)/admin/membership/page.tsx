"use client";

import React, { useMemo, useState, useEffect, useCallback, Suspense, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import {
  ResellerStatsGrid,
  ResellerFilters,
  ResellerTable,
} from "@/components/admin/membership";
import type { AdminMemberRow, AdminMemberStats } from "@/components/admin/membership";
import {
  fetchAdminMembers,
  type AdminMembersMeta,
} from "@/src/lib/api/admin-membership";
import { AdminPageHeader } from "@/components/admin/ui";
import { AlertTriangleIcon } from "@/components/ui/icons";

const ITEMS_PER_PAGE = 20;

function AdminMembersContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const searchQuery = searchParams.get("search") || "";
  const currentPage = Math.max(Number(searchParams.get("page") || "1"), 1);

  const [members, setMembers] = useState<AdminMemberRow[]>([]);
  const [meta, setMeta] = useState<AdminMembersMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminMembers({
        search: searchQuery || undefined,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      });
      setMembers(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data member.");
      setMembers([]);
      setMeta(null);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, currentPage]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) {
      params.set("search", e.target.value);
    } else {
      params.delete("search");
    }
    params.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const stats = useMemo<AdminMemberStats>(() => {
    const now = Date.now();
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    return {
      total_members: meta?.total_count ?? 0,
      active_members: members.filter(
        (m) =>
          m.is_active &&
          m.membership_status === "MEMBER" &&
          (!m.membership_expires_at || new Date(m.membership_expires_at).getTime() > now),
      ).length,
      expiring_soon: members.filter((m) => {
        if (!m.membership_expires_at) return false;
        const exp = new Date(m.membership_expires_at).getTime();
        return exp > now && exp - now <= thirtyDays;
      }).length,
      expired_members: members.filter(
        (m) =>
          m.membership_expires_at &&
          new Date(m.membership_expires_at).getTime() <= now,
      ).length,
    };
  }, [members, meta]);

  const totalPages = meta?.total_pages ?? 1;
  const totalCount = meta?.total_count ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Manajemen Member"
        subtitle="Tinjau dan kelola daftar member aktif — pantau masa aktif keanggotaan dan riwayat pembelian."
      />

      {/* KPI Stats */}
      <ResellerStatsGrid stats={stats} totalCount={totalCount} />

      {/* Filters */}
      <ResellerFilters
        searchQuery={searchQuery}
        statusFilter="ALL"
        onSearchChange={handleSearchChange}
        onStatusFilterChange={() => {}}
        hideStatusFilter
      />

      {/* Error State */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl border border-danger/20 bg-danger-bg/60 text-danger">
          <AlertTriangleIcon className="size-5 shrink-0" />
          <p className="flex-1 text-xs md:text-sm font-medium font-body">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={fetchData}
            className="rounded-xl border-danger/30 text-danger shrink-0"
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Count info */}
      {!isLoading && (
        <p className="text-xs text-muted-foreground font-body px-1">
          Menampilkan{" "}
          <strong className="text-foreground font-semibold">{members.length}</strong>{" "}
          dari {totalCount} member
          {searchQuery && (
            <span className="ml-1 italic">untuk &ldquo;{searchQuery}&rdquo;</span>
          )}
        </p>
      )}

      {/* Table */}
      <ResellerTable
        data={members}
        isLoading={isLoading}
        page={currentPage}
        pageSize={ITEMS_PER_PAGE}
      />

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}

export default function AdminMembersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-3xl" />
            ))}
          </div>
          <Skeleton className="h-14 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      }
    >
      <AdminMembersContent />
    </Suspense>
  );
}
