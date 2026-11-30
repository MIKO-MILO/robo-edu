"use client";

import { Bell } from "@/components/ui/icons";

export default function NotificationsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold font-heading text-foreground">Notifikasi</h2>
        <p className="text-sm font-body text-muted-foreground">
          Pemberitahuan terkait pesanan, akun, dan promo Anda.
        </p>
      </div>

      <div
        className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-xl border border-foreground/10 text-center gap-3"
        style={{ boxShadow: "0px 2px 12px rgba(0, 0, 0, 0.05)" }}
      >
        <div className="w-12 h-12 rounded-full bg-primary-100/50 flex items-center justify-center text-primary mb-1">
          <Bell className="w-6 h-6" />
        </div>
        <h3 className="font-heading font-semibold text-base text-foreground">
          Belum Ada Notifikasi
        </h3>
        <p className="font-body text-sm text-muted-foreground max-w-sm">
          Semua update transaksi dan informasi akun akan ditampilkan di halaman ini.
        </p>
      </div>
    </div>
  );
}
