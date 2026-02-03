"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getDailyEventById, updateDailyEvent } from "@/lib/db";
import { PERIOD_LABELS } from "@/lib/types";
import type { DailyEvent, DailyEventPeriod } from "@/lib/types";
import { ArrowRight, AlertCircle, Loader2 } from "lucide-react";

export default function EventEdit({ paramId }: { paramId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = paramId === "_" ? (searchParams.get("id") ?? "") : paramId;
  const { profile } = useAuth();
  const [event, setEvent] = useState<DailyEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState("");
  const [period, setPeriod] = useState<DailyEventPeriod>("morning");
  const [employeeName, setEmployeeName] = useState("");
  const [fileNumber, setFileNumber] = useState("");
  const [patientName, setPatientName] = useState("");
  const [injuryType, setInjuryType] = useState("");
  const [policeStation, setPoliceStation] = useState("");
  const [circular, setCircular] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const e = await getDailyEventById(id);
      if (!e) {
        router.replace("/events/");
        return;
      }
      if (profile?.role === "employee" && e.createdBy !== profile.uid) {
        router.replace("/events/");
        return;
      }
      setEvent(e);
      setDate(e.date);
      setPeriod(e.period);
      setEmployeeName(e.employeeName);
      setFileNumber(e.fileNumber);
      setPatientName(e.patientName ?? "");
      setInjuryType(e.injuryType ?? "");
      setPoliceStation(e.policeStation ?? "");
      setCircular(e.circular ?? "");
      setNotes(e.notes ?? "");
      setLoading(false);
    };
    load();
  }, [id, profile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    setError(null);
    setSubmitting(true);
    try {
      await updateDailyEvent(event.id, {
        date,
        period,
        employeeName: employeeName.trim(),
        fileNumber: fileNumber.trim(),
        patientName: patientName.trim() || undefined,
        injuryType: injuryType.trim() || undefined,
        policeStation: policeStation.trim() || undefined,
        circular: circular.trim() || undefined,
        notes: notes.trim(),
      });
      router.push("/events/");
    } catch {
      setError("حدث خطأ أثناء حفظ التعديلات. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!profile) return null;

  if (loading || !event) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-gov-primary" />
        </div>
      </AppLayout>
    );
  }

  const canEdit = profile.role === "admin" || event.createdBy === profile.uid;
  if (!canEdit) {
    router.replace("/events");
    return null;
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link href="/events/" className="text-gov-primary hover:underline inline-flex items-center gap-1">
          <ArrowRight className="h-4 w-4" />
          العودة إلى قائمة الأحداث
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">تعديل الحدث اليومي</h2>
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الفترة</label>
              <select value={period} onChange={(e) => setPeriod(e.target.value as DailyEventPeriod)} className="input-field">
                <option value="morning">{PERIOD_LABELS.morning}</option>
                <option value="evening">{PERIOD_LABELS.evening}</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم الموظف</label>
              <input type="text" value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">رقم الملف</label>
              <input type="text" value={fileNumber} onChange={(e) => setFileNumber(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم المريض</label>
              <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">نوع الإصابة</label>
              <input type="text" value={injuryType} onChange={(e) => setInjuryType(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">مركز الشرطة التابع له</label>
              <input type="text" value={policeStation} onChange={(e) => setPoliceStation(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">المنشور</label>
              <textarea value={circular} onChange={(e) => setCircular(e.target.value)} className="input-field min-h-[80px] resize-y" placeholder="نص المنشور أو الإعلان" rows={2} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الملاحظات</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field min-h-[100px] resize-y" rows={3} />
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
