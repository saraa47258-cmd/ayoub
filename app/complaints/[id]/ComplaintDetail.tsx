"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getComplaintById, deleteComplaint } from "@/lib/db";
import { COMPLAINT_STATUS_LABELS } from "@/lib/types";
import type { Complaint, ComplaintStatus } from "@/lib/types";
import { ArrowRight, Loader2, Pencil, Trash2 } from "lucide-react";

const statusClass = (s: ComplaintStatus) => {
  if (s === "open") return "badge-open";
  if (s === "in_progress") return "badge-in-progress";
  return "badge-closed";
};

export default function ComplaintDetail({ paramId }: { paramId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewAsRequest = searchParams.get("view") === "request";
  const resolvedId = paramId === "_" ? (searchParams.get("id") ?? "") : paramId;
  const { profile, isAdmin } = useAuth();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!resolvedId) return;
      const c = await getComplaintById(resolvedId);
      if (!c) {
        router.replace("/complaints");
        return;
      }
      if (profile?.role === "employee" && c.createdBy !== profile.uid) {
        router.replace("/complaints");
        return;
      }
      setComplaint(c);
      setLoading(false);
    };
    load();
  }, [resolvedId, profile, router]);

  const canEditDelete = profile && (isAdmin || complaint?.createdBy === profile.uid);

  const handleDelete = async () => {
    if (!complaint?.id || !canEditDelete) return;
    setDeleting(true);
    try {
      await deleteComplaint(complaint.id);
      setShowDeleteConfirm(false);
      router.push("/complaints/");
    } catch (err) {
      console.error("Error deleting complaint:", err);
    } finally {
      setDeleting(false);
    }
  };

  if (!profile) return null;

  if (!resolvedId && (paramId === "_" || !paramId)) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Link href="/complaints/" className="text-gov-primary hover:underline inline-flex items-center gap-1">
            <ArrowRight className="h-4 w-4" />
            العودة إلى قائمة الشكاوى
          </Link>
          <p className="text-gray-600">يرجى اختيار شكوى أو طلب من القائمة.</p>
        </div>
      </AppLayout>
    );
  }

  if (loading || !complaint) {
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
          <Link href="/complaints/" className="text-gov-primary hover:underline flex items-center gap-1">
            <ArrowRight className="h-4 w-4" />
            {viewAsRequest ? "العودة إلى قائمة الطلبات" : "العودة إلى قائمة الشكاوى"}
          </Link>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          {viewAsRequest ? "عرض الطلب" : "تفاصيل الشكوى"}
        </h2>
        <div className="card p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">التاريخ</p>
              <p className="font-medium text-gray-900">{complaint.date}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">الحالة</p>
              <span className={statusClass(complaint.status)}>{COMPLAINT_STATUS_LABELS[complaint.status]}</span>
            </div>
            <div>
              <p className="text-sm text-gray-500">اسم مقدم الشكوى</p>
              <p className="font-medium text-gray-900">{complaint.complainantName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">رقم الهاتف</p>
              <p className="font-medium text-gray-900">{complaint.phone}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">رقم الملف</p>
              <p className="font-medium text-gray-900">{complaint.fileNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">{viewAsRequest ? "موضوع الطلب" : "موضوع الشكوى"}</p>
              <p className="font-medium text-gray-900">{complaint.subject}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm text-gray-500">{viewAsRequest ? "تفاصيل الطلب" : "تفاصيل الشكوى"}</p>
              <p className="mt-1 whitespace-pre-wrap text-gray-900">{complaint.details}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">{viewAsRequest ? "مسجل الطلب" : "مسجل الشكوى"}</p>
              <p className="font-medium text-gray-900">{complaint.createdByName}</p>
            </div>
          </div>
          {(isAdmin || complaint.createdBy === profile.uid) && (
            <div className="pt-4 border-t flex flex-wrap items-center gap-3">
              <Link href={`/complaints/actions/?id=${complaint.id}`} className="btn-primary inline-flex items-center gap-2">
                {viewAsRequest ? "إجراءات الطلب" : "إجراءات الشكوى"}
              </Link>
              <Link href={`/complaints/_/edit/?id=${complaint.id}`} className="btn-secondary inline-flex items-center gap-2">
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="card max-w-sm p-6 shadow-xl">
              <h3 id="delete-title" className="text-lg font-bold text-gray-900">تأكيد الحذف</h3>
              <p className="mt-2 text-gray-600">
                {viewAsRequest ? "هل أنت متأكد من حذف هذا الطلب؟" : "هل أنت متأكد من حذف هذه الشكوى؟"} لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="mt-6 flex gap-3 justify-end">
                <button type="button" onClick={() => setShowDeleteConfirm(false)} className="btn-secondary" disabled={deleting}>
                  إلغاء
                </button>
                <button type="button" onClick={handleDelete} disabled={deleting} className="rounded-lg bg-red-600 px-6 py-2.5 font-medium text-white hover:bg-red-700 disabled:opacity-60 inline-flex items-center gap-2">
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
