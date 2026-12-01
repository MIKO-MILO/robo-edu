import * as React from "react";
import { cn } from "@/lib/utils";

export interface AdminPageHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Main page title */
  title: React.ReactNode;
  /** Short subtitle / description */
  subtitle?: React.ReactNode;
  /** Optional node rendered at the right side (e.g. add / export button) */
  action?: React.ReactNode;
}

export function AdminPageHeader({
  title,
  subtitle,
  action,
  className,
  ...props
}: AdminPageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
      {...props}
    >
      <div className="flex flex-col gap-0.5">
        <h1 className="font-body font-extrabold text-2xl text-foreground tracking-tight leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="font-body text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0 mt-2 sm:mt-0">{action}</div>}
    </div>
  );
}
