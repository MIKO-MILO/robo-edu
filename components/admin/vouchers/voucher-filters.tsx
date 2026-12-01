"use client";

import React from "react";
import type { GetVouchersParams } from "@/lib/api/endpoints/vouchers";
import { AdminInput } from "@/components/admin/form/input";
import { AdminSelect, type AdminSelectOption } from "@/components/admin/form/select";
import { Button } from "@/components/ui/button";
import { SearchIcon, RotateCcwIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export interface VoucherFiltersProps {
  filters: GetVouchersParams;
  onChange: (newFilters: GetVouchersParams) => void;
  className?: string;
}

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

export function VoucherFilters({ filters, onChange, className }: VoucherFiltersProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, search: e.target.value || undefined, page: 1 });
  };

  const handleReset = () => onChange({});

  const hasActiveFilters = Boolean(filters.search || filters.is_active);

  const statusOptions: AdminSelectOption[] = React.useMemo(
    () => [
      { value: "ALL", label: "Semua Status" },
      { value: "true", label: "Aktif" },
      { value: "false", label: "Nonaktif" },
    ],
    [],
  );

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row flex-wrap items-center gap-3 p-4 rounded-3xl bg-card font-body",
        className,
      )}
      style={SOFT_SHADOW}
    >
      {/* Search */}
      <div className="relative flex-1 min-w-[220px]">
        <AdminInput
          type="text"
          placeholder="Cari kode atau nama voucher..."
          value={filters.search || ""}
          onChange={handleSearchChange}
          inputSize="sm"
          leftIcon={<SearchIcon />}
        />
      </div>

      {/* Status Filter */}
      <div className="w-full md:w-auto min-w-[160px]">
        <AdminSelect
          value={(filters.is_active as string) || "ALL"}
          onValueChange={(val) =>
            onChange({
              ...filters,
              is_active: !val || val === "ALL" ? undefined : val,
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
