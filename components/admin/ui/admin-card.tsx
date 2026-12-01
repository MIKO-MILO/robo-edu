"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

export interface AdminCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Optional card title shown at the top-left */
  title?: React.ReactNode;
  /** Optional subtitle / description below the title */
  description?: React.ReactNode;
  /** Optional node rendered at the top-right (e.g. an action button) */
  action?: React.ReactNode;
  /** Add a border around the card (off by default — shadow alone provides depth) */
  withBorder?: boolean;
  /** Override the inline shadow entirely */
  shadowStyle?: React.CSSProperties;
}

export function AdminCard({
  title,
  description,
  action,
  withBorder = false,
  shadowStyle,
  className,
  style,
  children,
  ...props
}: AdminCardProps) {
  const hasHeader = title || description || action;

  return (
    <div
      className={cn(
        "rounded-3xl bg-card",
        withBorder && "border border-border/20",
        className
      )}
      style={{ ...(shadowStyle ?? SOFT_SHADOW), ...style }}
      {...props}
    >
      {hasHeader && (
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-0">
          <div className="flex flex-col gap-0.5">
            {title && (
              <h3 className="font-body font-extrabold text-sm text-foreground tracking-tight leading-snug">
                {title}
              </h3>
            )}
            {description && (
              <p className="font-body text-xs text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

/** Pre-built padded body section for use inside AdminCard */
export function AdminCardBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5", className)} {...props} />;
}
