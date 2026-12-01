"use client";

import * as React from "react";
import { Inbox } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const SOFT_SHADOW = {
  boxShadow: "0 1px 8px rgba(61,41,0,0.07), 0 4px 20px rgba(61,41,0,0.04)",
} as const;

// ─── Loading skeleton ──────────────────────────────────────────────────────

function SkeletonRows({ cols, rows = 5 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr key={rowIdx} className="animate-pulse">
          {Array.from({ length: cols }).map((_, colIdx) => (
            <td key={colIdx} className="px-4 py-3">
              <div className="h-4 rounded-full bg-muted" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// ─── Empty state ───────────────────────────────────────────────────────────

function EmptyState({ message }: { message: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={999}>
        <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <Inbox className="size-10 text-muted-foreground/40" />
          <p className="font-body text-sm text-muted-foreground">
            {message}
          </p>
        </div>
      </td>
    </tr>
  );
}

// ─── Main component ────────────────────────────────────────────────────────

export interface AdminTableShellProps<T = unknown> {
  /** Column definitions */
  columns: {
    key: string;
    header: React.ReactNode;
    /** Width hint, e.g. "w-12" */
    className?: string;
    /** Header cell className */
    headerClassName?: string;
  }[];
  /** Data rows */
  rows: T[];
  /** Render function for each data row. Receives the row and its 1-based display number. */
  renderRow: (row: T, displayNo: number) => React.ReactNode;
  /** Whether to prepend an auto-numbered "No." column */
  showNo?: boolean;
  /** Current page (1-indexed), used to compute the display row number */
  page?: number;
  /** Rows per page */
  pageSize?: number;
  /** Whether the table is loading */
  loading?: boolean;
  /** Number of skeleton rows to show while loading */
  skeletonRows?: number;
  /** Message shown when rows is empty and not loading */
  emptyMessage?: React.ReactNode;
  /** Footer content (e.g. pagination + count info) */
  footer?: React.ReactNode;
  /** Extra class on the outer container */
  className?: string;
}

export function AdminTableShell<T>({
  columns,
  rows,
  renderRow,
  showNo = true,
  page = 1,
  pageSize = 10,
  loading = false,
  skeletonRows = 5,
  emptyMessage = "Tidak ada data untuk ditampilkan.",
  footer,
  className,
}: AdminTableShellProps<T>) {
  const totalCols = columns.length + (showNo ? 1 : 0);
  const isEmpty = !loading && rows.length === 0;

  return (
    <div
      className={cn("rounded-3xl bg-card overflow-hidden", className)}
      style={SOFT_SHADOW}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-body">
          <thead>
            <tr className="border-b border-border/15 bg-background/60">
              {showNo && (
                <th className="w-12 px-4 py-3 text-center text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
                  No.
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "px-4 py-3 text-left text-[11px] font-bold text-muted-foreground uppercase tracking-wide",
                    col.headerClassName,
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/10">
            {loading ? (
              <SkeletonRows cols={totalCols} rows={skeletonRows} />
            ) : isEmpty ? (
              <EmptyState message={emptyMessage} />
            ) : (
              rows.map((row, idx) => {
                const displayNo = (page - 1) * pageSize + idx + 1;
                return renderRow(row, displayNo);
              })
            )}
          </tbody>
        </table>
      </div>

      {footer && (
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-t border-border/10 bg-background/40 text-xs font-body text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  );
}

// ─── Convenience row component ─────────────────────────────────────────────

/** Standard <tr> with warm-minimal hover styling */
export function AdminTableRow({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn("hover:bg-muted/20 transition-colors", className)}
      {...props}
    />
  );
}

/** Standard <td> with consistent padding */
export function AdminTableCell({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn("px-4 py-3 align-middle", className)} {...props} />;
}
