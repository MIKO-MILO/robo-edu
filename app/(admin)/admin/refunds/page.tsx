"use client";

import React, { useCallback, useEffect, useState, Suspense, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { AlertCircle } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/ui";
import { AdminSelect, type AdminSelectOption } from "@/components/admin/form/select";
import { RefundTable, type RefundRow, type RefundMeta } from "@/components/admin/refunds/refund-table";

// ── Constants ──────────────────────────────────────────────────────────────────

const DEFAULT_META: RefundMeta = {
  current_page: 1,
  per_page: 20,
  total_pages: 1,
  total_count: 0,
  has_next_page: false,
  has_prev_page: false,
};

const STATUS_OPTIONS: AdminSelectOption[] = [
  { value: "ALL",     label: "Semua Status" },
  { value: "PENDING", label: "Pending" },
  { value: "SUCCESS", label: "Sukses" },
  { value: "FAILED",  label: "Gagal" },
];

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

// ── Inner content ──────────────────────────────────────────────────────────────

function AdminRefundsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const statusFilter = searchParams.get("status") ?? "ALL";
  const currentPage = Math.max(1, Number(searchParams.get("page") ?? "1"));

  const [rows, setRows] = useState<RefundRow[]>([]);
  const [meta, setMeta] = useState<RefundMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRefunds = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(currentPage), limit: "20" });
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/refunds?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Gagal memuat daftar refund.");

      setRows((json.data as RefundRow[]) ?? []);
      if (json.meta) setMeta(json.meta as RefundMeta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat daftar refund.");
      setRows([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, statusFilter]);

  useEffect(() => {
    void fetchRefunds();
  }, [fetchRefunds]);

  function handleStatusChange(status: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (status !== "ALL") {
      params.set("status", status);
    } else {
      params.delete("status");
    }
    params.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handlePageChange(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Daftar Refund"
        subtitle="Riwayat semua pengajuan refund lintas order."
        action={
          !isLoading && meta.total_count > 0 ? (
            <span className="font-body font-semibold text-sm text-muted-foreground px-1">
              {meta.total_count} refund
            </span>
          ) : undefined
        }
      />

      {/* Filter toolbar */}
      <div
        className="flex flex-wrap items-center gap-3 p-4 rounded-3xl bg-card"
        style={SOFT_SHADOW}
      >
        <div className="w-44">
          <AdminSelect
            value={statusFilter}
            onValueChange={handleStatusChange}
            selectSize="sm"
            options={STATUS_OPTIONS}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-danger/20 bg-danger-bg/60 px-4 py-3 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" />
          <span className="flex-1 font-body">{error}</span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => void fetchRefunds()}
            className="rounded-xl border-danger/30 text-danger shrink-0"
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Table */}
      {!error && (
        <RefundTable
          rows={rows}
          meta={meta}
          isLoading={isLoading}
          page={currentPage}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}

// ── Page export ────────────────────────────────────────────────────────────────

export default function AdminRefundsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-64 rounded-xl" />
          <Skeleton className="h-14 w-full rounded-3xl" />
          <Skeleton className="h-96 w-full rounded-3xl" />
        </div>
      }
    >
      <AdminRefundsContent />
    </Suspense>
  );
}
