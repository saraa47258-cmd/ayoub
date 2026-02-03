"use client";

import { useState } from "react";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { createDailyEvent } from "@/lib/db";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { PERIOD_LABELS } from "@/lib/types";
import type { DailyEventPeriod } from "@/lib/types";
import { AlertCircle, Loader2 } from "lucide-react";

const today = format(new Date(), "yyyy-MM-dd", { locale: ar });

export default function RegisterDailyEventPage() {
  const { profile } = useAuth();
  const [date, setDate] = useState(today);
  const [period, setPeriod] = useState<DailyEventPeriod>("morning");
  const [fileNumber, setFileNumber] = useState("");
  const [patientName, setPatientName] = useState("");
  const [injuryType, setInjuryType] = useState("");
  const [policeStation, setPoliceStation] = useState("");
  const [circular, setCircular] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validate = (): string | null => {
    if (!fileNumber.trim()) return "يرجى إدخال رقم الملف.";
    if (!patientName.trim()) return "يرجى إدخال اسم المريض.";
    if (!injuryType.trim()) return "يرجى إدخال نوع الإصابة.";
    if (!policeStation.trim()) return "يرجى إدخال مركز الشرطة التابع له.";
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
      await createDailyEvent({
        date,
        period,
        employeeName: profile.displayName,
        fileNumber: fileNumber.trim(),
        patientName: patientName.trim(),
        injuryType: injuryType.trim(),
        policeStation: policeStation.trim(),
        circular: circular.trim() || undefined,
        notes: notes.trim(),
        createdBy: profile.uid,
        createdByName: profile.displayName,
      });
      setSuccess(true);
      setFileNumber("");
      setPatientName("");
      setInjuryType("");
      setPoliceStation("");
      setCircular("");
      setNotes("");
      setDate(format(new Date(), "yyyy-MM-dd", { locale: ar }));
    } catch {
      setError("حدث خطأ أثناء حفظ الحدث. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">تسجيل الأحداث اليومية</h2>
        <form onSubmit={handleSubmit} className="card p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-emerald-700">
              <p className="text-sm font-medium">تم تسجيل الحدث بنجاح.</p>
            </div>
          )}
          <div className="space-y-4">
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الفترة</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as DailyEventPeriod)}
                className="input-field"
              >
                <option value="morning">{PERIOD_LABELS.morning}</option>
                <option value="evening">{PERIOD_LABELS.evening}</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم الموظف المسجل</label>
              <div className="input-field bg-gray-50 text-gray-700 flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gov-primary/10 text-xs font-bold text-gov-primary">
                  {profile?.displayName?.charAt(0) || "م"}
                </span>
                <span>{profile?.displayName || "غير معروف"}</span>
              </div>
              <p className="mt-1 text-xs text-gray-500">يتم تسجيل العملية باسمك تلقائياً</p>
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم المريض</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="input-field"
                placeholder="اسم المريض"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">نوع الإصابة</label>
              <input
                type="text"
                value={injuryType}
                onChange={(e) => setInjuryType(e.target.value)}
                className="input-field"
                placeholder="نوع الإصابة"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">مركز الشرطة التابع له</label>
              <input
                type="text"
                value={policeStation}
                onChange={(e) => setPoliceStation(e.target.value)}
                className="input-field"
                placeholder="مركز الشرطة التابع له"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">المنشور</label>
              <textarea
                value={circular}
                onChange={(e) => setCircular(e.target.value)}
                className="input-field min-h-[80px] resize-y"
                placeholder="نص المنشور أو الإعلان"
                rows={2}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الملاحظات</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field min-h-[100px] resize-y"
                placeholder="الملاحظات"
                rows={3}
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  جاري التسجيل...
                </span>
              ) : (
                "تسجيل الحدث"
              )}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
