"use client";

import * as React from "react";
import { TrendingUp, TrendingDown, ZoomIn } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

// ─── Variant color map ─────────────────────────────────────────────────────

type StatCardVariant =
  | "green"
  | "blue"
  | "yellow"
  | "pink"
  | "purple"
  | "peach";

interface VariantTokens {
  bg: string;
  fg: string;
  iconBg: string;
  borderT: string;
}

const variantTokens: Record<StatCardVariant, VariantTokens> = {
  green: {
    bg: "bg-[#A9E8AE]",
    fg: "text-[#1A472A]",
    iconBg: "bg-[#1A472A]/10",
    borderT: "border-black/10",
  },
  blue: {
    bg: "bg-[#8ED8FF]",
    fg: "text-[#0C4A6E]",
    iconBg: "bg-[#0C4A6E]/10",
    borderT: "border-black/10",
  },
  yellow: {
    bg: "bg-[#FFF37E]",
    fg: "text-[#3D2900]",
    iconBg: "bg-[#3D2900]/10",
    borderT: "border-black/10",
  },
  pink: {
    bg: "bg-[#FFC0DD]",
    fg: "text-[#831843]",
    iconBg: "bg-[#831843]/10",
    borderT: "border-black/10",
  },
  purple: {
    bg: "bg-[#A3B1FF]",
    fg: "text-[#2E1065]",
    iconBg: "bg-[#2E1065]/10",
    borderT: "border-black/10",
  },
  peach: {
    bg: "bg-[#FFAFA3]",
    fg: "text-[#7A2E22]",
    iconBg: "bg-[#7A2E22]/10",
    borderT: "border-black/10",
  },
};

// ─── Trend badge ───────────────────────────────────────────────────────────

interface TrendBadgeProps {
  value: number | string;
  direction: "up" | "down";
  fg: string;
}

function TrendBadge({ value, direction, fg }: TrendBadgeProps) {
  const Icon = direction === "up" ? TrendingUp : TrendingDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-semibold font-body",
        fg
      )}
    >
      <Icon className="size-3.5 shrink-0" />
      {value}
    </span>
  );
}

// ─── Component ────────────────────────────────────────────────────────────

export interface AdminStatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Pastel color variant */
  variant?: StatCardVariant;
  /** KPI label */
  label: string;
  /** KPI value (string allows formatted numbers like "Rp 1.2M") */
  value: React.ReactNode;
  /** Icon component to display */
  icon: React.ReactNode;
  /** Optional trend percentage/value */
  trendValue?: number | string;
  /** Direction of the trend arrow */
  trendDirection?: "up" | "down";
  /** Small text shown next to trend (e.g. "vs bulan lalu") */
  trendLabel?: string;
  /** Show an expand/maximize button at the top-right */
  showExpand?: boolean;
  /** Called when the expand button is clicked */
  onExpand?: () => void;
}

export function AdminStatCard({
  variant = "blue",
  label,
  value,
  icon,
  trendValue,
  trendDirection,
  trendLabel,
  showExpand = false,
  onExpand,
  className,
  style,
  ...props
}: AdminStatCardProps) {
  const tokens = variantTokens[variant];
  const hasTrend = trendValue !== undefined && trendDirection !== undefined;

  return (
    <div
      className={cn(
        "relative rounded-3xl p-4 flex flex-col gap-3 transition-transform duration-200 hover:scale-[1.02] hover:-translate-y-0.5",
        tokens.bg,
        className
      )}
      style={{
        boxShadow: "0 2px 14px rgba(61,41,0,0.08)",
        ...style,
      }}
      {...props}
    >
      {/* Top row: icon + optional expand */}
      <div className="flex items-center justify-between">
        <div
          className={cn(
            "flex size-10 items-center justify-center rounded-full [&_svg]:size-5",
            tokens.iconBg,
            tokens.fg
          )}
        >
          {icon}
        </div>
        {showExpand && (
          <button
            type="button"
            onClick={onExpand}
            className={cn(
              "opacity-40 hover:opacity-70 transition-opacity",
              tokens.fg
            )}
            aria-label="Expand"
          >
            <ZoomIn className="size-3.5" />
          </button>
        )}
      </div>

      {/* Label */}
      <p
        className={cn(
          "font-body text-xs font-semibold opacity-70 leading-none",
          tokens.fg
        )}
      >
        {label}
      </p>

      {/* Value */}
      <p
        className={cn(
          "font-body text-2xl font-extrabold tracking-tight leading-none",
          tokens.fg
        )}
      >
        {value}
      </p>

      {/* Footer trend */}
      {hasTrend && (
        <div
          className={cn(
            "flex items-center gap-2 pt-2 border-t",
            tokens.borderT
          )}
        >
          <TrendBadge
            value={trendValue!}
            direction={trendDirection!}
            fg={tokens.fg}
          />
          {trendLabel && (
            <span
              className={cn(
                "text-[11px] font-body opacity-60",
                tokens.fg
              )}
            >
              {trendLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
