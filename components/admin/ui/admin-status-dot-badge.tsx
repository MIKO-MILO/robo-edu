import * as React from "react";
import { cn } from "@/lib/utils";
import type {
  ProductStatus,
  OrderStatus,
  PaymentStatus,
  MembershipStatus,
  ReviewStatus,
  ComplaintStatus,
  ShipmentStatus,
  EmailLogStatus,
} from "@/types/enums";

export type DotBadgeStatus =
  | ProductStatus
  | OrderStatus
  | PaymentStatus
  | MembershipStatus
  | ReviewStatus
  | ComplaintStatus
  | ShipmentStatus
  | EmailLogStatus
  | (string & {});

// ─── Status config map ─────────────────────────────────────────────────────

interface DotConfig {
  label: string;
  dot: string;      // Tailwind bg class for the dot
  text: string;     // Tailwind text color
  bg: string;       // Tailwind bg class for the pill background
}

const statusConfig: Record<string, DotConfig> = {
  // ProductStatus
  ACTIVE:        { label: "Aktif",             dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#4C684E]/10"  },
  DRAFT:         { label: "Draft",             dot: "bg-[#736D39]",   text: "text-[#736D39]",   bg: "bg-[#FFF37E]/60"  },
  INACTIVE:      { label: "Nonaktif",          dot: "bg-muted-foreground", text: "text-muted-foreground", bg: "bg-muted" },
  OUT_OF_STOCK:  { label: "Stok Habis",        dot: "bg-[#7A2E22]",   text: "text-[#7A2E22]",   bg: "bg-[#FFAFA3]/30"  },

  // OrderStatus
  PENDING:       { label: "Menunggu",          dot: "bg-[#736D39]",   text: "text-[#736D39]",   bg: "bg-[#FFF37E]/60"  },
  PAID:          { label: "Dibayar",           dot: "bg-[#406173]",   text: "text-[#406173]",   bg: "bg-[#8ED8FF]/30"  },
  PROCESSING:    { label: "Diproses",          dot: "bg-purple-600",  text: "text-purple-700",  bg: "bg-purple-100"    },
  SHIPPED:       { label: "Dikirim",           dot: "bg-sky-600",     text: "text-sky-700",     bg: "bg-sky-100"       },
  DELIVERED:     { label: "Terkirim",          dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#A9E8AE]/30"  },
  COMPLETED:     { label: "Selesai",           dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#A9E8AE]/30"  },
  CANCELLED:     { label: "Dibatalkan",        dot: "bg-[#7A2E22]",   text: "text-[#7A2E22]",   bg: "bg-[#FFAFA3]/30"  },
  REFUNDED:      { label: "Di-Refund",         dot: "bg-amber-600",   text: "text-amber-700",   bg: "bg-amber-100"     },
  FAILED:        { label: "Gagal",             dot: "bg-[#7A2E22]",   text: "text-[#7A2E22]",   bg: "bg-[#FFAFA3]/30"  },
  EXPIRED:       { label: "Kedaluwarsa",       dot: "bg-muted-foreground", text: "text-muted-foreground", bg: "bg-muted" },

  // MembershipStatus
  MEMBER:        { label: "Member Plus",       dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#A9E8AE]/30"  },
  NOT_MEMBER:    { label: "Standar",           dot: "bg-muted-foreground", text: "text-muted-foreground", bg: "bg-muted" },

  // Legacy ResellerStatus
  NOT_RESELLER:  { label: "Bukan Reseller",    dot: "bg-muted-foreground", text: "text-muted-foreground", bg: "bg-muted" },
  APPROVED:      { label: "Approved",          dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#A9E8AE]/30"  },
  REJECTED:      { label: "Ditolak",           dot: "bg-[#7A2E22]",   text: "text-[#7A2E22]",   bg: "bg-[#FFAFA3]/30"  },

  // ReviewStatus
  PUBLISHED:     { label: "Diterbitkan",       dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#4C684E]/10"  },
  HIDDEN:        { label: "Disembunyikan",     dot: "bg-muted-foreground", text: "text-muted-foreground", bg: "bg-muted" },

  // ComplaintStatus
  OPEN:          { label: "Terbuka",           dot: "bg-[#7A2E22]",   text: "text-[#7A2E22]",   bg: "bg-[#FFAFA3]/30"  },
  IN_REVIEW:     { label: "Ditinjau",          dot: "bg-[#736D39]",   text: "text-[#736D39]",   bg: "bg-[#FFF37E]/60"  },
  RESOLVED:      { label: "Terselesaikan",     dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#A9E8AE]/30"  },

  // ShipmentStatus
  PACKED:        { label: "Dikemas",           dot: "bg-[#406173]",   text: "text-[#406173]",   bg: "bg-[#8ED8FF]/30"  },
  PICKED_UP:     { label: "Di-Pick Up",        dot: "bg-purple-600",  text: "text-purple-700",  bg: "bg-purple-100"    },
  IN_TRANSIT:    { label: "Dalam Perjalanan",  dot: "bg-sky-600",     text: "text-sky-700",     bg: "bg-sky-100"       },

  // EmailLogStatus
  SENT:          { label: "Terkirim",          dot: "bg-[#4C684E]",   text: "text-[#4C684E]",   bg: "bg-[#A9E8AE]/30"  },
};

// ─── Component ────────────────────────────────────────────────────────────

export interface AdminStatusDotBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: DotBadgeStatus;
  /** Override the auto-resolved label */
  customLabel?: string;
  /** Badge size; default "md" */
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<"sm" | "md" | "lg", string> = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-0.5 text-[11px]",
  lg: "px-3 py-1 text-xs",
};

export function AdminStatusDotBadge({
  status,
  customLabel,
  size = "md",
  className,
  ...props
}: AdminStatusDotBadgeProps) {
  const config = statusConfig[status] ?? {
    label: customLabel ?? status,
    dot: "bg-muted-foreground",
    text: "text-muted-foreground",
    bg: "bg-muted",
  };

  const label = customLabel ?? config.label;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-body font-bold select-none whitespace-nowrap",
        config.bg,
        config.text,
        sizeClasses[size],
        className
      )}
      {...props}
    >
      <span className={cn("size-1.5 rounded-full shrink-0", config.dot)} />
      {label}
    </span>
  );
}
