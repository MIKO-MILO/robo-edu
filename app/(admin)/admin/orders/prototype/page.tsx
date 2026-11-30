"use client";

/**
 * PROTOTYPE PAGE — /admin/orders/prototype
 * 3 varian style komponen admin panel pada halaman Order Detail.
 * Gunakan ?variant=A|B|C untuk berpindah.
 * Hanya tersedia di development (NODE_ENV !== 'production').
 */

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { VariantA, VariantB, VariantC } from "@/components/admin/orders/prototype-order-detail";
import { PrototypeSwitcher } from "@/components/admin/dashboard/prototype-switcher";

const VARIANTS = [
  { key: "A", name: "Soft Neo" },
  { key: "B", name: "Pastel Pop" },
  { key: "C", name: "Warm Minimal" },
];

function ProtoContent() {
  const params = useSearchParams();
  const variant = params.get("variant") ?? "A";

  if (process.env.NODE_ENV === "production") {
    return <p className="p-8 text-muted-foreground">Halaman ini tidak tersedia di production.</p>;
  }

  return (
    <>
      {variant === "A" && <VariantA />}
      {variant === "B" && <VariantB />}
      {variant === "C" && <VariantC />}
      <Suspense>
        <PrototypeSwitcher variants={VARIANTS} current={variant} />
      </Suspense>
    </>
  );
}

export default function OrderDetailPrototypePage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Memuat prototype...</div>}>
      <ProtoContent />
    </Suspense>
  );
}
