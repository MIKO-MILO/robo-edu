"use client";

import React from "react";
import {
  Star,
  Trash2,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Calendar,
  Eye,
  EyeOff,
  Pencil,
  Bookmark,
  BookmarkCheck,
} from "@/components/ui/icons";
import { useRouter } from "next/navigation";
import { DataTable, type ColumnDef, type DataTableFilter } from "@/components/admin/data-table";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";
import {
  AdminStatCard,
  AdminStatusDotBadge,
  AdminActionMenu,
} from "@/components/admin/ui";
import {
  useLandingFeaturedReviews,
  useAddFeaturedReview,
  useRemoveFeaturedReview,
} from "@/hooks/admin/landing-config/use-landing-featured";
import type { Review } from "@/types/review";

export interface AdminReviewRow extends Review {
  product_name: string;
  user_name: string;
  user_email?: string;
}

export interface ReviewStats {
  totalReviews: number;
  visibleReviews: number;
  hiddenReviews: number;
  averageRating: number;
}

export function getReviewStats(reviews: AdminReviewRow[]): ReviewStats {
  const totalReviews = reviews.length;
  const visibleReviews = reviews.filter((r) => r.status === "PUBLISHED").length;
  const hiddenReviews = reviews.filter((r) => r.status === "HIDDEN").length;

  const sumRating = reviews.reduce((acc, curr) => acc + curr.rating, 0);
  const averageRating = totalReviews > 0 ? Number((sumRating / totalReviews).toFixed(1)) : 0;

  return { totalReviews, visibleReviews, hiddenReviews, averageRating };
}

export const MOCK_ADMIN_REVIEWS: AdminReviewRow[] = [
  {
    id: "rev-101",
    order_item_id: "ord-item-01",
    user_id: "usr-01",
    user_name: "Budi Santoso",
    user_email: "budi.santoso@example.com",
    product_id: "prod-01",
    product_name: "Robotics Starter Kit Deluxe v2",
    rating: 5,
    comment: "Produk sangat luar biasa! Anak saya sangat senang merakit komponen robotik ini. Instruksi perakitan sangat jelas dan mudah dipahami oleh pemula.",
    status: "PUBLISHED",
    created_at: "2026-09-18T08:15:00Z",
    updated_at: "2026-09-18T08:15:00Z",
  },
  {
    id: "rev-102",
    order_item_id: "ord-item-02",
    user_id: "usr-02",
    user_name: "Siti Rahmawati",
    user_email: "siti.rahma@example.com",
    product_id: "prod-02",
    product_name: "Sensor Kit Arduino Complete Pack",
    rating: 1,
    comment: "Kecewa sekali, dus dalam keadaan penyok dan salah satu modul sensor gyro tidak terdeteksi saat dihubungkan ke mikrokontroler.",
    status: "PUBLISHED",
    created_at: "2026-09-17T14:30:00Z",
    updated_at: "2026-09-17T14:30:00Z",
  },
];

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return dateStr;
  }
}

export function ReviewStatsCards({ stats }: { stats: ReviewStats }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <AdminStatCard
        variant="blue"
        label="Total Review"
        value={stats.totalReviews}
        icon={<MessageSquare className="size-5" />}
      />
      <AdminStatCard
        variant="yellow"
        label="Rata-rata Rating"
        value={`${stats.averageRating} / 5.0`}
        icon={<Star className="size-5 fill-amber-400" />}
      />
      <AdminStatCard
        variant="green"
        label="Tampil (Visible)"
        value={stats.visibleReviews}
        icon={<CheckCircle2 className="size-5" />}
      />
      <AdminStatCard
        variant="peach"
        label="Disembunyikan (Hidden)"
        value={stats.hiddenReviews}
        icon={<XCircle className="size-5" />}
      />
    </div>
  );
}

export interface ReviewTableProps {
  data: AdminReviewRow[];
  isLoading?: boolean;
  onDeleteReview: (review: AdminReviewRow) => void;
  onToggleStatus?: (review: AdminReviewRow) => Promise<void>;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filters?: DataTableFilter[];
  toolbarActions?: React.ReactNode;
  page?: number;
  pageSize?: number;
}

export function ReviewTable({
  data,
  isLoading = false,
  onDeleteReview,
  onToggleStatus,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  toolbarActions,
  page = 1,
  pageSize = 20,
}: ReviewTableProps) {
  const router = useRouter();

  // ── Featured reviews state ────────────────────────────────────────────
  const { data: featuredEntries } = useLandingFeaturedReviews();
  const addFeatured    = useAddFeaturedReview();
  const removeFeatured = useRemoveFeaturedReview();

  // Map review_id → entry id for quick lookup
  const featuredByReviewId = React.useMemo(() => {
    const map = new Map<string, string>();
    featuredEntries?.forEach((e) => map.set(e.review_id, e.id));
    return map;
  }, [featuredEntries]);

  const handleToggleFeatured = (review: AdminReviewRow) => {
    const entryId = featuredByReviewId.get(review.id);
    if (entryId) {
      removeFeatured.mutate(entryId);
    } else {
      addFeatured.mutate(review.id);
    }
  };

  const columns: ColumnDef<AdminReviewRow>[] = [
    {
      key: "no",
      header: "No.",
      headerClassName: "w-12 text-center",
      className: "w-12 text-center text-xs text-muted-foreground font-mono",
      cell: (_row, idx) => (page - 1) * pageSize + idx + 1,
    },
    {
      key: "product_name",
      header: "Produk",
      sortable: true,
      cell: (row) => (
        <div className="flex flex-col max-w-[220px]">
          <span className="font-bold text-foreground truncate" title={row.product_name}>
            {row.product_name}
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            ID: {row.product_id}
          </span>
        </div>
      ),
    },
    {
      key: "user_name",
      header: "Customer",
      sortable: true,
      cell: (row) => (
        <div className="flex flex-col max-w-[180px]">
          <span className="font-semibold text-foreground truncate" title={row.user_name}>
            {row.user_name}
          </span>
          {row.user_email && (
            <span className="text-[10px] text-muted-foreground truncate" title={row.user_email}>
              {row.user_email}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      sortable: true,
      cell: (row) => (
        <div className="flex flex-col">
          <StarRating
            rating={row.rating}
            variant="full"
            size="sm"
            showScore={true}
            showCount={false}
          />
        </div>
      ),
    },
    {
      key: "comment",
      header: "Komentar",
      cell: (row) => {
        const commentText = row.comment || "(Tidak ada komentar)";
        return (
          <div className="max-w-[280px] md:max-w-[340px]">
            <p className="text-xs text-foreground leading-relaxed line-clamp-1">
              {commentText}
            </p>
          </div>
        );
      },
    },
    {
      key: "created_at",
      header: "Tanggal",
      sortable: true,
      cell: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
          <Calendar className="size-3.5 shrink-0" />
          <span>{formatDate(row.created_at)}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <AdminStatusDotBadge
          status={row.status}
          customLabel={row.status === "PUBLISHED" ? "Tampil" : "Disembunyikan"}
          size="md"
        />
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      headerClassName: "text-right",
      className: "text-right",
      cell: (row) => {
        const isFeatured = featuredByReviewId.has(row.id);
        const isPending =
          (addFeatured.isPending && addFeatured.variables === row.id) ||
          (removeFeatured.isPending && removeFeatured.variables === featuredByReviewId.get(row.id));

        return (
          <div className="flex items-center justify-end gap-1.5">
            {/* Standalone Detail Button */}
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => router.push(`/admin/reviews/${row.id}`)}
              className="rounded-xl px-2.5 py-1 text-xs gap-1 font-body"
              title="Lihat Detail"
            >
              <Eye className="size-3.5" />
              <span>Detail</span>
            </Button>

            {/* AdminActionMenu */}
            <AdminActionMenu
              items={[
                {
                  label: "Edit Ulasan",
                  icon: <Pencil className="size-3.5" />,
                  onSelect: () => router.push(`/admin/reviews/${row.id}`),
                },
                {
                  label: row.status === "PUBLISHED" ? "Sembunyikan" : "Tampilkan",
                  icon:
                    row.status === "PUBLISHED" ? (
                      <EyeOff className="size-3.5" />
                    ) : (
                      <Eye className="size-3.5" />
                    ),
                  onSelect: () => void onToggleStatus?.(row),
                },
                {
                  label: isFeatured ? "Hapus dari Landing" : "Tampilkan di Landing",
                  icon: isFeatured ? (
                    <BookmarkCheck className="size-3.5" />
                  ) : (
                    <Bookmark className="size-3.5" />
                  ),
                  onSelect: () => handleToggleFeatured(row),
                  disabled: row.status !== "PUBLISHED" || isPending,
                },
                {
                  label: "Hapus Ulasan",
                  icon: <Trash2 className="size-3.5" />,
                  onSelect: () => onDeleteReview(row),
                  variant: "destructive",
                },
              ]}
            />
          </div>
        );
      },
    },
  ];

  return (
    <DataTable<AdminReviewRow>
      columns={columns}
      data={data}
      isLoading={isLoading}
      searchable={!!onSearchChange}
      searchValue={searchValue}
      onSearchChange={onSearchChange}
      searchPlaceholder={searchPlaceholder}
      filters={filters}
      toolbarActions={toolbarActions}
      emptyMessage="Belum ada ulasan customer yang sesuai dengan filter."
    />
  );
}
