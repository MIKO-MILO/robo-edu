"use client";

import React from "react";
import type { Category, ProductType, ProductStatus } from "@/types";
import type { GetProductsParams } from "@/lib/api/endpoints/products";
import { AdminInput } from "@/components/admin/form/input";
import { Button } from "@/components/ui/button";
import { AdminSelect, type AdminSelectOption } from "@/components/admin/form/select";
import { SearchIcon, RotateCcwIcon } from "@/components/ui/icons";

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

export interface ProductFiltersProps {
  filters: GetProductsParams;
  categories: Category[];
  productTypes: ProductType[];
  onChange: (newFilters: GetProductsParams) => void;
}

export function ProductFilters({
  filters,
  categories,
  productTypes,
  onChange,
}: ProductFiltersProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, search: e.target.value || undefined, page: 1 });
  };

  const handleReset = () => onChange({});

  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.product_type || filters.status,
  );

  const categoryOptions: AdminSelectOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Kategori" },
      ...categories.map((cat) => ({ value: cat.slug || cat.id, label: cat.name })),
    ],
    [categories],
  );

  const productTypeOptions: AdminSelectOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Tipe" },
      ...productTypes.map((pt) => ({ value: pt.slug || pt.id, label: pt.name })),
    ],
    [productTypes],
  );

  const statusOptions: AdminSelectOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Status" },
      { value: "ACTIVE", label: "Aktif" },
      { value: "DRAFT", label: "Draft" },
      { value: "INACTIVE", label: "Nonaktif" },
      { value: "OUT_OF_STOCK", label: "Stok Habis" },
    ],
    [],
  );

  return (
    <div
      className="flex flex-col md:flex-row flex-wrap items-center gap-3 p-4 rounded-3xl bg-card font-body"
      style={SOFT_SHADOW}
    >
      {/* Search */}
      <div className="relative flex-1 min-w-[220px]">
        <AdminInput
          type="text"
          placeholder="Cari produk / SKU..."
          value={filters.search || ""}
          onChange={handleSearchChange}
          inputSize="sm"
          leftIcon={<SearchIcon />}
        />
      </div>

      {/* Category */}
      <div className="w-full md:w-auto min-w-[170px]">
        <AdminSelect
          value={(filters.category as string) || "ALL"}
          onValueChange={(val) =>
            onChange({ ...filters, category: !val || val === "ALL" ? undefined : val, page: 1 })
          }
          selectSize="sm"
          options={categoryOptions}
        />
      </div>

      {/* Product Type */}
      <div className="w-full md:w-auto min-w-[170px]">
        <AdminSelect
          value={(filters.product_type as string) || "ALL"}
          onValueChange={(val) =>
            onChange({ ...filters, product_type: !val || val === "ALL" ? undefined : val, page: 1 })
          }
          selectSize="sm"
          options={productTypeOptions}
        />
      </div>

      {/* Status */}
      <div className="w-full md:w-auto min-w-[160px]">
        <AdminSelect
          value={(filters.status as string) || "ALL"}
          onValueChange={(val) =>
            onChange({
              ...filters,
              status: !val || val === "ALL" ? undefined : (val as ProductStatus),
              page: 1,
            })
          }
          selectSize="sm"
          options={statusOptions}
        />
      </div>

      {/* Reset */}
      {hasActiveFilters && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="shrink-0 rounded-xl border-border/40"
          title="Reset Filter"
        >
          <RotateCcwIcon className="size-3.5" />
        </Button>
      )}
    </div>
  );
}
