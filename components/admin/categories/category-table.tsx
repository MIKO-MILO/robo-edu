"use client";

import React, { useState } from "react";
import type { Category, PaginationMeta, UUID } from "@/types";
import { ConfirmDeleteDialog } from "@/components/admin/confirm-delete-dialog";
import {
  AdminTableShell,
  AdminTableRow,
  AdminTableCell,
  AdminStatusDotBadge,
  AdminActionMenu,
  type ActionMenuItem,
} from "@/components/admin/ui";
import { Pagination } from "@/components/ui/pagination";
import { LayersIcon, Pencil, Trash2Icon } from "@/components/ui/icons";

export interface CategoryTableProps {
  data: Category[];
  isLoading?: boolean;
  meta?: PaginationMeta;
  page?: number;
  onPageChange?: (page: number) => void;
  onEdit?: (category: Category) => void;
  onDelete?: (id: UUID) => void | Promise<void>;
  isDeletingId?: UUID | null;
}

const COLUMNS = [
  { key: "nama",      header: "Nama Kategori" },
  { key: "slug",      header: "Slug" },
  { key: "deskripsi", header: "Deskripsi" },
  { key: "status", header: "Status", headerClassName: "w-28" },
  { key: "aksi", header: "Aksi", headerClassName: "w-14 text-right" },
] as const;

export function CategoryTable({
  data,
  isLoading,
  meta,
  page = 1,
  onPageChange,
  onEdit,
  onDelete,
  isDeletingId,
}: CategoryTableProps) {
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || !onDelete) return;
    await onDelete(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <>
      <AdminTableShell
        columns={[...COLUMNS]}
        rows={data}
        loading={isLoading}
        page={page}
        pageSize={meta?.per_page ?? 10}
        emptyMessage={
          <div className="flex flex-col items-center gap-3 py-16">
            <LayersIcon className="size-10 text-muted-foreground/40" />
            <p className="font-body text-sm text-muted-foreground">
              Belum ada kategori atau tidak ada yang cocok dengan pencarian.
            </p>
          </div>
        }
        renderRow={(category, displayNo) => {
          const menuItems: ActionMenuItem[] = [
            ...(onEdit
              ? [{ label: "Edit Kategori", icon: <Pencil className="size-4" />, onClick: () => onEdit(category) }]
              : []),
            ...(onDelete
              ? [{ label: "Hapus Kategori", icon: <Trash2Icon className="size-4" />, onClick: () => setDeleteTarget(category), variant: "destructive" as const, disabled: isDeletingId === category.id }]
              : []),
          ];

          return (
            <AdminTableRow key={category.id}>
              {/* No. */}
              <AdminTableCell className="w-12 text-center text-xs font-semibold text-muted-foreground">
                {displayNo}
              </AdminTableCell>

              {/* Nama */}
              <AdminTableCell>
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent-yellow/30">
                    <LayersIcon className="size-4 text-foreground" />
                  </div>
                  <span className="font-body font-bold text-foreground text-sm">
                    {category.name}
                  </span>
                </div>
              </AdminTableCell>

              {/* Slug */}
              <AdminTableCell>
                <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1 rounded-lg">
                  {category.slug}
                </span>
              </AdminTableCell>

              {/* Deskripsi */}
              <AdminTableCell className="max-w-xs">
                <span className="text-xs text-muted-foreground line-clamp-2">
                  {category.description || (
                    <span className="italic opacity-50">Tidak ada deskripsi</span>
                  )}
                </span>
              </AdminTableCell>

              {/* Status */}
              <AdminTableCell>
                <AdminStatusDotBadge
                  status={category.is_active ? "ACTIVE" : "INACTIVE"}
                />
              </AdminTableCell>

              {/* Aksi */}
              <AdminTableCell className="text-right">
                <AdminActionMenu items={menuItems} />
              </AdminTableCell>
            </AdminTableRow>
          );
        }}
        footer={
          meta && meta.total_pages > 1 && onPageChange ? (
            <div className="w-full flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-body">
                {meta.total_count} kategori
              </span>
              <Pagination
                currentPage={meta.current_page}
                totalPages={meta.total_pages}
                onPageChange={onPageChange}
              />
            </div>
          ) : null
        }
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Hapus Kategori"
        description="Kategori yang dihapus tidak dapat dikembalikan. Produk yang terhubung ke kategori ini mungkin terpengaruh."
        itemName={deleteTarget?.name}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeletingId === deleteTarget?.id}
        confirmText="Ya, Hapus Kategori"
      />
    </>
  );
}
