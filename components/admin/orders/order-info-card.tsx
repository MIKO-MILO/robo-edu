import * as React from "react";
import { cn } from "@/lib/utils";

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

export interface OrderInfoCardProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  className?: string;
  /** Optional 1-px top accent strip colour, e.g. "bg-primary" */
  accentColor?: string;
}

/**
 * Atom — reusable card container for order & complaint detail pages.
 * Warm-minimal: rounded-3xl, soft shadow, no border.
 */
export function OrderInfoCard({
  icon,
  title,
  children,
  className,
  accentColor,
}: OrderInfoCardProps) {
  return (
    <div
      className={cn("relative rounded-3xl bg-card overflow-hidden", className)}
      style={SOFT_SHADOW}
    >
      {/* Optional 1-px accent strip at top */}
      {accentColor && (
        <div className={cn("h-0.5 w-full", accentColor)} />
      )}

      <div className="p-5 space-y-3">
        <h2 className="font-body font-extrabold text-sm tracking-tight text-foreground flex items-center gap-2">
          <span className="text-primary">{icon}</span>
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
