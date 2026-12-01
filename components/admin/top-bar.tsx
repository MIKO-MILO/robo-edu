"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Bell, Bot } from "@/components/ui/icons";
import { AdminSearchBar } from "@/components/admin/search-bar";
import { cn } from "@/lib/utils";

export interface AdminUserProps {
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

export interface AdminTopBarProps {
  user?: AdminUserProps;
  onToggleMobileSidebar?: () => void;
  className?: string;
}

export function AdminTopBar({
  user = {
    name: "Administrator",
    email: "admin@roboedu.id",
    role: "SUPERADMIN",
  },
  onToggleMobileSidebar,
  className,
}: AdminTopBarProps) {
  const roleDisplay = user?.role ? user.role.toUpperCase() : "ADMIN";

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border/20 bg-background px-4 md:px-6 font-body select-none",
        className
      )}
    >
      {/* Left: Mobile Menu Toggle & Brand */}
      <div className="flex items-center gap-3">
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="flex lg:hidden size-10 items-center justify-center rounded-xl border border-border/30 bg-card text-foreground hover:bg-muted"
            aria-label="Toggle mobile menu"
          >
            <Menu className="size-5" />
          </button>
        )}

        <Link href="/admin/dashboard" className="flex lg:hidden items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-100 font-body font-extrabold">
            <Bot className="size-5" />
          </div>
          <span className="font-body font-semibold text-sm text-foreground">
            ROBO<span className="text-primary">-EDU</span>
          </span>
        </Link>
      </div>

      {/* Right: Search + Notification + Role Badge */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Global navigation search */}
        <AdminSearchBar className="hidden sm:block" />

        {/* Notification Icon */}
        <button
          type="button"
          className="relative flex size-9 items-center justify-center rounded-xl bg-muted/40 text-foreground hover:bg-muted transition-colors"
          aria-label="Notifikasi"
        >
          <Bell className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger" />
        </button>

        {/* Role Display Badge */}
        <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-body font-semibold bg-muted text-muted-foreground select-none">
          {roleDisplay}
        </span>
      </div>
    </header>
  );
}
