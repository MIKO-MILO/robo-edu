"use client";

import * as React from "react";
import { SearchIcon } from "@/components/ui/icons";
import { AdminInput } from "@/components/admin/form/input";
import { cn } from "@/lib/utils";
import { RESELLER_STATUS_TABS } from "./membership-list-types";

export interface ResellerFiltersProps {
  searchQuery: string;
  statusFilter: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStatusFilterChange: (status: string) => void;
  className?: string;
  hideStatusFilter?: boolean;
}

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

export function ResellerFilters({
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  className,
  hideStatusFilter = false,
}: ResellerFiltersProps) {
  return (
    <div
      className={cn(
        "flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-card p-4 rounded-3xl",
        className,
      )}
      style={SOFT_SHADOW}
    >
      {/* Search */}
      <div className="flex-1 max-w-xl">
        <AdminInput
          type="search"
          placeholder="Cari nama, email, atau no. telepon..."
          defaultValue={searchQuery}
          onChange={onSearchChange}
          inputSize="sm"
          leftIcon={<SearchIcon />}
        />
      </div>

      {/* Status Tabs — desktop */}
      {!hideStatusFilter && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {RESELLER_STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStatusFilterChange(tab.key)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-body font-semibold transition-all whitespace-nowrap cursor-pointer",
                statusFilter === tab.key
                  ? "bg-primary text-primary-100"
                  : "bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
