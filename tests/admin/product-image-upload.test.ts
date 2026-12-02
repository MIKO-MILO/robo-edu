import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/src/db";
import { productImages } from "@/src/db/schema";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/src/lib/auth/session";
import { setSessionCookie } from "@/tests/stubs/next-headers";
import { FIXTURE_IDS } from "@/tests/helpers/fixtures";
import * as storage from "@/src/lib/storage/product-images";
import { POST as postProductImage } from "@/app/api/admin/products/[id]/images/route";

function asAdmin() {
  const token = createSessionToken(FIXTURE_IDS.adminUser, false);
  setSessionCookie(SESSION_COOKIE_NAME, token);
}

function makeUploadRequest(file?: File) {
  const formData = new FormData();
  if (file) {
    formData.append("file", file);
  }
  return new NextRequest(
    `http://localhost:3000/api/admin/products/${FIXTURE_IDS.product}/images`,
    {
      method: "POST",
      body: formData,
    },
  );
}

describe("POST /api/admin/products/[id]/images", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    asAdmin();
  });

  it("uploads image, sets it as primary, and demotes previous primary image", async () => {
    await db.insert(productImages).values({
      id: "img-existing-primary",
      productId: FIXTURE_IDS.product,
      variantId: null,
      imageUrl: "/api/images/product-images/existing.png",
      altText: null,
      sortOrder: 0,
      isPrimary: true,
    });

    vi.spyOn(storage, "saveProductImage").mockResolvedValue({
      key: "product-images/test/new.png",
      url: "/api/images/product-images/test/new.png",
    });

    const file = new File([new Uint8Array([137, 80, 78, 71])], "tank.png", {
      type: "image/png",
    });
    const res = await postProductImage(makeUploadRequest(file), {
      params: Promise.resolve({ id: FIXTURE_IDS.product }),
    });

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.image_url).toBe("/api/images/product-images/test/new.png");
    expect(body.data.is_primary).toBe(true);
    expect(body.data.sort_order).toBe(1);

    const [oldImg] = await db
      .select()
      .from(productImages)
      .where(eq(productImages.id, "img-existing-primary"));
    expect(oldImg.isPrimary).toBe(false);
  });

  it("returns 502 STORAGE_UPLOAD_FAILED and preserves existing primary image when MinIO fails", async () => {
    await db.insert(productImages).values({
      id: "img-keep-primary",
      productId: FIXTURE_IDS.product,
      variantId: null,
      imageUrl: "/api/images/product-images/keep.png",
      altText: null,
      sortOrder: 0,
      isPrimary: true,
    });

    vi.spyOn(storage, "saveProductImage").mockRejectedValue(
      new Error("getaddrinfo ENOTFOUND minio"),
    );

    const file = new File([new Uint8Array([1, 2, 3])], "tank.png", {
      type: "image/png",
    });
    const res = await postProductImage(makeUploadRequest(file), {
      params: Promise.resolve({ id: FIXTURE_IDS.product }),
    });

    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("STORAGE_UPLOAD_FAILED");

    const [existingImg] = await db
      .select()
      .from(productImages)
      .where(eq(productImages.id, "img-keep-primary"));
    expect(existingImg.isPrimary).toBe(true);
  });

  it("returns 422 for unsupported file types", async () => {
    const file = new File(["hello"], "notes.txt", { type: "text/plain" });
    const res = await postProductImage(makeUploadRequest(file), {
      params: Promise.resolve({ id: FIXTURE_IDS.product }),
    });

    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error.code).toBe("UNSUPPORTED_MEDIA_TYPE");
  });

  it("returns 422 for empty files", async () => {
    const file = new File([], "empty.png", { type: "image/png" });
    const res = await postProductImage(makeUploadRequest(file), {
      params: Promise.resolve({ id: FIXTURE_IDS.product }),
    });

    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error.code).toBe("INVALID_FILE_SIZE");
  });
});
