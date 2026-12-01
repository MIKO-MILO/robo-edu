"use client";

import React, { Suspense, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  useProductTypes,
  useDeleteProductType,
} from "@/hooks/admin/product-types";
import { ProductTypeTable } from "@/components/admin/product-types";
import { AdminPageHeader } from "@/components/admin/ui";
import { AdminInput } from "@/components/admin/form/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { PlusIcon, AlertTriangleIcon, SearchIcon } from "@/components/ui/icons";
import type { ProductType, UUID } from "@/types";
import type { GetProductTypesParams } from "@/lib/api/endpoints/product-types";

function AdminProductTypesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // Extract query params
  const filters: GetProductTypesParams = {
    search: searchParams.get("search") || undefined,
    page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
    limit: 10,
  };

  // Hooks
  const {
    data: productTypesResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useProductTypes(filters);

  const deleteProductType = useDeleteProductType();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const params = new URLSearchParams();
    if (e.target.value) params.set("search", e.target.value);
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newPage > 1) {
      params.set("page", String(newPage));
    } else {
      params.delete("page");
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const handleEditProductType = (productType: ProductType) => {
    router.push(`/admin/product-types/${productType.id}/edit`);
  };

  const handleDeleteProductType = async (id: UUID) => {
    await deleteProductType.mutateAsync(id);
  };

  const productTypesList = productTypesResponse?.data || [];
  const meta = productTypesResponse?.meta;

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        title="Manajemen Tipe Produk"
        subtitle="Kelola tipe produk RoboEdu — tambah, edit, atau hapus tipe produk."
        action={
          <Button
            type="button"
            variant="primary"
            size="default"
            onClick={() => router.push("/admin/product-types/create")}
          >
            <PlusIcon className="size-4" />
            <span>Tambah Tipe Produk</span>
          </Button>
        }
      />

      {/* Search */}
      <div className="max-w-sm">
        <AdminInput
          type="search"
          placeholder="Cari nama tipe produk..."
          defaultValue={filters.search || ""}
          onChange={handleSearchChange}
          inputSize="sm"
          leftIcon={<SearchIcon />}
        />
      </div>

      {/* Error State */}
      {isError && (
        <div className="flex items-center gap-3 rounded-2xl border border-danger/20 bg-danger-bg/60 p-4 text-danger">
          <AlertTriangleIcon className="size-5 shrink-0" />
          <div className="flex-1 text-xs font-medium md:text-sm">
            Gagal memuat data tipe produk:{" "}
            {error instanceof Error ? error.message : "Terjadi kesalahan server"}
          </div>
          <Button type="button" variant="outline" size="xs" onClick={() => refetch()}>
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Product Type Table */}
      <ProductTypeTable
        data={productTypesList}
        isLoading={isLoading || isPending}
        meta={meta}
        page={filters.page}
        onPageChange={handlePageChange}
        onEdit={handleEditProductType}
        onDelete={handleDeleteProductType}
        isDeletingId={
          deleteProductType.isPending
            ? (deleteProductType.variables as UUID)
            : null
        }
      />

      {/* Pagination */}
      <Pagination
        currentPage={meta?.current_page ?? 1}
        totalPages={meta?.total_pages ?? 1}
        onPageChange={handlePageChange}
      />
    </div>
  );
}

export default function AdminProductTypesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-10 w-64 rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <AdminProductTypesContent />
    </Suspense>
  );
}
