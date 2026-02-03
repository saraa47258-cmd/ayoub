"use client";

import { useState } from "react";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { createComplaint } from "@/lib/db";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { AlertCircle, Loader2 } from "lucide-react";
import type { ComplaintStatus } from "@/lib/types";

const today = format(new Date(), "yyyy-MM-dd", { locale: ar });

export default function RegisterComplaintPage() {
  const { profile } = useAuth();
  const [date, setDate] = useState(today);
  const [complainantName, setComplainantName] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [fileNumber, setFileNumber] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validate = (): string | null => {
    if (!complainantName.trim()) return "يرجى إدخال اسم مقدم الشكوى.";
    if (!phone.trim()) return "يرجى إدخال رقم الهاتف.";
    if (!subject.trim()) return "يرجى إدخال موضوع الشكوى.";
    if (!fileNumber.trim()) return "يرجى إدخال رقم الملف.";
    if (!details.trim()) return "يرجى إدخال تفاصيل الشكوى.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    if (!profile) return;
    setSubmitting(true);
    try {
      await createComplaint({
        date,
        complainantName: complainantName.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        fileNumber: fileNumber.trim(),
        details: details.trim(),
        status: "open" as ComplaintStatus,
        createdBy: profile.uid,
        createdByName: profile.displayName,
      });
      setSuccess(true);
      setComplainantName("");
      setPhone("");
      setSubject("");
      setFileNumber("");
      setDetails("");
      setDate(format(new Date(), "yyyy-MM-dd", { locale: ar }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "خطأ غير معروف";
      setError(`حدث خطأ: ${message}`);
      console.error("Error saving complaint:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">تسجيل شكوى</h2>
        <form onSubmit={handleSubmit} className="card p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-emerald-700">
              <p className="text-sm font-medium">تم تسجيل الشكوى بنجاح.</p>
            </div>
          )}
          <div className="space-y-4">
            {/* معلومات الموظف المسجل */}
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gov-primary text-sm font-bold text-white">
                  {profile?.displayName?.charAt(0) || "م"}
                </span>
                <div>
                  <p className="text-sm text-blue-600">الموظف المسجل للشكوى</p>
                  <p className="font-semibold text-blue-900">{profile?.displayName || "غير معروف"}</p>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">التاريخ</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم مقدم الشكوى</label>
              <input
                type="text"
                value={complainantName}
                onChange={(e) => setComplainantName(e.target.value)}
                className="input-field"
                placeholder="اسم مقدم الشكوى"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">رقم الهاتف</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
                placeholder="رقم الهاتف"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">موضوع الشكوى</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="input-field"
                placeholder="موضوع الشكوى"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">رقم الملف</label>
              <input
                type="text"
                value={fileNumber}
                onChange={(e) => setFileNumber(e.target.value)}
                className="input-field"
                placeholder="رقم الملف"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">تفاصيل الشكوى</label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="input-field min-h-[120px] resize-y"
                placeholder="تفاصيل الشكوى"
                required
                rows={4}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  جاري التسجيل...
                </span>
              ) : (
                "تسجيل الشكوى"
              )}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
