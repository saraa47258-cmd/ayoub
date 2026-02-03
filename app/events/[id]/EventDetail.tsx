"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getDailyEventById, deleteDailyEvent } from "@/lib/db";
import { PERIOD_LABELS } from "@/lib/types";
import type { DailyEvent } from "@/lib/types";
import { ArrowRight, Loader2, Pencil, Trash2 } from "lucide-react";

export default function EventDetail({ paramId }: { paramId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedId = paramId === "_" ? (searchParams.get("id") ?? "") : paramId;
  const { profile, isAdmin } = useAuth();
  const [event, setEvent] = useState<DailyEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!resolvedId) return;
      const e = await getDailyEventById(resolvedId);
      if (!e) {
        router.replace("/events");
        return;
      }
      if (profile?.role === "employee" && e.createdBy !== profile.uid) {
        router.replace("/events");
        return;
      }
      setEvent(e);
      setLoading(false);
    };
    load();
  }, [resolvedId, profile, router]);

  const canEditDelete = profile && (isAdmin || event?.createdBy === profile.uid);

  const handleDelete = async () => {
    if (!event?.id || !canEditDelete) return;
    setDeleting(true);
    try {
      await deleteDailyEvent(event.id);
      setShowDeleteConfirm(false);
      router.push("/events/");
    } catch (err) {
      console.error("Error deleting event:", err);
    } finally {
      setDeleting(false);
    }
  };

  if (!profile) return null;

  if (!resolvedId && (paramId === "_" || !paramId)) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Link href="/events/" className="inline-flex items-center gap-1 text-gov-primary hover:underline">
            <ArrowRight className="h-4 w-4" />
            العودة إلى قائمة الأحداث اليومية
          </Link>
          <p className="text-gray-600">يرجى اختيار حدث من القائمة.</p>
        </div>
      </AppLayout>
    );
  }

  if (loading || !event) {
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
          <Link href="/events/" className="inline-flex items-center gap-1 text-gov-primary hover:underline">
            <ArrowRight className="h-4 w-4" />
            العودة إلى قائمة الأحداث اليومية
          </Link>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">تفاصيل الحدث اليومي</h2>
        <div className="card space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">التاريخ</p>
              <p className="font-medium text-gray-900">{event.date}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">الفترة</p>
              <p className="font-medium text-gray-900">{PERIOD_LABELS[event.period]}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">اسم الموظف</p>
              <p className="font-medium text-gray-900">{event.employeeName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">رقم الملف</p>
              <p className="font-medium text-gray-900">{event.fileNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">اسم المريض</p>
              <p className="font-medium text-gray-900">{event.patientName || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">نوع الإصابة</p>
              <p className="font-medium text-gray-900">{event.injuryType || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">مركز الشرطة التابع له</p>
              <p className="font-medium text-gray-900">{event.policeStation || "—"}</p>
            </div>
            {(event.circular != null && event.circular !== "") && (
              <div className="sm:col-span-2">
                <p className="text-sm text-gray-500">المنشور</p>
                <p className="mt-1 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-gray-900">{event.circular}</p>
              </div>
            )}
            <div className="sm:col-span-2">
              <p className="text-sm text-gray-500">الملاحظات</p>
              <p className="mt-1 whitespace-pre-wrap text-gray-900">{event.notes || "—"}</p>
            </div>
          </div>
          {canEditDelete && (
            <div className="flex flex-wrap items-center gap-3 border-t pt-4">
              <Link href={`/events/_/edit/?id=${event.id}`} className="btn-primary inline-flex items-center gap-2">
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
            aria-labelledby="event-delete-title"
          >
            <div className="card max-w-sm p-6 shadow-xl">
              <h3 id="event-delete-title" className="text-lg font-bold text-gray-900">
                تأكيد الحذف
              </h3>
              <p className="mt-2 text-gray-600">هل أنت متأكد من حذف هذا الحدث؟ لا يمكن التراجع عن هذا الإجراء.</p>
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
