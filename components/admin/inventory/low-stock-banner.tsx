"use client";

import React, { useState } from "react";
import type { LowStockItem } from "@/types";
import { AlertTriangleIcon, XIcon, PackageIcon } from "@/components/ui/icons";

export interface LowStockBannerProps {
  items: LowStockItem[];
  isLoading?: boolean;
}

const MAX_VISIBLE = 3;

export function LowStockBanner({ items, isLoading }: LowStockBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (isLoading || items.length === 0 || dismissed) return null;

  const visible = items.slice(0, MAX_VISIBLE);
  const overflow = items.length - MAX_VISIBLE;

  return (
    <div className="relative rounded-2xl border border-danger/20 bg-danger-bg/30 p-4">
      {/* Dismiss */}
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-3 rounded-lg p-1 text-danger/60 hover:text-danger hover:bg-danger/10 transition-colors"
        title="Tutup notifikasi"
        aria-label="Tutup notifikasi stok menipis"
      >
        <XIcon className="size-4" />
      </button>

      <div className="flex items-start gap-3 pr-8">
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
          <AlertTriangleIcon className="size-4" />
        </div>

        <div className="flex-1 space-y-2">
          <div>
            <p className="font-body text-sm font-semibold text-danger">
              {items.length} varian dengan stok menipis
            </p>
            <p className="font-body text-xs text-danger/70">
              Segera lakukan penyesuaian stok sebelum kehabisan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {visible.map((item) => (
              <div
                key={item.variant_id}
                className="flex items-center gap-1.5 rounded-xl border border-danger/20 bg-card px-2.5 py-1"
              >
                <PackageIcon className="size-3 shrink-0 text-danger/60" />
                <span className="font-body text-xs text-foreground">
                  <span className="font-semibold">{item.product_name}</span>
                  {" — "}
                  {item.variant_name}
                </span>
                <span
                  className={`font-mono text-xs font-bold ${
                    item.stock === 0 ? "text-danger" : "text-warning"
                  }`}
                >
                  ({item.stock})
                </span>
              </div>
            ))}

            {overflow > 0 && (
              <div className="flex items-center rounded-xl border border-danger/20 bg-card px-2.5 py-1">
                <span className="font-body text-xs font-semibold text-muted-foreground">
                  +{overflow} varian lainnya
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
