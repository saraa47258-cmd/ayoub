"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getCorpseStorageById, deleteCorpseStorage } from "@/lib/db";
import type { CorpseStorage } from "@/lib/types";
import { ArrowRight, Loader2, Pencil, Trash2 } from "lucide-react";

export default function CorpseStorageDetail({ paramId }: { paramId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedId = paramId === "_" ? (searchParams.get("id") ?? "") : paramId;
  const { profile, isAdmin } = useAuth();
  const [item, setItem] = useState<CorpseStorage | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!resolvedId) return;
      const c = await getCorpseStorageById(resolvedId);
      if (!c) {
        router.replace("/corpse-storage");
        return;
      }
      if (profile?.role === "employee" && c.createdBy !== profile.uid) {
        router.replace("/corpse-storage");
        return;
      }
      setItem(c);
      setLoading(false);
    };
    load();
  }, [resolvedId, profile, router]);

  const canEditDelete = profile && (isAdmin || item?.createdBy === profile.uid);

  const handleDelete = async () => {
    if (!item?.id || !canEditDelete) return;
    setDeleting(true);
    try {
      await deleteCorpseStorage(item.id);
      setShowDeleteConfirm(false);
      router.push("/corpse-storage/");
    } catch (err) {
      console.error("Error deleting corpse storage:", err);
    } finally {
      setDeleting(false);
    }
  };

  if (!profile) return null;

  if (!resolvedId && (paramId === "_" || !paramId)) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Link href="/corpse-storage/" className="inline-flex items-center gap-1 text-gov-primary hover:underline">
            <ArrowRight className="h-4 w-4" />
            العودة إلى قائمة حفظ الجثمان
          </Link>
          <p className="text-gray-600">يرجى اختيار سجل من القائمة.</p>
        </div>
      </AppLayout>
    );
  }

  if (loading || !item) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-gov-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/corpse-storage/" className="inline-flex items-center gap-1 text-gov-primary hover:underline">
            <ArrowRight className="h-4 w-4" />
            العودة إلى قائمة حفظ الجثمان
          </Link>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">تفاصيل حفظ الجثمان</h2>
        <div className="card space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">اسم الموظف</p>
              <p className="font-medium text-gray-900">{item.employeeName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">الاسم المتوفي</p>
              <p className="font-medium text-gray-900">{item.deceasedName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">رقم الملف</p>
              <p className="font-medium text-gray-900">{item.fileNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">الجنسية</p>
              <p className="font-medium text-gray-900">{item.nationality}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">العمر</p>
              <p className="font-medium text-gray-900">{item.age}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">نوع الوفاة</p>
              <p className="font-medium text-gray-900">{item.deathType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">المركز التابع له</p>
              <p className="font-medium text-gray-900">{item.affiliatedCenter}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">تاريخ حفظ الجثمان</p>
              <p className="font-medium text-gray-900">{item.storageDate}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">تاريخ تسليم الجثمان</p>
              <p className="font-medium text-gray-900">{item.deliveryDate || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">اسم مستلم الجثمان (سائق البلدية)</p>
              <p className="font-medium text-gray-900">{item.recipientName || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">اسم الموظف (عند التسليم)</p>
              <p className="font-medium text-gray-900">{item.deliveryEmployeeName || "—"}</p>
            </div>
            {item.createdByName && (
              <div>
                <p className="text-sm text-gray-500">مسجل السجل</p>
                <p className="font-medium text-gray-900">{item.createdByName}</p>
              </div>
            )}
          </div>
          {canEditDelete && (
            <div className="flex flex-wrap items-center gap-3 border-t pt-4">
              <Link
                href={`/corpse-storage/_/edit/?id=${item.id}`}
                className="btn-secondary inline-flex items-center gap-2"
              >
                <Pencil className="h-4 w-4" />
                تعديل
              </Link>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-6 py-2.5 font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                حذف
              </button>
            </div>
          )}
        </div>

        {showDeleteConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="corpse-delete-title"
          >
            <div className="card max-w-sm p-6 shadow-xl">
              <h3 id="corpse-delete-title" className="text-lg font-bold text-gray-900">
                تأكيد الحذف
              </h3>
              <p className="mt-2 text-gray-600">
                هل أنت متأكد من حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="btn-secondary"
                  disabled={deleting}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-2.5 font-medium text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  {deleting ? "جاري الحذف..." : "حذف"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
