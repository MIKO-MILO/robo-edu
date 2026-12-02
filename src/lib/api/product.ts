import { headers as nextHeaders } from "next/headers";
import type { Product, ProductResponse } from "@/types/product";

export type ProductQuery = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  productType?: string;
  sort?:
    | "newest"
    | "oldest"
    | "name_asc"
    | "name_desc"
    | "price_asc"
    | "price_desc";
};

export async function getProducts(
  params: ProductQuery = {},
): Promise<ProductResponse> {
  const searchParams = new URLSearchParams();

  if (params.page) {
    searchParams.set("page", String(params.page));
  }

  if (params.limit) {
    searchParams.set("limit", String(params.limit));
  }

  if (params.search) {
    searchParams.set("search", params.search);
  }

  if (params.category) {
    searchParams.set("category", params.category);
  }

  if (params.productType) {
    searchParams.set("productType", params.productType);
  }

  if (params.sort) {
    searchParams.set("sort", params.sort);
  }

  const query = searchParams.toString();

  const isServer = typeof window === "undefined";
  // On the server, prefer INTERNAL_APP_URL (Docker: http://app:3000) for
  // server-to-server fetches. Falls back to NEXT_PUBLIC_APP_URL, then
  // localhost so plain `next dev` works without any extra config.
  const rawBase = isServer
    ? (process.env.INTERNAL_APP_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")
    : "";
  // Strip trailing slash so the path concat never produces double slashes.
  const baseUrl = rawBase.replace(/\/+$/, "");

  // Forward the session cookie on server-side fetches so the API route can
  // gate member-only fields (price.member_min / price.member_max) correctly.
  let cookieHeader: string | undefined;
  if (isServer) {
    try {
      const incomingHeaders = await nextHeaders();
      cookieHeader = incomingHeaders.get("cookie") ?? undefined;
    } catch {
      // nextHeaders() throws outside a request context (e.g. during build).
      // Silently ignore — member prices will just be null.
    }
  }

  const response = await fetch(`${baseUrl}/api/product${query ? `?${query}` : ""}`, {
    method: "GET",
    cache: "no-store",
    headers: cookieHeader ? { cookie: cookieHeader } : undefined,
  });

  if (!response.ok) {
    throw new Error("Gagal mengambil produk");
  }

  return response.json();
}

/**
 * Fetch a small list of products for client-side recommendation widgets.
 *
 * Follows the client-fetch-resilience-pattern:
 * - Non-ok responses are logged as warnings, never thrown.
 * - Returns an empty array on failure so the caller can hide the section.
 */
export async function getProductRecommendations(
  limit = 8,
  sort: ProductQuery["sort"] = "newest",
): Promise<{ success: boolean; data: Product[] }> {
  try {
    const params = new URLSearchParams({ limit: String(limit), sort });
    const response = await fetch(`/api/product?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(
        `GET /api/product (recommendations) returned ${response.status}; hiding section`,
      );
      return { success: false, data: [] };
    }

    const json: ProductResponse = await response.json();
    return { success: true, data: json.data ?? [] };
  } catch {
    console.warn("GET /api/product (recommendations) failed; hiding section");
    return { success: false, data: [] };
  }
}
