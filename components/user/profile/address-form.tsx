"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Loader2,
  MapPin,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
} from "@/components/ui/icons";
import { getSavedAddressNotes, saveAddressNotes } from "@/lib/address-notes";

export interface AddressFormData {
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  province: string;
  city: string;
  district: string;
  village: string;
  postalCode: string;
  /** RajaOngkir destination id (tingkat subdistrict) — dipakai untuk hitung ongkir. */
  destinationId: number | null;
  /** Label wilayah RajaOngkir untuk ditampilkan kembali. */
  destinationLabel: string | null;
  isPrimary: boolean;
  notes?: string;
}

const EMPTY_FORM: AddressFormData = {
  label: "",
  recipientName: "",
  phone: "",
  address: "",
  province: "",
  city: "",
  district: "",
  village: "",
  postalCode: "",
  destinationId: null,
  destinationLabel: null,
  isPrimary: false,
  notes: "",
};

interface DestinationSuggestion {
  id: number;
  label: string;
  provinceName: string;
  cityName: string;
  districtName: string;
  subdistrictName: string;
  zipCode: string;
}

interface AddressFormProps {
  open: boolean;
  onClose: () => void;
  initialData?: AddressFormData | null;
  isFirstAddress?: boolean;
  onSave: (data: AddressFormData) => Promise<void>;
}

const REGION_FIELDS: Array<{
  key: "province" | "city" | "district" | "village";
  label: string;
  placeholder: string;
}> = [
  { key: "province", label: "Provinsi", placeholder: "mis. Jawa Barat" },
  { key: "city", label: "Kota / Kabupaten", placeholder: "mis. Bandung" },
  { key: "district", label: "Kecamatan", placeholder: "mis. Coblong" },
  { key: "village", label: "Kelurahan / Desa", placeholder: "mis. Lebakgede" },
];

const FORM_CONTROL_CLASS =
  "bg-card border-border-strong focus-visible:border-ring";

export function AddressForm({
  open,
  onClose,
  initialData,
  isFirstAddress = false,
  onSave,
}: AddressFormProps) {
  const [form, setForm] = useState<AddressFormData>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Region autocomplete (RajaOngkir) state
  const [destQuery, setDestQuery] = useState("");
  const [destStatus, setDestStatus] = useState<
    "idle" | "loading" | "found" | "empty" | "error"
  >("idle");
  const [destMessage, setDestMessage] = useState("");
  const [destResults, setDestResults] = useState<DestinationSuggestion[]>([]);
  const [showDestResults, setShowDestResults] = useState(false);
  const destTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Postal-code autofill state
  const [postalStatus, setPostalStatus] = useState<
    "idle" | "loading" | "found" | "error"
  >("idle");
  const [postalMessage, setPostalMessage] = useState("");
  const [postalSuggestions, setPostalSuggestions] = useState<
    DestinationSuggestion[]
  >([]);
  const [showPostalSuggestions, setShowPostalSuggestions] = useState(false);
  const postalTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset isi form saat dialog dibuka.
  // Memakai pola React "adjust state during render" (bandingkan `open` dengan
  // render sebelumnya) sehingga tidak perlu setState di dalam useEffect —
  // menghindari lint `react-hooks/set-state-in-effect` tanpa di-disable.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setForm(
        initialData
          ? {
              ...initialData,
              notes: initialData.notes ?? getSavedAddressNotes(initialData),
            }
          : { ...EMPTY_FORM, isPrimary: isFirstAddress },
      );
      setError(null);
      setDestQuery(initialData?.destinationLabel ?? "");
      setDestStatus(initialData?.destinationLabel ? "found" : "idle");
      setDestMessage(
        initialData?.destinationLabel
          ? `Wilayah terpilih: ${initialData.destinationLabel}`
          : "",
      );
      setDestResults([]);
      setShowDestResults(false);
      setPostalStatus("idle");
      setPostalMessage("");
      setPostalSuggestions([]);
      setShowPostalSuggestions(false);
    }
  }

  function set<K extends keyof AddressFormData>(
    key: K,
    value: AddressFormData[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // ── Region search (debounced) ─────────────────────────────────────────
  function handleDestQueryChange(value: string) {
    setDestQuery(value);
    setShowDestResults(false);
    setDestResults([]);

    if (destTimeout.current) clearTimeout(destTimeout.current);

    const query = value.trim();
    if (query.length < 3) {
      setDestStatus("idle");
      setDestMessage("");
      return;
    }

    setDestStatus("loading");
    setDestMessage("");
    destTimeout.current = setTimeout(() => void searchDestinations(query), 400);
  }

  async function searchDestinations(query: string) {
    try {
      const res = await fetch(
        `/api/shipping/destinations?search=${encodeURIComponent(query)}&limit=10`,
        { cache: "no-store" },
      );
      const json: {
        success: boolean;
        message?: string;
        data?: DestinationSuggestion[];
      } = await res.json();

      if (!res.ok || !json.success) {
        setDestStatus("error");
        setDestMessage(json.message ?? "Gagal mencari wilayah.");
        return;
      }

      const data = json.data ?? [];
      if (data.length === 0) {
        setDestStatus("empty");
        setDestMessage(
          "Wilayah tidak ditemukan. Coba kata kunci lain atau isi manual.",
        );
        return;
      }

      setDestResults(data);
      setDestStatus("idle");
      setDestMessage("");
      setShowDestResults(true);
    } catch {
      setDestStatus("error");
      setDestMessage("Gagal menghubungi layanan wilayah. Isi manual.");
    }
  }

  function applyDestination(d: DestinationSuggestion) {
    setForm((prev) => ({
      ...prev,
      destinationId: d.id,
      destinationLabel: d.label,
      province: d.provinceName,
      city: d.cityName,
      district: d.districtName,
      village: d.subdistrictName,
      postalCode: d.zipCode || prev.postalCode,
    }));
    setDestQuery(d.label);
    setDestStatus("found");
    setDestMessage(`Wilayah terpilih: ${d.label}`);
    setDestResults([]);
    setShowDestResults(false);
  }

  // ── Postal-code autofill (pakai RajaOngkir) ───────────────────────────
  function handlePostalCodeChange(value: string) {
    // Hanya digit, maksimal 5 karakter
    const cleaned = value.replace(/\D/g, "").slice(0, 5);
    set("postalCode", cleaned);
    setShowPostalSuggestions(false);
    setPostalSuggestions([]);

    if (postalTimeout.current) clearTimeout(postalTimeout.current);

    if (cleaned.length < 5) {
      setPostalStatus("idle");
      setPostalMessage("");
      return;
    }

    // Debounce 400ms setelah digit ke-5
    setPostalStatus("loading");
    setPostalMessage("");
    postalTimeout.current = setTimeout(
      () => void lookupPostalCode(cleaned),
      400,
    );
  }

  async function lookupPostalCode(code: string) {
    try {
      const res = await fetch(
        `/api/shipping/destinations?search=${encodeURIComponent(code)}&limit=10`,
        { cache: "no-store" },
      );
      const json: {
        success: boolean;
        message?: string;
        data?: DestinationSuggestion[];
      } = await res.json();

      if (!res.ok || !json.success) {
        setPostalStatus("error");
        setPostalMessage(
          json.message ?? "Gagal mencari wilayah dari kode pos.",
        );
        return;
      }

      const all = json.data ?? [];
      // Prioritaskan hasil dengan kode pos yang persis sama.
      const exact = all.filter((d) => d.zipCode === code);
      const candidates = exact.length > 0 ? exact : all;

      if (candidates.length === 0) {
        setPostalStatus("error");
        setPostalMessage("Kode pos tidak ditemukan. Isi alamat manual.");
        return;
      }

      if (candidates.length === 1) {
        applyDestination(candidates[0]);
        setPostalStatus("found");
        setPostalMessage(
          `${candidates[0].subdistrictName}, ${candidates[0].districtName}, ${candidates[0].cityName}`,
        );
        return;
      }

      // Lebih dari satu wilayah dengan kode pos sama — tampilkan pilihan.
      setPostalSuggestions(candidates);
      setPostalStatus("found");
      setPostalMessage(
        `Ditemukan ${candidates.length} wilayah — pilih salah satu`,
      );
      setShowPostalSuggestions(true);
    } catch {
      setPostalStatus("error");
      setPostalMessage("Gagal menghubungi layanan wilayah. Isi manual.");
    }
  }

  // ── Submit ────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const required: (keyof AddressFormData)[] = [
      "label",
      "recipientName",
      "phone",
      "address",
      "province",
      "city",
      "district",
      "village",
      "postalCode",
    ];
    for (const field of required) {
      if (!String(form[field]).trim()) {
        setError("Semua field wajib diisi.");
        return;
      }
    }

    setIsSaving(true);
    try {
      await onSave(form);
      saveAddressNotes(form, form.notes ?? "");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan alamat.");
    } finally {
      setIsSaving(false);
    }
  }

  const isEditing = Boolean(initialData);
  const hasDestination = form.destinationId !== null;

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isSaving) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="w-[95vw] sm:max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card p-6 sm:p-7 gap-5"
      >
        <DialogHeader className="flex flex-row items-center justify-between gap-4">
          <DialogTitle className="font-heading text-xl font-bold text-foreground">
            {isEditing ? "Edit Alamat" : "Tambah Alamat Baru"}
          </DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => {
              if (!isSaving) onClose();
            }}
            aria-label="Tutup"
            className="w-9 h-9 rounded-full bg-muted/60 hover:bg-muted text-foreground shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={2.2} />
          </Button>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Label, Recipient & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Label" required>
              <Input
                placeholder="mis. Rumah, Kantor"
                value={form.label}
                maxLength={50}
                onChange={(e) => set("label", e.target.value)}
                className={FORM_CONTROL_CLASS}
              />
            </FormField>
            <FormField label="Nama Penerima" required>
              <Input
                placeholder="Nama lengkap penerima"
                value={form.recipientName}
                maxLength={150}
                onChange={(e) => set("recipientName", e.target.value)}
                className={FORM_CONTROL_CLASS}
              />
            </FormField>
            <FormField label="Nomor HP" required>
              <Input
                placeholder="mis. 08123456789"
                value={form.phone}
                maxLength={30}
                onChange={(e) => set("phone", e.target.value)}
                className={FORM_CONTROL_CLASS}
              />
            </FormField>
          </div>

          {/* Full address & Delivery notes side-by-side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Alamat Lengkap" required>
              <Textarea
                placeholder="Nama jalan, nomor rumah, RT/RW, dll."
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                rows={2}
                className={`${FORM_CONTROL_CLASS} min-h-18`}
              />
            </FormField>

            <FormField label="Catatan Pengiriman">
              <Textarea
                placeholder="Contoh: Paket harap dititipkan di Pos Security depan Lab bila tidak ada di tempat."
                value={form.notes ?? ""}
                onChange={(e) => set("notes", e.target.value)}
                rows={2}
                className={`${FORM_CONTROL_CLASS} min-h-18`}
              />
            </FormField>
          </div>

          {/* ── Cari Wilayah (autocomplete RajaOngkir) ── */}
          <FormField
            label="Cari Wilayah Pengiriman"
            hint="Ketik nama kecamatan, kelurahan, kota, atau kode pos lalu pilih hasil yang sesuai."
          >
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="mis. Lebakgede, Coblong, Bandung"
                  value={destQuery}
                  onChange={(e) => handleDestQueryChange(e.target.value)}
                  className={`${FORM_CONTROL_CLASS} pl-9 pr-9`}
                />
                {destStatus === "loading" && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {destMessage && (
                <p
                  className={`text-xs mt-1.5 flex items-center gap-1 ${
                    destStatus === "found"
                      ? "text-success"
                      : destStatus === "error" || destStatus === "empty"
                        ? "text-danger"
                        : "text-muted-foreground"
                  }`}
                >
                  {destStatus === "found" && (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {(destStatus === "error" || destStatus === "empty") && (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {destMessage}
                </p>
              )}

              {showDestResults && destResults.length > 0 && (
                <div className="mt-2 border border-border rounded-xl overflow-hidden shadow-sm bg-card">
                  <ul className="divide-y divide-border max-h-56 overflow-y-auto">
                    {destResults.map((d) => (
                      <li key={d.id}>
                        <button
                          type="button"
                          onClick={() => applyDestination(d)}
                          className="w-full text-left px-3 py-2.5 hover:bg-primary/5 transition-colors"
                        >
                          <span className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                            <span>
                              <span className="text-sm font-semibold text-foreground">
                                {d.label}
                              </span>
                              <span className="text-xs text-muted-foreground block">
                                {[
                                  d.subdistrictName,
                                  d.zipCode ? `Kode pos ${d.zipCode}` : "",
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </FormField>

          {/* ── Wilayah (terisi otomatis, tapi bisa diedit manual) ── */}
          <div className="flex flex-col gap-3">
            {/* Banner saat wilayah sudah dipilih dari pencarian */}
            {hasDestination && (
              <div className="flex items-center gap-2 text-xs text-success bg-success-bg/30 border border-success/30 rounded-xl px-3 py-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Wilayah otomatis terisi dari pencarian. Bisa diedit manual jika
                perlu.
              </div>
            )}

            {/* Kode Pos — pemicu auto-fill wilayah */}
            <FormField
              label="Kode Pos"
              required
              hint="Isi 5 digit untuk mengisi wilayah otomatis."
            >
              <div className="relative max-w-55">
                <Input
                  placeholder="mis. 40132"
                  value={form.postalCode}
                  maxLength={5}
                  inputMode="numeric"
                  onChange={(e) => handlePostalCodeChange(e.target.value)}
                  className={`pr-9 ${
                    postalStatus === "found"
                      ? "bg-card border-success focus-visible:ring-success/30"
                      : postalStatus === "error"
                        ? "bg-card border-danger focus-visible:ring-danger/30"
                        : FORM_CONTROL_CLASS
                  }`}
                />
                {postalStatus === "loading" && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-muted-foreground shrink-0" />
                )}
                {postalStatus === "found" && (
                  <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-success shrink-0" />
                )}
                {postalStatus === "error" && (
                  <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-danger shrink-0" />
                )}
              </div>

              {postalMessage && (
                <p
                  className={`text-xs flex items-center gap-1 ${
                    postalStatus === "found" ? "text-success" : "text-danger"
                  }`}
                >
                  {postalMessage}
                </p>
              )}

              {/* Dropdown pilih wilayah jika lebih dari satu */}
              {showPostalSuggestions && postalSuggestions.length > 1 && (
                <div className="border border-border rounded-xl overflow-hidden shadow-sm bg-card">
                  <p className="text-xs font-semibold text-muted-foreground px-3 pt-2.5 pb-1.5 bg-muted/40">
                    Pilih wilayah:
                  </p>
                  <ul className="divide-y divide-border max-h-48 overflow-y-auto">
                    {postalSuggestions.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => {
                            applyDestination(s);
                            setPostalMessage(
                              `${s.subdistrictName}, ${s.districtName}, ${s.cityName}`,
                            );
                            setShowPostalSuggestions(false);
                          }}
                          className="w-full text-left px-3 py-2.5 hover:bg-primary/5 transition-colors"
                        >
                          <span className="flex items-start gap-2">
                            <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                            <span>
                              <span className="text-sm font-semibold text-foreground">
                                {s.subdistrictName}
                              </span>
                              <span className="text-xs text-muted-foreground block">
                                {s.districtName} · {s.cityName} ·{" "}
                                {s.provinceName}
                              </span>
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </FormField>

            {/* Province, City, District & Village */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {REGION_FIELDS.map((field) => (
                <FormField key={field.key} label={field.label} required>
                  <Input
                    placeholder={field.placeholder}
                    value={form[field.key]}
                    maxLength={100}
                    onChange={(e) => set(field.key, e.target.value)}
                    className={FORM_CONTROL_CLASS}
                  />
                </FormField>
              ))}
            </div>
          </div>

          {/* Primary checkbox */}
          <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={form.isPrimary}
              onChange={(e) => set("isPrimary", e.target.checked)}
              className="w-4 h-4 accent-primary rounded border-border/60"
            />
            <span className="text-sm font-medium text-foreground/80">
              Jadikan sebagai alamat utama
            </span>
          </label>

          {/* Error */}
          {error && <p className="text-sm text-danger font-medium">{error}</p>}

          <DialogFooter className="pt-4 mt-1 border-t border-border/15 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-full px-5 text-muted-foreground hover:text-foreground font-semibold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSaving}
              className="rounded-full px-6 shadow-xs"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  Menyimpan...
                </>
              ) : isEditing ? (
                "Simpan Perubahan"
              ) : (
                "Tambah Alamat"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
