"use client";

/**
 * PROTOTYPE — PrototypeSwitcher
 * Floating bottom bar untuk navigasi antar varian dashboard prototype.
 * Hanya muncul di development (NODE_ENV !== 'production').
 * Lokasi: components/admin/dashboard/prototype-switcher.tsx
 */

import React, { useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, FlaskConical } from "@/components/ui/icons";

export interface VariantMeta {
  key: string;
  name: string;
}

interface PrototypeSwitcherProps {
  variants: VariantMeta[];
  current: string;
}

export function PrototypeSwitcher({ variants, current }: PrototypeSwitcherProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (process.env.NODE_ENV === "production") return null;

  const currentIndex = variants.findIndex((v) => v.key === current);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;
  const currentMeta = variants[safeIndex];

  const navigate = useCallback(
    (direction: "prev" | "next") => {
      const total = variants.length;
      const newIndex =
        direction === "next"
          ? (safeIndex + 1) % total
          : (safeIndex - 1 + total) % total;
      const params = new URLSearchParams(searchParams.toString());
      params.set("variant", variants[newIndex].key);
      router.replace(`?${params.toString()}`);
    },
    [safeIndex, variants, searchParams, router]
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement).isContentEditable)
        return;
      if (e.key === "ArrowLeft") navigate("prev");
      if (e.key === "ArrowRight") navigate("next");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate]);

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-0 bg-[#3D2900] text-[#F3EFE4] rounded-full shadow-2xl border-2 border-[#3D2900] select-none font-body"
      style={{ boxShadow: "4px 4px 0px 0px #FFF37E" }}
    >
      {/* Prev */}
      <button
        onClick={() => navigate("prev")}
        className="flex items-center justify-center h-10 w-10 rounded-full hover:bg-white/10 transition-colors"
        aria-label="Varian sebelumnya"
        type="button"
      >
        <ChevronLeft className="size-4" />
      </button>

      {/* Label */}
      <div className="flex items-center gap-2 px-3 py-2 min-w-[180px] justify-center">
        <FlaskConical className="size-3.5 text-[#FFF37E] shrink-0" />
        <span className="text-xs font-bold text-[#FFF37E]">PROTOTYPE</span>
        <span className="text-xs text-white/60">·</span>
        <span className="text-xs font-semibold text-white">
          {currentMeta.key}
        </span>
        <span className="text-[10px] text-white/50 truncate max-w-[80px]">
          {currentMeta.name}
        </span>
      </div>

      {/* Next */}
      <button
        onClick={() => navigate("next")}
        className="flex items-center justify-center h-10 w-10 rounded-full hover:bg-white/10 transition-colors"
        aria-label="Varian berikutnya"
        type="button"
      >
        <ChevronRight className="size-4" />
      </button>

      {/* Dot indicators */}
      <div className="flex items-center gap-1.5 pr-4 pl-1">
        {variants.map((v, i) => (
          <button
            key={v.key}
            type="button"
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString());
              params.set("variant", v.key);
              router.replace(`?${params.toString()}`);
            }}
            className={`rounded-full transition-all ${
              i === safeIndex ? "size-2.5 bg-[#FFF37E]" : "size-1.5 bg-white/30 hover:bg-white/60"
            }`}
            aria-label={`Pilih varian ${v.key}`}
          />
        ))}
      </div>
    </div>
  );
}
