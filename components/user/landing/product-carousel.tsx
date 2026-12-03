"use client";

import { PASTEL_VARIANTS } from "@/components/ui/filter-button";
import { WishlistAwareProductCard } from "@/components/user/wishlist/wishlist-aware-product-card";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface CarouselProductItem {
  /** ID asli produk dari database (UUID) — dipakai untuk add-to-cart & wishlist. */
  id: string;
  name: string;
  category?: string;
  price: string;
  /** Harga mentah (number, Rupiah) — dipakai untuk wishlist. */
  priceRaw?: number;
  /** Harga member terformat (mis. "Rp40.000") — ditampilkan dengan badge "Harga Member". */
  memberPrice?: string;
  /** Rating rata-rata produk (0–5). */
  rating?: number;
  /** Teks jumlah ulasan (mis. "12 ulasan"). */
  reviewCount?: string;
  image: string;
  /** Slug produk — dipakai untuk link ke halaman detail. */
  slug?: string;
  /** Produk tanpa stok aktif. */
  outOfStock?: boolean;
}

interface ProductGridProps {
  products?: CarouselProductItem[];
}

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * ProductGrid — renders landing page product showcase using the same
 * WishlistAwareProductCard component used in the catalog page.
 * No duplicated card code — single source of truth in components/ui/product-card.tsx.
 *
 * Hanya produk asli dari database yang dirender. Kartu placeholder dengan ID
 * dummy sengaja tidak dipakai lagi: tombol "tambah ke keranjang"-nya akan
 * mengirim `productId` yang tidak ada di DB sehingga backend membalas
 * "Produk belum memiliki varian harga".
 */
export default function ProductGrid({ products = [] }: ProductGridProps) {
  if (products.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product, index) => (
        <WishlistAwareProductCard
          key={product.id}
          id={product.id}
          slug={product.slug}
          name={product.name}
          price={product.price}
          priceRaw={product.priceRaw}
          memberPrice={product.memberPrice}
          rating={product.rating}
          reviewCount={product.reviewCount}
          imageUrl={product.image}
          outOfStock={product.outOfStock}
          bgColorClass={PASTEL_VARIANTS[index % PASTEL_VARIANTS.length]}
        />
      ))}
    </div>
  );
}
