import { asc } from "drizzle-orm";
import { db } from "@/src/db";
import { shippingProviders } from "@/src/db/schema";
import { Badge } from "@/components/ui/badge";
import { Truck, CheckCircle2 } from "@/components/ui/icons";

/**
 * Daftar kurir (shipping providers) — read-only.
 *
 * Server component: membaca langsung dari DB (tanpa API route / client fetch).
 * Otorisasi admin sudah dijamin oleh layout `/admin` (redirect ke login bila
 * bukan admin), jadi komponen ini tidak perlu guard tambahan.
 */
export async function ShippingSection() {
  const providers = await db
    .select({
      id: shippingProviders.id,
      name: shippingProviders.name,
      code: shippingProviders.code,
      isActive: shippingProviders.isActive,
    })
    .from(shippingProviders)
    .orderBy(asc(shippingProviders.name));

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm divide-y divide-border">
      {/* Header */}
      <div className="p-6">
        <h2 className="text-xl font-body font-extrabold text-foreground mb-1">
          Daftar Kurir
        </h2>
        <p className="text-sm text-muted-foreground">
          Kurir pengiriman yang tersedia untuk perhitungan ongkir.
        </p>
      </div>

      {/* Courier list */}
      <div className="p-6">
        {providers.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Truck className="size-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium">Belum ada kurir terdaftar.</p>
          </div>
        ) : (
          <div className="border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 font-bold border-b border-border">
                  <tr>
                    <th className="px-5 py-4">Nama Kurir</th>
                    <th className="px-5 py-4">Kode</th>
                    <th className="px-5 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {providers.map((provider) => (
                    <tr
                      key={provider.id}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-5 py-4 font-semibold text-foreground text-base">
                        {provider.name}
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs uppercase text-muted-foreground">
                          {provider.code ?? "-"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {provider.isActive ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 gap-1.5">
                            <CheckCircle2 className="size-3" />
                            Aktif
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-muted-foreground bg-muted/30"
                          >
                            Nonaktif
                          </Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
