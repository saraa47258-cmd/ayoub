"use client";

import { useState } from "react";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { createCorpseStorage } from "@/lib/db";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { AlertCircle, Loader2 } from "lucide-react";

const today = format(new Date(), "yyyy-MM-dd", { locale: ar });

export default function RegisterCorpseStoragePage() {
  const { profile } = useAuth();
  const [deceasedName, setDeceasedName] = useState("");
  const [fileNumber, setFileNumber] = useState("");
  const [nationality, setNationality] = useState("");
  const [age, setAge] = useState("");
  const [deathType, setDeathType] = useState("");
  const [affiliatedCenter, setAffiliatedCenter] = useState("");
  const [storageDate, setStorageDate] = useState(today);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [deliveryEmployeeName, setDeliveryEmployeeName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validate = (): string | null => {
    if (!deceasedName.trim()) return "يرجى إدخال الاسم المتوفي.";
    if (!fileNumber.trim()) return "يرجى إدخال رقم الملف.";
    if (!nationality.trim()) return "يرجى إدخال الجنسية.";
    if (!age.trim()) return "يرجى إدخال العمر.";
    if (!deathType.trim()) return "يرجى إدخال نوع الوفاة.";
    if (!affiliatedCenter.trim()) return "يرجى إدخال المركز التابع له.";
    if (!storageDate) return "يرجى إدخال تاريخ حفظ الجثمان.";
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
      await createCorpseStorage({
        employeeName: profile.displayName,
        deceasedName: deceasedName.trim(),
        fileNumber: fileNumber.trim(),
        nationality: nationality.trim(),
        age: age.trim(),
        deathType: deathType.trim(),
        affiliatedCenter: affiliatedCenter.trim(),
        storageDate,
        deliveryDate: deliveryDate || undefined,
        recipientName: recipientName.trim() || undefined,
        deliveryEmployeeName: deliveryEmployeeName.trim() || undefined,
        createdBy: profile.uid,
        createdByName: profile.displayName,
      });
      setSuccess(true);
      setDeceasedName("");
      setFileNumber("");
      setNationality("");
      setAge("");
      setDeathType("");
      setAffiliatedCenter("");
      setStorageDate(format(new Date(), "yyyy-MM-dd", { locale: ar }));
      setDeliveryDate("");
      setRecipientName("");
      setDeliveryEmployeeName("");
    } catch {
      setError("حدث خطأ أثناء الحفظ. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">ثلاجة حفظ الجثمان — تسجيل جديد</h2>
        <form onSubmit={handleSubmit} className="card p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-emerald-700">
              <p className="text-sm font-medium">تم تسجيل حفظ الجثمان بنجاح.</p>
            </div>
          )}
          <div className="space-y-4">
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الاسم المتوفي</label>
              <input
                type="text"
                value={deceasedName}
                onChange={(e) => setDeceasedName(e.target.value)}
                className="input-field"
                placeholder="الاسم المتوفي"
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
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الجنسية</label>
              <input
                type="text"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="input-field"
                placeholder="الجنسية"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">العمر</label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="input-field"
                placeholder="العمر"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">نوع الوفاة</label>
              <input
                type="text"
                value={deathType}
                onChange={(e) => setDeathType(e.target.value)}
                className="input-field"
                placeholder="نوع الوفاة"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">المركز التابع له</label>
              <input
                type="text"
                value={affiliatedCenter}
                onChange={(e) => setAffiliatedCenter(e.target.value)}
                className="input-field"
                placeholder="المركز التابع له"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">تاريخ حفظ الجثمان</label>
              <input
                type="date"
                value={storageDate}
                onChange={(e) => setStorageDate(e.target.value)}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">تاريخ تسليم الجثمان</label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم مستلم الجثمان (سائق البلدية)</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="input-field"
                placeholder="اسم مستلم الجثمان"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم الموظف (عند التسليم)</label>
              <input
                type="text"
                value={deliveryEmployeeName}
                onChange={(e) => setDeliveryEmployeeName(e.target.value)}
                className="input-field"
                placeholder="اسم الموظف"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  جاري التسجيل...
                </span>
              ) : (
                "تسجيل حفظ الجثمان"
              )}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
