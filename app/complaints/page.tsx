"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getComplaints } from "@/lib/db";
import { COMPLAINT_STATUS_LABELS } from "@/lib/types";
import type { Complaint, ComplaintStatus } from "@/lib/types";
import { Search, Eye, Loader2, FileText, Pencil } from "lucide-react";

export default function ComplaintsListPage() {
  const { profile } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | "">("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const load = async () => {
    if (!profile) return;
    setLoading(true);
    const createdBy = profile.role === "employee" ? profile.uid : undefined;
    const list = await getComplaints({
      createdBy,
      status: statusFilter || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
    setComplaints(list);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.uid, profile?.role, statusFilter, dateFrom, dateTo]);

  const filtered = useMemo(
    () =>
      complaints.filter(
        (c) =>
          !search ||
          c.complainantName.includes(search) ||
          c.fileNumber.includes(search) ||
          c.subject.includes(search) ||
          c.details.includes(search)
      ),
    [complaints, search]
  );

  const statusClass = (s: ComplaintStatus) => {
    if (s === "open") return "badge-open";
    if (s === "in_progress") return "badge-in-progress";
    return "badge-closed";
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">عرض الشكاوى</h2>
        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث (اسم، رقم ملف، موضوع)"
                className="input-field pr-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ComplaintStatus | "")}
              className="input-field w-auto min-w-[140px]"
            >
              <option value="">جميع الحالات</option>
              <option value="open">مفتوحة</option>
              <option value="in_progress">قيد الإجراء</option>
              <option value="closed">مغلقة</option>
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              placeholder="من تاريخ"
              className="input-field w-auto"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              placeholder="إلى تاريخ"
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
              <FileText className="h-12 w-12 mb-4 opacity-50" />
              <p className="font-medium">لا توجد شكاوى</p>
              <p className="text-sm">لم يتم العثور على شكاوى تطابق معايير البحث.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-gray-50 text-sm font-medium text-gray-600">
                  <tr>
                    <th className="px-4 py-3">التاريخ</th>
                    <th className="px-4 py-3">مقدم الشكوى</th>
                    <th className="px-4 py-3">رقم الملف</th>
                    <th className="px-4 py-3">موضوع الشكوى</th>
                    <th className="px-4 py-3">الحالة</th>
                    <th className="px-4 py-3">المسجل بواسطة</th>
                    <th className="px-4 py-3">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-gray-700">{c.date}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{c.complainantName}</td>
                      <td className="px-4 py-3 text-gray-700">{c.fileNumber}</td>
                      <td className="px-4 py-3 text-gray-700 max-w-[200px] truncate">{c.subject}</td>
                      <td className="px-4 py-3">
                        <span className={statusClass(c.status)}>{COMPLAINT_STATUS_LABELS[c.status]}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gov-primary/10 text-xs font-bold text-gov-primary">
                            {c.createdByName?.charAt(0) || "م"}
                          </span>
                          <span className="text-sm text-gray-700">{c.createdByName || "غير معروف"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <Link href={`/complaints/_/?id=${c.id}`} className="inline-flex items-center gap-1 text-gov-primary hover:underline">
                            <Eye className="h-4 w-4" />
                            عرض الشكوى
                          </Link>
                          <Link href={`/complaints/_/?id=${c.id}&view=request`} className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                            <Eye className="h-4 w-4" />
                            عرض الطلب
                          </Link>
                          {(profile?.role === "admin" || c.createdBy === profile?.uid) && (
                            <Link href={`/complaints/_/edit/?id=${c.id}`} className="inline-flex items-center gap-1 text-amber-600 hover:underline">
                              <Pencil className="h-4 w-4" />
                              تعديل
                            </Link>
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
      </div>
    </AppLayout>
  );
}
