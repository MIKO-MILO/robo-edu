"use client";

import * as React from "react";
import { SearchIcon } from "@/components/ui/icons";
import { AdminCard } from "@/components/admin/ui/admin-card";
import { AdminInput } from "@/components/admin/form/input";
import { cn } from "@/lib/utils";
import { ORDER_STATUS_TABS } from "./order-list-types";

export interface OrderFiltersProps {
  searchQuery: string;
  statusFilter: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStatusChange: (status: string) => void;
  className?: string;
}

/**
 * Molecule — toolbar pencarian + tab filter status pesanan.
 * Menggunakan AdminCard compact, AdminInput, dan pill button group rounded-full.
 */
export function OrderFilters({
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusChange,
  className,
}: OrderFiltersProps) {
  return (
    <AdminCard
      className={cn(
        "flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3",
        className
      )}
    >
      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <AdminInput
          type="search"
          placeholder="Cari no. order, customer, produk..."
          defaultValue={searchQuery}
          onChange={onSearchChange}
          inputSize="sm"
          leftIcon={<SearchIcon className="size-4" />}
        />
      </div>

      {/* Status Filter Tabs (Pill button group) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 [ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {ORDER_STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onStatusChange(tab.key)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-body font-semibold transition-all whitespace-nowrap cursor-pointer",
              statusFilter === tab.key
                ? "bg-primary text-primary-foreground font-bold"
                : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </AdminCard>
  );
}
