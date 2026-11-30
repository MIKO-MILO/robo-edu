import * as React from "react";
import { Users, Award, Clock, UserX } from "@/components/ui/icons";
import { AdminStatCard } from "@/components/admin/ui/admin-stat-card";
import type { CustomerStats } from "./customer-list-types";

export interface CustomerStatsProps {
  stats: CustomerStats;
  onFilterMembership?: (tab: string) => void;
}

/**
 * Molecule — grid 4 KPI cards ringkasan data pelanggan.
 * Menggunakan AdminStatCard dengan palet pastel Warm Minimal.
 */
export function CustomerStatsGrid({ stats, onFilterMembership }: CustomerStatsProps) {
  const inactiveCustomers = Math.max(0, stats.total_customers - stats.active_customers);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      <AdminStatCard
        variant="blue"
        label="Total Pelanggan"
        value={stats.total_customers}
        icon={<Users className="size-5" />}
        onClick={onFilterMembership ? () => onFilterMembership("ALL") : undefined}
        className={onFilterMembership ? "cursor-pointer" : undefined}
      />
      <AdminStatCard
        variant="purple"
        label="Member Plus Aktif"
        value={stats.approved_resellers}
        icon={<Award className="size-5" />}
        onClick={onFilterMembership ? () => onFilterMembership("MEMBER") : undefined}
        className={onFilterMembership ? "cursor-pointer" : undefined}
      />
      <AdminStatCard
        variant="yellow"
        label="Pengajuan Pending"
        value={stats.pending_resellers}
        icon={<Clock className="size-5" />}
        onClick={onFilterMembership ? () => onFilterMembership("PENDING") : undefined}
        className={onFilterMembership ? "cursor-pointer" : undefined}
      />
      <AdminStatCard
        variant="peach"
        label="Pelanggan Nonaktif"
        value={inactiveCustomers}
        icon={<UserX className="size-5" />}
      />
    </div>
  );
}
