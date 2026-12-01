"use client";

import React from "react";
import { AdminInput } from "@/components/admin/form/input";
import { AdminSelect, type AdminSelectOption } from "@/components/admin/form/select";
import { Button } from "@/components/ui/button";
import { SearchIcon, AlertTriangleIcon } from "@/components/ui/icons";
import type { ProductStatus } from "@/types";

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

const STATUS_OPTIONS: AdminSelectOption[] = [
  { value: "all",         label: "Semua Status" },
  { value: "ACTIVE",      label: "Aktif" },
  { value: "INACTIVE",    label: "Nonaktif" },
  { value: "DRAFT",       label: "Draft" },
  { value: "OUT_OF_STOCK",label: "Stok Habis" },
];

export interface InventoryFiltersProps {
  search?: string;
  status?: ProductStatus | "";
  lowStockOnly?: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ProductStatus | "") => void;
  onLowStockToggle: (value: boolean) => void;
}

export function InventoryFilters({
  search = "",
  status = "",
  lowStockOnly = false,
  onSearchChange,
  onStatusChange,
  onLowStockToggle,
}: InventoryFiltersProps) {
  return (
    <div
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap p-4 rounded-3xl bg-card"
      style={SOFT_SHADOW}
    >
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <AdminInput
          type="search"
          placeholder="Cari produk, varian, atau SKU..."
          defaultValue={search}
          onChange={(e) => onSearchChange(e.target.value)}
          inputSize="sm"
          leftIcon={<SearchIcon />}
        />
      </div>

      {/* Status */}
      <div className="w-full sm:w-44">
        <AdminSelect
          value={status || "all"}
          onValueChange={(val) =>
            onStatusChange(val === "all" ? "" : (val as ProductStatus))
          }
          selectSize="sm"
          options={STATUS_OPTIONS}
        />
      </div>

      {/* Low stock toggle */}
      <Button
        type="button"
        variant={lowStockOnly ? "primary" : "outline"}
        size="sm"
        onClick={() => onLowStockToggle(!lowStockOnly)}
        className="shrink-0 gap-2 rounded-xl"
        title={lowStockOnly ? "Tampilkan semua" : "Filter stok menipis saja"}
      >
        <AlertTriangleIcon className="size-4" />
        <span>Stok Menipis</span>
      </Button>
    </div>
  );
}
