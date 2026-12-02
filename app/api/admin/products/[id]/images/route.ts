import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "@/src/db";
import { products, productImages } from "@/src/db/schema";
import { requireAdmin } from "@/src/lib/auth/require-admin";
import {
  saveProductImage,
  removeProductImage,
} from "@/src/lib/storage/product-images";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

type RouteParams = { params: Promise<{ id: string }> };

function errorResponse(
  status: number,
  code: string,
  message: string,
) {
  return NextResponse.json(
    {
      success: false,
      message,
      error: { code, message },
    },
    { status },
  );
}

/**
 * POST /api/admin/products/:id/images
 * multipart/form-data dengan field "file"
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id: productId } = await params;

  // Pastikan produk ada
  const [existing] = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.id, productId))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { success: false, message: "Produk tidak ditemukan." },
      { status: 404 },
    );
  }

  // Parse multipart/form-data
  let file: File | null = null;
  try {
    const formData = await request.formData();
    const raw = formData.get("file");
    if (raw instanceof File) file = raw;
  } catch {
    return NextResponse.json(
      { success: false, message: "Gagal membaca file upload." },
      { status: 400 },
    );
  }

  if (!file) {
    return NextResponse.json(
      { success: false, message: "Field 'file' wajib diisi." },
      { status: 422 },
    );
  }

  // Validasi tipe & ukuran file
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (!allowed.includes(file.type)) {
    return errorResponse(
      422,
      "UNSUPPORTED_MEDIA_TYPE",
      "Tipe file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.",
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return errorResponse(
      422,
      "INVALID_FILE_SIZE",
      "Ukuran gambar harus antara 1 byte hingga 5 MB.",
    );
  }

  // 1. Upload ke MinIO terlebih dahulu sebelum mengubah DB agar data tetap konsisten
  let uploadedUrl: string;
  try {
    const uploaded = await saveProductImage(productId, file);
    uploadedUrl = uploaded.url;
  } catch (err) {
    console.error("[POST /api/admin/products/:id/images] MinIO upload failed:", err);
    return errorResponse(
      502,
      "STORAGE_UPLOAD_FAILED",
      "Gagal mengunggah gambar ke storage. Pastikan layanan penyimpanan aktif.",
    );
  }

  // 2. Simpan metadata ke DB secara atomik; hapus object MinIO jika transaksi DB gagal
  const imageId = randomUUID();
  try {
    await db.transaction(async (tx) => {
      const [countResult] = await tx
        .select({ count: sql<number>`COUNT(*)` })
        .from(productImages)
        .where(eq(productImages.productId, productId));

      const existingCount = Number(countResult?.count ?? 0);

      if (existingCount > 0) {
        await tx
          .update(productImages)
          .set({ isPrimary: false, updatedAt: new Date() })
          .where(eq(productImages.productId, productId));
      }

      const [maxOrder] = await tx
        .select({ maxOrder: sql<number>`COALESCE(MAX(${productImages.sortOrder}), -1)` })
        .from(productImages)
        .where(eq(productImages.productId, productId));

      const nextSortOrder = Number(maxOrder?.maxOrder ?? -1) + 1;

      await tx.insert(productImages).values({
        id: imageId,
        productId,
        variantId: null,
        imageUrl: uploadedUrl,
        altText: null,
        sortOrder: nextSortOrder,
        isPrimary: true,
      });
    });
  } catch (err) {
    console.error("[POST /api/admin/products/:id/images] DB transaction failed:", err);
    await removeProductImage(uploadedUrl);
    return errorResponse(
      500,
      "INTERNAL_SERVER_ERROR",
      "Gagal menyimpan data gambar ke database.",
    );
  }

  const [created] = await db
    .select()
    .from(productImages)
    .where(eq(productImages.id, imageId));

  return NextResponse.json(
    {
      success: true,
      data: {
        id: created.id,
        product_id: created.productId,
        variant_id: created.variantId ?? null,
        image_url: created.imageUrl,
        alt_text: created.altText ?? null,
        sort_order: created.sortOrder,
        is_primary: created.isPrimary,
        created_at: created.createdAt,
        updated_at: created.updatedAt,
      },
    },
    { status: 201 },
  );
}
