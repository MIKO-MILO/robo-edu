"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Layers,
  Tag,
  Warehouse,
  ShoppingCart,
  Users,
  Award,
  Ticket,
  Star,
  MessageSquareWarning,
  FileBarChart,
  Settings,
  Phone,
  CreditCard,
  Truck,
  LayoutTemplate,
  ChevronLeft,
  ChevronRight,
  Bot,
  User,
  LogOut,
  ChevronsUpDown,
  RefreshCcw,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { UserRole } from "@/types/enums";
import type { AdminUserProps } from "./top-bar";

// ─── Nav items ────────────────────────────────────────────────────────────────

export interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
  roles?: string[];
}

const adminNavItems: NavItem[] = [
  // ── Operasional harian ──────────────────────────────────────────────
  { title: "Dashboard",         href: "/admin/dashboard",        icon: <LayoutDashboard className="size-[18px]" />, roles: ["SUPERADMIN","ADMIN","ADMIN_SALES","ADMIN_LAPORAN"] },
  { title: "Pesanan",           href: "/admin/orders",           icon: <ShoppingCart className="size-[18px]" />,   roles: ["SUPERADMIN","ADMIN","ADMIN_SALES","ADMIN_LAPORAN"] },
  { title: "Komplain",          href: "/admin/complaints",       icon: <MessageSquareWarning className="size-[18px]" />, roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  { title: "Refund",            href: "/admin/refunds",          icon: <RefreshCcw className="size-[18px]" />,     roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  { title: "Pelanggan",         href: "/admin/customers",        icon: <Users className="size-[18px]" />,          roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  { title: "Membership",        href: "/admin/membership",       icon: <Award className="size-[18px]" />,          roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  // ── Katalog & Stok ──────────────────────────────────────────────────
  { title: "Produk",            href: "/admin/products",         icon: <Package className="size-[18px]" />,        roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  { title: "Inventori",         href: "/admin/inventory",        icon: <Warehouse className="size-[18px]" />,      roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  { title: "Kategori",          href: "/admin/categories",       icon: <Layers className="size-[18px]" />,         roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  { title: "Tipe Produk",       href: "/admin/product-types",    icon: <Tag className="size-[18px]" />,            roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  // ── Marketing ───────────────────────────────────────────────────────
  { title: "Ulasan",            href: "/admin/reviews",          icon: <Star className="size-[18px]" />,           roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  { title: "Voucher",           href: "/admin/vouchers",         icon: <Ticket className="size-[18px]" />,         roles: ["SUPERADMIN","ADMIN","ADMIN_SALES"] },
  // ── Analitik & Konten ───────────────────────────────────────────────
  { title: "Laporan",           href: "/admin/reports",          icon: <FileBarChart className="size-[18px]" />,   roles: ["SUPERADMIN","ADMIN","ADMIN_LAPORAN"] },
  { title: "Landing Page",      href: "/admin/landing-page",     icon: <LayoutTemplate className="size-[18px]" />, roles: ["SUPERADMIN","ADMIN"] },
  // ── Konfigurasi ─────────────────────────────────────────────────────
  { title: "Pengaturan",        href: "/admin/settings",         icon: <Settings className="size-[18px]" />,       roles: ["SUPERADMIN","ADMIN"] },
  { title: "Pembayaran",        href: "/admin/payment-settings", icon: <CreditCard className="size-[18px]" />,     roles: ["SUPERADMIN","ADMIN"] },
  { title: "Pengiriman",        href: "/admin/shipping-settings",icon: <Truck className="size-[18px]" />,          roles: ["SUPERADMIN","ADMIN"] },
  { title: "Kontak",            href: "/admin/contact",          icon: <Phone className="size-[18px]" />,          roles: ["SUPERADMIN","ADMIN"] },
];

// ─── Props ────────────────────────────────────────────────────────────────────

export interface AdminSidebarProps {
  userRole?: string | UserRole;
  user?: AdminUserProps;
  onLogout?: () => void | Promise<void>;
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AdminSidebar({
  userRole = "ADMIN",
  user,
  onLogout,
  className,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const currentUser: AdminUserProps = React.useMemo(
    () =>
      user || {
        name: "Administrator",
        email: "admin@roboedu.id",
        role: typeof userRole === "string" ? userRole : "ADMIN",
      },
    [user, userRole],
  );

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      if (onLogout) {
        await onLogout();
      } else {
        window.location.href = "/admin/login";
      }
    } finally {
      setIsLoggingOut(false);
      setShowLogoutDialog(false);
    }
  };

  const navItems = React.useMemo(() => {
    if (!userRole) return adminNavItems;
    const r = userRole.toString().toUpperCase();
    return adminNavItems.filter(
      (item) =>
        !item.roles ||
        item.roles.length === 0 ||
        item.roles.includes(r) ||
        r === "ADMIN" ||
        r === "SUPERADMIN",
    );
  }, [userRole]);

  return (
    <>
      {/*
        Outer wrapper: sets the reserved width for layout flow.
        The sidebar card inside floats with margin, so it doesn't
        touch screen edges. We use a fixed-width wrapper and position
        the card absolutely within it so the floating effect is clean.
      */}
      <div
        className={cn(
          "relative h-screen flex-shrink-0 transition-all duration-300",
          collapsed ? "w-[72px]" : "w-[220px]",
          className,
        )}
      >
        {/* Floating card */}
        <aside
          className={cn(
            "absolute inset-y-3 left-3 flex flex-col rounded-3xl bg-card font-body select-none overflow-hidden",
            "transition-all duration-300",
            collapsed ? "w-[48px]" : "w-[196px]",
          )}
          style={{
            boxShadow: "0 2px 20px rgba(61,41,0,0.09), 0 1px 4px rgba(61,41,0,0.05)",
          }}
        >
          {/* Brand header */}
          <div
            className={cn(
              "flex items-center h-14 px-3 shrink-0 border-b border-border/10",
              collapsed ? "justify-center" : "gap-2.5",
            )}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-100">
              <Bot className="size-4" />
            </div>

            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-body font-extrabold text-sm tracking-tight text-foreground leading-tight truncate">
                  ROBO<span className="text-primary">-EDU</span>
                </p>
                <p className="text-[9px] font-semibold text-muted-foreground uppercase tracking-widest leading-tight truncate">
                  Admin Panel
                </p>
              </div>
            )}
          </div>

          {/* Nav list */}
          <nav
            className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Navigasi admin"
          >
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.title : undefined}
                  className={cn(
                    "group flex items-center gap-2.5 px-2.5 py-2 rounded-2xl text-xs font-semibold transition-all duration-150",
                    collapsed && "justify-center px-0",
                    isActive
                      ? "bg-primary text-primary-100"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {/* Icon */}
                  <span className={cn("shrink-0", isActive ? "text-primary-100" : "")}>
                    {item.icon}
                  </span>

                  {/* Label */}
                  {!collapsed && (
                    <span className="flex-1 truncate font-body leading-none">{item.title}</span>
                  )}

                  {/* Badge */}
                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 text-[10px] font-bold rounded-full shrink-0",
                        isActive ? "bg-primary-100/20 text-primary-100" : "bg-accent-yellow text-foreground",
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer: user + collapse toggle */}
          <div className="shrink-0 px-2 pb-2 pt-1 border-t border-border/10 space-y-1">
            {/* Collapse toggle */}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className={cn(
                "w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors text-xs font-body",
                collapsed && "justify-center",
              )}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="size-4 shrink-0" />
              ) : (
                <>
                  <ChevronLeft className="size-4 shrink-0" />
                  <span className="truncate">Ciutkan</span>
                </>
              )}
            </button>

            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    title={collapsed ? `${currentUser.name}` : undefined}
                    className={cn(
                      "w-full flex items-center gap-2 px-2.5 py-2 rounded-2xl bg-muted/40 hover:bg-muted/70 transition-colors text-left outline-none cursor-pointer",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    {/* Avatar */}
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary text-[10px] font-bold border border-primary-300/60">
                      {currentUser.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={currentUser.avatarUrl}
                          alt={currentUser.name}
                          className="size-full rounded-lg object-cover"
                        />
                      ) : (
                        <User className="size-3.5 text-primary" />
                      )}
                    </div>

                    {!collapsed && (
                      <>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-foreground font-body truncate leading-tight">
                            {currentUser.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground font-body truncate leading-tight">
                            {currentUser.email}
                          </p>
                        </div>
                        <ChevronsUpDown className="size-3.5 text-muted-foreground shrink-0" />
                      </>
                    )}
                  </button>
                }
              />

              <DropdownMenuContent
                side={collapsed ? "right" : "top"}
                align={collapsed ? "start" : "center"}
                sideOffset={8}
                className="w-52"
              >
                <DropdownMenuItem
                  onClick={() => setShowLogoutDialog(true)}
                  variant="destructive"
                  className="cursor-pointer gap-2"
                >
                  <LogOut className="size-4" />
                  <span>Logout / Keluar</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </aside>
      </div>

      {/* Logout dialog */}
      <ConfirmDeleteDialog
        open={showLogoutDialog}
        onOpenChange={setShowLogoutDialog}
        title="Konfirmasi Logout"
        description="Apakah Anda yakin ingin keluar dari sesi Admin Panel Robo-Edu?"
        itemName={`Akun: ${currentUser.name} (${currentUser.email})`}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
        confirmText="Ya, Logout"
        cancelText="Batal"
      />
    </>
  );
}
