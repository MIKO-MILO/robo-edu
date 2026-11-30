"use client";

import * as React from "react";
import { SearchIcon } from "@/components/ui/icons";
import { AdminCard } from "@/components/admin/ui/admin-card";
import { AdminInput } from "@/components/admin/form/input";
import { AdminSelect } from "@/components/admin/form/select";
import { cn } from "@/lib/utils";
import { CUSTOMER_RESELLER_TABS } from "./customer-list-types";

export interface CustomerFiltersProps {
  searchQuery: string;
  membershipFilter: string;
  statusFilter: string; // "ALL" | "ACTIVE" | "INACTIVE"
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onMembershipFilterChange: (key: string) => void;
  onStatusFilterChange: (status: string) => void;
  className?: string;
}

const STATUS_OPTIONS = [
  { value: "ALL", label: "Semua Akun" },
  { value: "ACTIVE", label: "Hanya Aktif" },
  { value: "INACTIVE", label: "Nonaktif" },
];

/**
 * Molecule — toolbar pencarian + tab filter tipe pelanggan & dropdown status akun.
 * Menggunakan AdminCard compact, AdminInput, AdminSelect, dan pill button group rounded-full.
 */
export function CustomerFilters({
  searchQuery,
  membershipFilter,
  statusFilter,
  onSearchChange,
  onMembershipFilterChange,
  onStatusFilterChange,
  className,
}: CustomerFiltersProps) {
  return (
    <AdminCard
      className={cn(
        "flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-3",
        className
      )}
    >
      {/* Search Input & Status Dropdown */}
      <div className="flex flex-1 items-center gap-2 max-w-xl">
        <div className="relative flex-1">
          <AdminInput
            type="search"
            placeholder="Cari nama, email, atau no. telepon..."
            defaultValue={searchQuery}
            onChange={onSearchChange}
            inputSize="sm"
            leftIcon={<SearchIcon className="size-4" />}
          />
        </div>

        {/* Status Akun Filter */}
        <div className="w-36 shrink-0">
          <AdminSelect
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            selectSize="sm"
            placeholder="Status Akun"
            options={STATUS_OPTIONS}
          />
        </div>
      </div>

      {/* Membership Tabs (Pill button group) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 [ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CUSTOMER_RESELLER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onMembershipFilterChange(tab.key)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-body font-semibold transition-all whitespace-nowrap cursor-pointer",
              membershipFilter === tab.key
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
