"use client";

import { cn } from "@/lib/utils";

export interface ShippingOption {
  /** Maps to ShippingProvider.id from types/order.ts */
  provider_id: string;
  provider_name: string;
  /** Maps to Shipment.service */
  service: string;
  service_label: string;
  badge?: string;
  badge_variant?: "green" | "yellow" | "blue";
  estimate: string;
  cost: number;
  note?: string;
  /**
   * `false` = kurir tidak melayani rute ini (tidak ada harga dari RajaOngkir).
   * Kartu tetap tampil agar sama dengan daftar kurir admin, tapi tidak bisa
   * dipilih. Default (undefined) dianggap tersedia.
   */
  available?: boolean;
}

interface CheckoutShippingOptionProps {
  option: ShippingOption;
  isSelected: boolean;
  onSelect: (option: ShippingOption) => void;
}

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * CheckoutShippingOption
 * Radio card pilihan layanan kurir pengiriman.
 * Data provider dari GET /shipping-providers (types/order.ts ShippingProvider).
 * Field `service` langsung dipakai sebagai shipping_service di POST /orders body.
 */
export function CheckoutShippingOption({
  option,
  isSelected,
  onSelect,
}: CheckoutShippingOptionProps) {
  const disabled = option.available === false;
  const badgeBg =
    option.badge_variant === "yellow"
      ? "bg-accent-yellow"
      : option.badge_variant === "blue"
        ? "bg-accent-soft-blue"
        : "bg-accent-green";

  return (
    <label
      className={cn(
        "relative flex items-center justify-between p-4 rounded-xl transition-all shadow-xs",
        disabled
          ? "bg-muted/20 opacity-60 cursor-not-allowed"
          : isSelected
            ? "bg-accent-soft-blue/30 ring-1 ring-primary cursor-pointer"
            : "bg-card hover:bg-muted/30 cursor-pointer",
      )}
    >
      <div className="flex items-center gap-3.5">
        {/* Radio input (accessible, hidden visually but functional) */}
        <input
          type="radio"
          name="shipping"
          value={option.service}
          checked={isSelected}
          disabled={disabled}
          onChange={() => onSelect(option)}
          className="w-5 h-5 text-primary focus:ring-ring accent-primary cursor-pointer disabled:cursor-not-allowed"
        />
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-heading font-bold text-sm text-foreground">
              {option.provider_name} — {option.service_label}
            </span>
            {option.badge && !disabled && (
              <span
                className={cn(
                  "px-2 py-0.5 text-[10px] font-black rounded-full shadow-xs",
                  badgeBg,
                )}
              >
                {option.badge}
              </span>
            )}
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground mt-0.5">
            {disabled ? (
              <span>Tidak tersedia untuk alamat ini</span>
            ) : (
              <>
                Estimasi tiba:{" "}
                <strong className="text-foreground">{option.estimate}</strong>
                {option.note && ` · ${option.note}`}
              </>
            )}
          </p>
        </div>
      </div>

      {/* Price + sub-note */}
      <div className="text-right shrink-0">
        <span
          className={cn(
            "font-heading font-extrabold text-base",
            disabled ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {disabled ? "—" : formatIDR(option.cost)}
        </span>
        {!disabled && option.cost === 0 && (
          <span className="block text-[10px] text-emerald-700 font-bold">
            GRATIS
          </span>
        )}
      </div>
    </label>
  );
}
