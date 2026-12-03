import { ShippingSection } from "@/components/admin/settings/shipping-section";
import { ShippingOriginSection } from "@/components/admin/settings/shipping-origin-section";
import { getSetting } from "@/src/lib/services/settings-service";

export const metadata = {
  title: "Pengiriman | Admin",
};

export default async function AdminShippingSettingsPage() {
  const rawOriginId = await getSetting("shipping_origin_id");
  const parsedOriginId = rawOriginId ? Number(rawOriginId) : NaN;
  const originId =
    Number.isInteger(parsedOriginId) && parsedOriginId > 0
      ? parsedOriginId
      : null;
  const originLabel = (await getSetting("shipping_origin_label")) ?? "";

  return (
    <div className="space-y-6 pb-10">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-body font-extrabold text-foreground tracking-tight">
          Pengiriman
        </h1>
        <p className="text-sm text-muted-foreground mt-1 font-medium">
          Atur lokasi asal pengiriman dan daftar kurir untuk perhitungan ongkir.
        </p>
      </div>

      {/* Content */}
      <ShippingOriginSection
        initialOriginId={originId}
        initialOriginLabel={originLabel}
      />
      <ShippingSection />
    </div>
  );
}
