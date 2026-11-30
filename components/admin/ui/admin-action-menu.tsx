"use client";

import * as React from "react";
import { MoreHorizontal } from "@/components/ui/icons";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface ActionMenuItem {
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  variant?: "default" | "destructive";
  disabled?: boolean;
}

export interface AdminActionMenuProps {
  items: ActionMenuItem[];
  /** Side the popover opens from; default "bottom" */
  side?: "bottom" | "top" | "left" | "right";
  /** Alignment; default "end" */
  align?: "start" | "center" | "end";
  /** Additional class on the trigger button */
  triggerClassName?: string;
  /** aria-label for the trigger button */
  triggerLabel?: string;
}

export function AdminActionMenu({
  items,
  side = "bottom",
  align = "end",
  triggerClassName,
  triggerLabel = "Aksi",
}: AdminActionMenuProps) {
  const defaultItems = items.filter((i) => i.variant !== "destructive");
  const destructiveItems = items.filter((i) => i.variant === "destructive");
  const hasSeparator = defaultItems.length > 0 && destructiveItems.length > 0;

  return (
    <DropdownMenu>
      {/* Base UI: use render= prop instead of asChild */}
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label={triggerLabel}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-xl border border-border/30 bg-card text-foreground transition-all hover:bg-muted focus:outline-none",
              triggerClassName
            )}
          >
            <MoreHorizontal className="size-4" />
          </button>
        }
      />

      <DropdownMenuContent side={side} align={align}>
        {/* Section label — plain div, not DropdownMenuLabel (requires Menu.Group parent) */}
        <div className="px-3 py-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide select-none">
          Aksi
        </div>

        {defaultItems.map((item) => (
          <DropdownMenuItem
            key={item.label}
            onSelect={item.onSelect}
            disabled={item.disabled}
          >
            {item.icon && (
              <span className="[&_svg]:size-4 shrink-0">{item.icon}</span>
            )}
            {item.label}
          </DropdownMenuItem>
        ))}

        {hasSeparator && <DropdownMenuSeparator />}

        {destructiveItems.map((item) => (
          <DropdownMenuItem
            key={item.label}
            variant="destructive"
            onSelect={item.onSelect}
            disabled={item.disabled}
          >
            {item.icon && (
              <span className="[&_svg]:size-4 shrink-0">{item.icon}</span>
            )}
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
