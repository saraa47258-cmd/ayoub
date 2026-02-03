"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getDailyEvents, deleteDailyEvent } from "@/lib/db";
import { PERIOD_LABELS } from "@/lib/types";
import type { DailyEvent } from "@/lib/types";
import { Search, Loader2, CalendarDays, Eye, Pencil, Trash2 } from "lucide-react";

export default function DailyEventsListPage() {
  const { profile } = useAuth();
  const [events, setEvents] = useState<DailyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    if (!profile) return;
    setLoading(true);
    const createdBy = profile.role === "employee" ? profile.uid : undefined;
    const list = await getDailyEvents({
      createdBy,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      period: periodFilter || undefined,
    });
    setEvents(list);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.uid, profile?.role, periodFilter, dateFrom, dateTo]);

  const canEditDelete = (e: DailyEvent) => profile && (profile.role === "admin" || e.createdBy === profile.uid);

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteDailyEvent(id);
      setDeleteId(null);
      await load();
    } catch (err) {
      console.error("Error deleting event:", err);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          !search ||
          e.employeeName.includes(search) ||
          e.fileNumber.includes(search) ||
          (e.patientName && e.patientName.includes(search)) ||
          (e.injuryType && e.injuryType.includes(search)) ||
          (e.policeStation && e.policeStation.includes(search)) ||
          (e.circular && e.circular.includes(search)) ||
          e.notes.includes(search)
      ),
    [events, search]
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">عرض الأحداث اليومية</h2>
        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث (اسم الموظف، المريض، المنشور، ملاحظات...)"
                className="input-field pr-10"
              />
            </div>
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="input-field w-auto min-w-[140px]"
            >
              <option value="">جميع الفترات</option>
              <option value="morning">{PERIOD_LABELS.morning}</option>
              <option value="evening">{PERIOD_LABELS.evening}</option>
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="input-field w-auto"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="input-field w-auto"
            />
          </div>
        </div>
        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-10 w-10 animate-spin text-gov-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <CalendarDays className="h-12 w-12 mb-4 opacity-50" />
              <p className="font-medium">لا توجد أحداث</p>
              <p className="text-sm">لم يتم العثور على أحداث تطابق معايير البحث.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-gray-50 text-sm font-medium text-gray-600">
                  <tr>
                    <th className="px-4 py-3">التاريخ</th>
                    <th className="px-4 py-3">الفترة</th>
                    <th className="px-4 py-3">اسم الموظف</th>
                    <th className="px-4 py-3">رقم الملف</th>
                    <th className="px-4 py-3">اسم المريض</th>
                    <th className="px-4 py-3">نوع الإصابة</th>
                    <th className="px-4 py-3">مركز الشرطة التابع له</th>
                    <th className="px-4 py-3">المنشور</th>
                    <th className="px-4 py-3">الملاحظات</th>
                    <th className="px-4 py-3">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filtered.map((e) => (
                    <tr key={e.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-gray-700">{e.date}</td>
                      <td className="px-4 py-3 text-gray-700">{PERIOD_LABELS[e.period]}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{e.employeeName}</td>
                      <td className="px-4 py-3 text-gray-700">{e.fileNumber}</td>
                      <td className="px-4 py-3 text-gray-700">{e.patientName || "—"}</td>
                      <td className="px-4 py-3 text-gray-700">{e.injuryType || "—"}</td>
                      <td className="px-4 py-3 text-gray-700">{e.policeStation || "—"}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-[200px] truncate" title={e.circular || undefined}>{e.circular || "—"}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-[200px] truncate">{e.notes || "—"}</td>
                      <td className="px-4 py-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <Link href={`/events/_/?id=${e.id}`} className="inline-flex items-center gap-1 text-gov-primary hover:underline">
                            <Eye className="h-4 w-4" />
                            عرض
                          </Link>
                          {canEditDelete(e) && (
                            <>
                              <Link href={`/events/_/edit/?id=${e.id}`} className="inline-flex items-center gap-1 text-amber-600 hover:underline">
                                <Pencil className="h-4 w-4" />
                                تعديل
                              </Link>
                              <button type="button" onClick={() => setDeleteId(e.id)} className="inline-flex items-center gap-1 text-red-600 hover:underline">
                                <Trash2 className="h-4 w-4" />
                                حذف
                              </button>
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="event-delete-title">
            <div className="card max-w-sm p-6 shadow-xl">
              <h3 id="event-delete-title" className="text-lg font-bold text-gray-900">تأكيد الحذف</h3>
              <p className="mt-2 text-gray-600">هل أنت متأكد من حذف هذا الحدث؟ لا يمكن التراجع عن هذا الإجراء.</p>
              <div className="mt-6 flex gap-3 justify-end">
                <button type="button" onClick={() => setDeleteId(null)} className="btn-secondary" disabled={deleting}>
                  إلغاء
                </button>
                <button type="button" onClick={() => handleDelete(deleteId)} disabled={deleting} className="rounded-lg bg-red-600 px-6 py-2.5 font-medium text-white hover:bg-red-700 disabled:opacity-60 inline-flex items-center gap-2">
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
