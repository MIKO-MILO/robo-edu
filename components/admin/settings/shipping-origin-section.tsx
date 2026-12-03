"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/admin/use-toast";
import { settingsService } from "@/lib/api/services/settings.service";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
} from "@/components/ui/icons";

interface DestinationSuggestion {
  id: number;
  label: string;
  zipCode: string;
}

interface ShippingOriginSectionProps {
  initialOriginId: number | null;
  initialOriginLabel: string;
}

/**
 * Set lokasi asal pengiriman (gudang).
 *
 * Subdistrict id RajaOngkir yang dipilih dipakai sebagai `origin` saat
 * menghitung ongkir di checkout. Disimpan ke settings (`shipping_origin_id` dan
 * `shipping_origin_label`) via PATCH /api/admin/settings.
 */
export function ShippingOriginSection({
  initialOriginId,
  initialOriginLabel,
}: ShippingOriginSectionProps) {
  const [originId, setOriginId] = useState<number | null>(initialOriginId);
  const [originLabel, setOriginLabel] = useState(initialOriginLabel);
  const [query, setQuery] = useState(initialOriginLabel);
  const [results, setResults] = useState<DestinationSuggestion[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [status, setStatus] = useState<"idle" | "searching" | "error">("idle");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleQueryChange(value: string) {
    setQuery(value);
    setShowResults(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const search = value.trim();
    if (search.length < 3) {
      setResults([]);
      setStatus("idle");
      setMessage("");
      return;
    }

    setStatus("searching");
    debounceRef.current = setTimeout(() => {
      void runSearch(search);
    }, 400);
  }

  async function runSearch(search: string) {
    try {
      const res = await fetch(
        `/api/shipping/destinations?search=${encodeURIComponent(search)}&limit=10`,
        { cache: "no-store" },
      );
      const json: {
        success: boolean;
        message?: string;
        data?: DestinationSuggestion[];
      } = await res.json();

      if (!res.ok || !json.success) {
        setStatus("error");
        setMessage(json.message ?? "Gagal mencari wilayah.");
        setResults([]);
        return;
      }

      const data = json.data ?? [];
      setResults(data);
      setStatus("idle");
      setMessage(data.length === 0 ? "Wilayah tidak ditemukan." : "");
      setShowResults(data.length > 0);
    } catch {
      setStatus("error");
      setMessage("Gagal mencari wilayah. Coba lagi.");
      setResults([]);
    }
  }

  function handleSelect(item: DestinationSuggestion) {
    setOriginId(item.id);
    setOriginLabel(item.label);
    setQuery(item.label);
    setResults([]);
    setShowResults(false);
    setStatus("idle");
    setMessage("");
  }

  async function handleSave() {
    if (originId === null) {
      toast.error("Pilih wilayah asal pengiriman terlebih dahulu.");
      return;
    }
    setIsSaving(true);
    try {
      await settingsService.patchSettings({
        shipping_origin_id: originId,
        shipping_origin_label: originLabel,
      });
      toast.success("Lokasi asal pengiriman berhasil disimpan.");
    } catch {
      toast.error("Gagal menyimpan lokasi asal. Coba lagi.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm divide-y divide-border">
      {/* Header */}
      <div className="p-6">
        <h2 className="text-xl font-body font-extrabold text-foreground mb-1">
          Lokasi Asal Pengiriman
        </h2>
        <p className="text-sm text-muted-foreground">
          Wilayah gudang tempat paket dikirim. Dipakai sebagai titik asal saat
          menghitung ongkir.
        </p>
      </div>

      {/* Content */}
      <div className="p-6 space-y-3">
        <label
          htmlFor="origin-search"
          className="text-xs font-bold text-foreground uppercase tracking-wide"
        >
          Cari wilayah (kecamatan/kota) atau kode pos
        </label>

        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            id="origin-search"
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="mis. Coblong, Bandung"
            autoComplete="off"
            className="w-full h-11 rounded-lg border border-border bg-background pl-9 pr-10 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {status === "searching" && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
          )}
          {status === "error" && (
            <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-destructive" />
          )}
        </div>

        {message && (
          <p
            className={
              status === "error"
                ? "text-xs text-destructive"
                : "text-xs text-muted-foreground"
            }
          >
            {message}
          </p>
        )}

        {/* Dropdown hasil pencarian */}
        {showResults && results.length > 0 && (
          <ul className="border border-border rounded-lg overflow-hidden divide-y divide-border max-h-64 overflow-y-auto">
            {results.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="w-full text-left px-4 py-2.5 hover:bg-muted/40 transition-colors"
                >
                  <span className="block text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                  {item.zipCode && (
                    <span className="block text-xs text-muted-foreground">
                      Kode pos {item.zipCode}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Ringkasan pilihan */}
        <div className="flex items-center gap-2 text-sm">
          {originId !== null ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-foreground">
                Asal terpilih: <strong>{originLabel}</strong>
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-muted-foreground">
                Belum ada lokasi asal yang diatur.
              </span>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 flex justify-end bg-muted/20">
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={isSaving || originId === null}
          className="font-bold px-6"
        >
          {isSaving ? "Menyimpan..." : "Simpan Lokasi Asal"}
        </Button>
      </div>
    </div>
  );
}
