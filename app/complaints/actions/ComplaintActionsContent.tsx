"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import {
  getComplaintById,
  getComplaintActions,
  addComplaintAction,
  updateComplaint,
} from "@/lib/db";
import type { Complaint, ComplaintAction, ComplaintStatus } from "@/lib/types";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Loader2, Plus, AlertCircle } from "lucide-react";

export default function ComplaintActionsContent() {
  const searchParams = useSearchParams();
  const complaintId = searchParams.get("id");
  const { profile, isAdmin } = useAuth();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [actions, setActions] = useState<ComplaintAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionText, setActionText] = useState("");
  const [actionDate, setActionDate] = useState(format(new Date(), "yyyy-MM-dd", { locale: ar }));
  const [newStatus, setNewStatus] = useState<ComplaintStatus | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!complaintId) return;
    const [c, a] = await Promise.all([
      getComplaintById(complaintId),
      getComplaintActions(complaintId),
    ]);
    if (!c) {
      setComplaint(null);
      setLoading(false);
      return;
    }
    if (profile?.role === "employee" && c.createdBy !== profile.uid) {
      setComplaint(null);
      setLoading(false);
      return;
    }
    setComplaint(c);
    setActions(a);
    setNewStatus(c.status);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complaintId, profile?.uid, profile?.role]);

  const handleAddAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintId || !profile || !actionText.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      await addComplaintAction({
        complaintId,
        action: actionText.trim(),
        actionDate,
        createdBy: profile.uid,
        createdByName: profile.displayName,
      });
      setActionText("");
      setActionDate(format(new Date(), "yyyy-MM-dd", { locale: ar }));
      await load();
    } catch {
      setError("حدث خطأ أثناء إضافة الإجراء.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!complaintId || !newStatus || newStatus === complaint?.status) return;
    if (!isAdmin && complaint?.createdBy !== profile?.uid) return;
    setError(null);
    setSubmitting(true);
    try {
      await updateComplaint(complaintId, { status: newStatus });
      setComplaint((prev) => (prev ? { ...prev, status: newStatus } : null));
    } catch {
      setError("حدث خطأ أثناء تحديث الحالة.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!profile) return null;

  if (!complaintId) {
    return (
      <AppLayout>
        <div className="rounded-lg bg-amber-50 p-4 text-amber-800">
          <p className="font-medium">يرجى اختيار شكوى من قائمة الشكاوى أو إدخال معرف الشكوى في الرابط.</p>
          <a href="/complaints" className="mt-2 inline-block text-gov-primary hover:underline">
            الذهاب إلى قائمة الشكاوى
          </a>
        </div>
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-gov-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!complaint) {
    return (
      <AppLayout>
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          <p className="font-medium">الشكوى غير موجودة أو لا تملك صلاحية عرضها.</p>
          <a href="/complaints" className="mt-2 inline-block text-gov-primary hover:underline">
            العودة إلى قائمة الشكاوى
          </a>
        </div>
      </AppLayout>
    );
  }

  const canEdit = isAdmin || complaint.createdBy === profile.uid;

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">إجراءات الشكوى</h2>
        <div className="card p-6 print:shadow-none" id="complaint-actions-print">
          <div className="mb-6 border-b pb-4">
            <p className="text-sm text-gray-500">رقم الملف: {complaint.fileNumber}</p>
            <p className="font-medium text-gray-900">{complaint.subject}</p>
            <p className="text-sm text-gray-600">مقدم الشكوى: {complaint.complainantName}</p>
          </div>
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}
          {canEdit && (
            <>
              <div className="mb-6">
                <h3 className="mb-3 font-medium text-gray-900">تغيير حالة الشكوى</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                    className="input-field w-auto min-w-[160px]"
                  >
                    <option value="open">مفتوحة</option>
                    <option value="in_progress">قيد الإجراء</option>
                    <option value="closed">مغلقة</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleUpdateStatus}
                    disabled={submitting || newStatus === complaint.status}
                    className="btn-secondary"
                  >
                    حفظ الحالة
                  </button>
                </div>
              </div>
              <form onSubmit={handleAddAction} className="mb-8">
                <h3 className="mb-3 font-medium text-gray-900">إضافة إجراء جديد</h3>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label className="mb-1 block text-sm text-gray-600">وصف الإجراء</label>
                    <input
                      type="text"
                      value={actionText}
                      onChange={(e) => setActionText(e.target.value)}
                      className="input-field"
                      placeholder="وصف الإجراء"
                      required
                    />
                  </div>
                  <div className="w-full sm:w-40">
                    <label className="mb-1 block text-sm text-gray-600">التاريخ</label>
                    <input
                      type="date"
                      value={actionDate}
                      onChange={(e) => setActionDate(e.target.value)}
                      className="input-field"
                      required
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    إضافة
                  </button>
                </div>
              </form>
            </>
          )}
          <h3 className="mb-3 font-medium text-gray-900">سجل الإجراءات</h3>
          {actions.length === 0 ? (
            <p className="text-gray-500">لا توجد إجراءات مسجلة.</p>
          ) : (
            <ul className="space-y-4">
              {actions.map((a) => (
                <li key={a.id} className="flex gap-4 border-r-2 border-gov-primary/30 pr-4 last:border-r-0">
                  <div className="shrink-0 text-sm text-gray-500">
                    {format(new Date(a.actionDate), "dd/MM/yyyy", { locale: ar })}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900">{a.action}</p>
                    <p className="mt-1 text-xs text-gray-500">بواسطة: {a.createdByName}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-sm text-gray-500 print:block">
          هذه الصفحة جاهزة للطباعة (استخدم طباعة من المتصفح أو حفظ كـ PDF).
        </p>
      </div>
    </AppLayout>
  );
}
