"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getCorpseStorageById, updateCorpseStorage } from "@/lib/db";
import type { CorpseStorage } from "@/lib/types";
import { ArrowRight, AlertCircle, Loader2 } from "lucide-react";

export default function CorpseStorageEdit({ paramId }: { paramId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = paramId === "_" ? (searchParams.get("id") ?? "") : paramId;
  const { profile } = useAuth();
  const [item, setItem] = useState<CorpseStorage | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [employeeName, setEmployeeName] = useState("");
  const [deceasedName, setDeceasedName] = useState("");
  const [fileNumber, setFileNumber] = useState("");
  const [nationality, setNationality] = useState("");
  const [age, setAge] = useState("");
  const [deathType, setDeathType] = useState("");
  const [affiliatedCenter, setAffiliatedCenter] = useState("");
  const [storageDate, setStorageDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [deliveryEmployeeName, setDeliveryEmployeeName] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const c = await getCorpseStorageById(id);
      if (!c) {
        router.replace("/corpse-storage/");
        return;
      }
      if (profile?.role === "employee" && c.createdBy !== profile.uid) {
        router.replace("/corpse-storage/");
        return;
      }
      setItem(c);
      setEmployeeName(c.employeeName);
      setDeceasedName(c.deceasedName);
      setFileNumber(c.fileNumber);
      setNationality(c.nationality);
      setAge(c.age);
      setDeathType(c.deathType);
      setAffiliatedCenter(c.affiliatedCenter);
      setStorageDate(c.storageDate);
      setDeliveryDate(c.deliveryDate ?? "");
      setRecipientName(c.recipientName ?? "");
      setDeliveryEmployeeName(c.deliveryEmployeeName ?? "");
      setLoading(false);
    };
    load();
  }, [id, profile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;
    setError(null);
    setSubmitting(true);
    try {
      await updateCorpseStorage(item.id, {
        employeeName: employeeName.trim(),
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
      });
      router.push("/corpse-storage/");
    } catch {
      setError("حدث خطأ أثناء حفظ التعديلات. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!profile) return null;

  if (loading || !item) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-gov-primary" />
        </div>
      </AppLayout>
    );
  }

  const canEdit = profile.role === "admin" || item.createdBy === profile.uid;
  if (!canEdit) {
    router.replace("/corpse-storage");
    return null;
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link href="/corpse-storage/" className="inline-flex items-center gap-1 text-gov-primary hover:underline">
          <ArrowRight className="h-4 w-4" />
          العودة إلى قائمة حفظ الجثمان
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">تعديل سجل حفظ الجثمان</h2>
        <form onSubmit={handleSubmit} className="card p-6">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم الموظف</label>
              <input
                type="text"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">الاسم المتوفي</label>
              <input
                type="text"
                value={deceasedName}
                onChange={(e) => setDeceasedName(e.target.value)}
                className="input-field"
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
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">العمر</label>
              <input type="text" value={age} onChange={(e) => setAge(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">نوع الوفاة</label>
              <input
                type="text"
                value={deathType}
                onChange={(e) => setDeathType(e.target.value)}
                className="input-field"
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
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">اسم الموظف (عند التسليم)</label>
              <input
                type="text"
                value={deliveryEmployeeName}
                onChange={(e) => setDeliveryEmployeeName(e.target.value)}
                className="input-field"
              />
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
