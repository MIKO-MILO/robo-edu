// SERVER-ONLY — imports "next/headers". Do NOT import this file from a
// Client Component ("use client"). Use product.ts for client-safe helpers.
import { headers as nextHeaders } from "next/headers";
import type { ProductResponse } from "@/types/product";
import type { ProductQuery } from "./product";

export type { ProductQuery } from "./product";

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

  // On the server, prefer INTERNAL_APP_URL (Docker: http://app:3000) for
  // server-to-server fetches. Falls back to NEXT_PUBLIC_APP_URL, then
  // localhost so plain `next dev` works without any extra config.
  const rawBase =
    process.env.INTERNAL_APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";
  // Strip trailing slash so the path concat never produces double slashes.
  const baseUrl = rawBase.replace(/\/+$/, "");

  // Forward the session cookie on server-side fetches so the API route can
  // gate member-only fields (price.member_min / price.member_max) correctly.
  let cookieHeader: string | undefined;
  try {
    const incomingHeaders = await nextHeaders();
    cookieHeader = incomingHeaders.get("cookie") ?? undefined;
  } catch {
    // nextHeaders() throws outside a request context (e.g. during build).
    // Silently ignore — member prices will just be null.
  }

  const response = await fetch(
    `${baseUrl}/api/product${query ? `?${query}` : ""}`,
    {
      method: "GET",
      cache: "no-store",
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
    },
  );

  if (!response.ok) {
    throw new Error("Gagal mengambil produk");
  }

  return response.json();
}
