import * as React from "react";
import { MessageSquareWarning, Inbox, Clock, CheckCircle2 } from "@/components/ui/icons";
import { AdminStatCard } from "@/components/admin/ui/admin-stat-card";
import type { ComplaintStats } from "./complaint-list-types";

export interface ComplaintStatsGridProps {
  stats: ComplaintStats;
}

/**
 * Molecule — grid 4 KPI cards ringkasan status klaim.
 * Menggunakan AdminStatCard dengan palet pastel Warm Minimal.
 */
export function ComplaintStatsGrid({ stats }: ComplaintStatsGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <AdminStatCard
        variant="blue"
        label="Total Klaim"
        value={stats.total}
        icon={<MessageSquareWarning className="size-5" />}
      />
      <AdminStatCard
        variant="peach"
        label="Terbuka"
        value={stats.open}
        icon={<Inbox className="size-5" />}
      />
      <AdminStatCard
        variant="yellow"
        label="Sedang Ditinjau"
        value={stats.in_review}
        icon={<Clock className="size-5" />}
      />
      <AdminStatCard
        variant="green"
        label="Terselesaikan"
        value={stats.resolved}
        icon={<CheckCircle2 className="size-5" />}
      />
    </div>
  );
}
