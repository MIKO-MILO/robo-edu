import * as React from "react";
import { Users, Clock, AlertCircle, CheckCircle2 } from "@/components/ui/icons";
import { AdminStatCard } from "@/components/admin/ui";
import type { AdminMemberStats } from "./membership-list-types";

export interface ResellerStatsProps {
  stats: AdminMemberStats;
  totalCount?: number;
  onFilterStatus?: (tab: string) => void;
}

/**
 * Molecule — grid 4 KPI cards (Warm Minimal, pastel full background).
 */
export function ResellerStatsGrid({ stats, totalCount, onFilterStatus }: ResellerStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <AdminStatCard
        variant="blue"
        label="Total Member"
        value={totalCount ?? stats.total_members}
        icon={<Users className="size-5" />}
        onClick={onFilterStatus ? () => onFilterStatus("ALL") : undefined}
      />
      <AdminStatCard
        variant="green"
        label="Member Aktif"
        value={stats.active_members}
        icon={<CheckCircle2 className="size-5" />}
      />
      <AdminStatCard
        variant="yellow"
        label="Segera Expired"
        value={stats.expiring_soon}
        icon={<Clock className="size-5" />}
      />
      <AdminStatCard
        variant="peach"
        label="Sudah Expired"
        value={stats.expired_members}
        icon={<AlertCircle className="size-5" />}
      />
    </div>
  );
}
