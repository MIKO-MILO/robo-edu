"use client";

import React, { Suspense, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useVouchers, useDeleteVoucher } from "@/hooks/admin/vouchers";
import { VoucherFilters, VoucherList } from "@/components/admin/vouchers";
import { AdminPageHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PlusIcon, AlertTriangleIcon } from "@/components/ui/icons";
import type { GetVouchersParams } from "@/lib/api/endpoints/vouchers";
import type { Voucher, UUID } from "@/types";

function AdminVouchersContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentPage = searchParams.get("page") ? Number(searchParams.get("page")) : 1;

  const filters: GetVouchersParams = {
    search: searchParams.get("search") || undefined,
    is_active: searchParams.get("is_active") || undefined,
    page: currentPage,
    limit: 10,
  };

  const { data: response, isLoading, isError, error, refetch } = useVouchers(filters);
  const deleteMutation = useDeleteVoucher();

  const handleFilterChange = (newFilters: GetVouchersParams) => {
    const params = new URLSearchParams();
    if (newFilters.search) params.set("search", newFilters.search);
    if (newFilters.is_active) params.set("is_active", newFilters.is_active);
    if (newFilters.page && newFilters.page > 1) params.set("page", String(newFilters.page));

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handlePageChange = (newPage: number) => {
    handleFilterChange({ ...filters, page: newPage });
  };

  const handleEdit = (voucher: Voucher) => {
    router.push(`/admin/vouchers/${voucher.id}/edit`);
  };

  const handleDelete = async (id: UUID) => {
    await deleteMutation.mutateAsync(id);
  };

  const dataList = response?.data || [];
  const meta = response?.meta;

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Manajemen Voucher"
        subtitle="Kelola data voucher diskon, tipe potongan, dan limit penggunaan."
        action={
          <Button
            type="button"
            variant="primary"
            size="default"
            onClick={() => router.push("/admin/vouchers/create")}
          >
            <PlusIcon className="size-4" />
            <span>Tambah Voucher</span>
          </Button>
        }
      />

      {/* Filters */}
      <VoucherFilters filters={filters} onChange={handleFilterChange} />

      {/* Error State */}
      {isError && (
        <div className="flex items-center gap-3 p-4 rounded-2xl border border-danger/20 bg-danger-bg/60 text-danger">
          <AlertTriangleIcon className="size-5 shrink-0" />
          <div className="flex-1 text-xs md:text-sm font-medium font-body">
            Gagal memuat data voucher: {error instanceof Error ? error.message : "Terjadi kesalahan server"}
          </div>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => refetch()}
            className="rounded-xl border-danger/30 text-danger"
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Table */}
      <VoucherList
        data={dataList}
        isLoading={isLoading || isPending}
        meta={meta}
        page={currentPage}
        onPageChange={handlePageChange}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default function AdminVouchersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 p-4">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-14 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <AdminVouchersContent />
    </Suspense>
  );
}
