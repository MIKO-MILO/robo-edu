"use client";

import React, { useMemo, useState, Suspense, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, AlertTriangle, Loader2 } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  CustomerStatsGrid,
  CustomerFilters,
  CustomerTable,
  getCustomerStats,
} from "@/components/admin/customers";
import type { AdminCustomerRow } from "@/components/admin/customers";
import { useCustomers } from "@/hooks/admin/customers";
import { userService } from "@/lib/api/services/user.service";
import type { AdminCustomersQueryParams } from "@/lib/api/services/user.service";

// ---------------------------------------------------------------------------
// Inner component (needs useSearchParams — must be inside Suspense)
// ---------------------------------------------------------------------------
function AdminCustomersContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [isExporting, setIsExporting] = useState(false);

  const searchQuery = searchParams.get("search") || "";
  const membershipFilter = searchParams.get("membership") || "ALL";
  const statusFilter = searchParams.get("status") || "ALL";
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (e.target.value) {
      params.set("search", e.target.value);
    } else {
      params.delete("search");
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handleMembershipFilterChange = (key: string) => {
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (key === "ALL") {
      params.delete("membership");
    } else {
      params.set("membership", key);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handleStatusFilterChange = (status: string) => {
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (status === "ALL") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const apiParams = useMemo(() => {
    const params: AdminCustomersQueryParams = {
      page: 1,
      limit: 50,
    };
    if (searchQuery) params.search = searchQuery;
    if (membershipFilter !== "ALL") {
      params.membership_status = membershipFilter;
    }
    if (statusFilter !== "ALL") {
      params.is_active = statusFilter === "ACTIVE";
    }
    return params;
  }, [searchQuery, membershipFilter, statusFilter]);

  const { data, isLoading, isError, error, refetch } = useCustomers(apiParams);

  const apiCustomers = useMemo<AdminCustomerRow[]>(
    () => data?.data ?? [],
    [data],
  );

  const filteredCustomers = useMemo(() => {
    return apiCustomers.filter((customer: AdminCustomerRow) => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = customer.name.toLowerCase().includes(query);
        const matchesEmail = customer.email.toLowerCase().includes(query);
        const matchesPhone =
          customer.phone?.toLowerCase().includes(query) ?? false;
        if (!matchesName && !matchesEmail && !matchesPhone) return false;
      }

      if (membershipFilter !== "ALL") {
        if (customer.membership_status !== membershipFilter) {
          return false;
        }
      }

      if (statusFilter === "ACTIVE" && !customer.is_active) return false;
      if (statusFilter === "INACTIVE" && customer.is_active) return false;

      return true;
    });
  }, [apiCustomers, searchQuery, membershipFilter, statusFilter]);


  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE));
  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const stats = useMemo(() => getCustomerStats(apiCustomers), [apiCustomers]);
  const totalCount = data?.meta?.total_count ?? apiCustomers.length;

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const exportParams: AdminCustomersQueryParams = {};
      if (searchQuery) exportParams.search = searchQuery;
      if (membershipFilter !== "ALL") exportParams.membership_status = membershipFilter;
      if (statusFilter !== "ALL") exportParams.is_active = statusFilter === "ACTIVE";

      const rows = await userService.getAdminCustomersForExport(exportParams);

      const headers = ["Nama", "Email", "Telepon", "Status", "Membership Status", "Tanggal Daftar"];

      const escapeCsv = (value: string | null | undefined): string => {
        const str = value ?? "";
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvRows: string[] = [headers.join(",")];

      for (const row of rows) {
        const status = row.is_active ? "Aktif" : "Nonaktif";
        const membershipLabel =
          row.membership_status === "MEMBER" ? "Member Plus" : "Pelanggan Standar";
        const tanggalDaftar = row.created_at
          ? new Date(row.created_at).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })
          : "";

        csvRows.push(
          [
            escapeCsv(row.name),
            escapeCsv(row.email),
            escapeCsv(row.phone),
            escapeCsv(status),
            escapeCsv(membershipLabel),
            escapeCsv(tanggalDaftar),
          ].join(","),
        );
      }

      const csvContent = csvRows.join("\n");
      const bom = "\uFEFF"; // UTF-8 BOM for Excel compatibility
      const blob = new Blob([bom + csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const today = new Date();
      const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const filename = `pelanggan-roboedu-${dateStr}.csv`;

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export CSV failed:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {isError && (
        <div className="flex items-start gap-3 rounded-2xl border-2 border-destructive/30 bg-destructive/10 p-4 text-destructive">
          <AlertTriangle className="size-5 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            <p className="font-body font-semibold text-sm">
              Gagal memuat data pelanggan
            </p>
            <p className="text-xs opacity-90">
              {error instanceof Error
                ? error.message
                : "Terjadi kesalahan saat menghubungi server."}
            </p>
          </div>
          <Button
            neo={false}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="shrink-0 rounded-xl border-2 border-destructive/40 text-destructive hover:bg-destructive/20 hover:text-destructive"
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {/* <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Users className="size-5" />
            </div> */}
            <h1 className="text-2xl md:text-3xl font-body font-extrabold text-foreground">
              Manajemen Pelanggan
            </h1>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">
            Pantau seluruh data pelanggan terdaftar, status kemitraan membership,
            dan akumulasi nilai belanja (LTV).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            neo={false}
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={isExporting}
            className="gap-1.5 rounded-xl font-body font-semibold text-xs"
          >
            {isExporting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Download className="size-3.5" />
            )}
            <span>{isExporting ? "Mengekspor..." : "Ekspor CSV"}</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <CustomerStatsGrid
        stats={stats}
        onFilterMembership={handleMembershipFilterChange}
      />

      {/* Filters Toolbar */}
      <CustomerFilters
        searchQuery={searchQuery}
        membershipFilter={membershipFilter}
        statusFilter={statusFilter}
        onSearchChange={handleSearchChange}
        onMembershipFilterChange={handleMembershipFilterChange}
        onStatusFilterChange={handleStatusFilterChange}
      />

      {/* Data Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1 font-body">
          <span>
            Menampilkan{" "}
            <strong className="text-foreground font-semibold">
              {filteredCustomers.length}
            </strong>{" "}
            dari {totalCount} pelanggan
          </span>
        </div>

        <CustomerTable data={paginatedCustomers} isLoading={isLoading} />

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main export (wrapped in Suspense for Next.js App Router useSearchParams)
// ---------------------------------------------------------------------------
export default function AdminCustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-64 rounded-xl" />
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-14 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      }
    >
      <AdminCustomersContent />
    </Suspense>
  );
}
