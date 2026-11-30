"use client";

/**
 * PROTOTYPE PAGE — /admin/reviews/prototype
 * Hanya tersedia di development.
 */

import React, { Suspense } from "react";
import { ReviewsPrototypePage } from "@/components/admin/reviews/prototype-reviews-page";
import { PrototypeSwitcher } from "@/components/admin/dashboard/prototype-switcher";

export default function ReviewsPrototypeRoute() {
  if (process.env.NODE_ENV === "production") {
    return <p className="p-8 text-muted-foreground">Tidak tersedia di production.</p>;
  }
  return (
    <Suspense>
      <ReviewsPrototypePage />
      <PrototypeSwitcher variants={[{ key: "A", name: "Warm Minimal" }]} current="A" />
    </Suspense>
  );
}
