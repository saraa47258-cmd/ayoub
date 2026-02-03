"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getComplaintById, updateComplaint } from "@/lib/db";
import { COMPLAINT_STATUS_LABELS } from "@/lib/types";
import type { Complaint, ComplaintStatus } from "@/lib/types";
import { ArrowRight, AlertCircle, Loader2 } from "lucide-react";

export default function ComplaintEdit({ paramId }: { paramId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = paramId === "_" ? (searchParams.get("id") ?? "") : paramId;
  const { profile, isAdmin } = useAuth();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState("");
  const [complainantName, setComplainantName] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [fileNumber, setFileNumber] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<ComplaintStatus>("open");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const c = await getComplaintById(id);
      if (!c) {
        router.replace("/complaints/");
        return;
      }
      if (profile?.role === "employee" && c.createdBy !== profile.uid) {
        router.replace("/complaints/");
        return;
      }
      setComplaint(c);
      setDate(c.date);
      setComplainantName(c.complainantName);
      setPhone(c.phone);
      setSubject(c.subject);
      setFileNumber(c.fileNumber);
      setDetails(c.details);
      setStatus(c.status);
      setLoading(false);
    };
    load();
  }, [id, profile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    setError(null);
    setSubmitting(true);
    try {
      await updateComplaint(complaint.id, {
        date,
        complainantName: complainantName.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        fileNumber: fileNumber.trim(),
        details: details.trim(),
        status,
      });
      router.push(`/complaints/_/?id=${complaint.id}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "خطأ غير معروف";
      setError(`حدث خطأ: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!profile) return null;

  if (loading || !complaint) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-gov-primary" />
        </div>
      </AppLayout>
    );
  }

  const canEdit = isAdmin || complaint.createdBy === profile.uid;
  if (!canEdit) {
    router.replace("/complaints");
    return null;
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link href={`/complaints/_/?id=${complaint.id}`} className="text-gov-primary hover:underline inline-flex items-center gap-1">
          <ArrowRight className="h-4 w-4" />
          العودة إلى تفاصيل الشكوى
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">تعديل الشكوى</h2>
        <form onSubmit={handleSubmit} className="card p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">التاريخ</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم مقدم الشكوى</label>
              <input type="text" value={complainantName} onChange={(e) => setComplainantName(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">رقم الهاتف</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">موضوع الشكوى</label>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">رقم الملف</label>
              <input type="text" value={fileNumber} onChange={(e) => setFileNumber(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الحالة</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ComplaintStatus)} className="input-field">
                <option value="open">{COMPLAINT_STATUS_LABELS.open}</option>
                <option value="in_progress">{COMPLAINT_STATUS_LABELS.in_progress}</option>
                <option value="closed">{COMPLAINT_STATUS_LABELS.closed}</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">تفاصيل الشكوى</label>
              <textarea value={details} onChange={(e) => setDetails(e.target.value)} className="input-field min-h-[120px] resize-y" required rows={4} />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  جاري الحفظ...
                </span>
              ) : (
                "حفظ التعديلات"
              )}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
