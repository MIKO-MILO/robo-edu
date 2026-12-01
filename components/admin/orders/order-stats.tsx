import * as React from "react";
import { ShoppingCart, Clock, Package, CheckCircle2 } from "@/components/ui/icons";
import { AdminStatCard } from "@/components/admin/ui/admin-stat-card";
import type { OrderStats } from "./order-list-types";

export interface OrderStatsProps {
  stats: OrderStats;
}

/**
 * Molecule — grid 4 KPI cards ringkasan status pesanan.
 * Menggunakan AdminStatCard dengan palet pastel Warm Minimal.
 */
export function OrderStatsGrid({ stats }: OrderStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <AdminStatCard
        variant="blue"
        label="Total Pesanan"
        value={stats.total}
        icon={<ShoppingCart className="size-5" />}
      />
      <AdminStatCard
        variant="yellow"
        label="Menunggu Dibayar"
        value={stats.pending}
        icon={<Clock className="size-5" />}
      />
      <AdminStatCard
        variant="purple"
        label="Perlu Diproses"
        value={stats.paid}
        icon={<Package className="size-5" />}
      />
      <AdminStatCard
        variant="green"
        label="Selesai"
        value={stats.completed}
        icon={<CheckCircle2 className="size-5" />}
      />
    </div>
  );
}
