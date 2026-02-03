"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getCorpseStorages, deleteCorpseStorage } from "@/lib/db";
import type { CorpseStorage } from "@/lib/types";
import { Search, Loader2, Eye, Pencil, Trash2, ThermometerSnowflake } from "lucide-react";

export default function CorpseStorageListPage() {
  const { profile } = useAuth();
  const [items, setItems] = useState<CorpseStorage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [storageDateFrom, setStorageDateFrom] = useState("");
  const [storageDateTo, setStorageDateTo] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    if (!profile) return;
    setLoading(true);
    const createdBy = profile.role === "employee" ? profile.uid : undefined;
    const list = await getCorpseStorages({
      createdBy,
      storageDateFrom: storageDateFrom || undefined,
      storageDateTo: storageDateTo || undefined,
    });
    setItems(list);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.uid, profile?.role, storageDateFrom, storageDateTo]);

  const canEditDelete = (item: CorpseStorage) => profile && (profile.role === "admin" || item.createdBy === profile.uid);

  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteCorpseStorage(id);
      setDeleteId(null);
      await load();
    } catch (err) {
      console.error("Error deleting corpse storage:", err);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(
    () =>
      items.filter(
        (c) =>
          !search ||
          c.employeeName.includes(search) ||
          c.deceasedName.includes(search) ||
          c.fileNumber.includes(search) ||
          (c.nationality && c.nationality.includes(search)) ||
          (c.affiliatedCenter && c.affiliatedCenter.includes(search))
      ),
    [items, search]
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">ثلاجة حفظ الجثمان</h2>
        <div className="card p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث (اسم الموظف، المتوفي، رقم الملف، الجنسية، المركز)"
                className="input-field pr-10"
              />
            </div>
            <input
              type="date"
              value={storageDateFrom}
              onChange={(e) => setStorageDateFrom(e.target.value)}
              className="input-field w-auto"
              placeholder="من تاريخ"
            />
            <input
              type="date"
              value={storageDateTo}
              onChange={(e) => setStorageDateTo(e.target.value)}
              className="input-field w-auto"
              placeholder="إلى تاريخ"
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
              <ThermometerSnowflake className="mb-4 h-12 w-12 opacity-50" />
              <p className="font-medium">لا توجد سجلات</p>
              <p className="text-sm">لم يتم العثور على سجلات حفظ جثمان تطابق معايير البحث.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-gray-50 text-sm font-medium text-gray-600">
                  <tr>
                    <th className="px-4 py-3">تاريخ الحفظ</th>
                    <th className="px-4 py-3">اسم الموظف</th>
                    <th className="px-4 py-3">الاسم المتوفي</th>
                    <th className="px-4 py-3">رقم الملف</th>
                    <th className="px-4 py-3">الجنسية</th>
                    <th className="px-4 py-3">العمر</th>
                    <th className="px-4 py-3">نوع الوفاة</th>
                    <th className="px-4 py-3">المركز التابع له</th>
                    <th className="px-4 py-3">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-gray-700">{c.storageDate}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{c.employeeName}</td>
                      <td className="px-4 py-3 text-gray-700">{c.deceasedName}</td>
                      <td className="px-4 py-3 text-gray-700">{c.fileNumber}</td>
                      <td className="px-4 py-3 text-gray-700">{c.nationality}</td>
                      <td className="px-4 py-3 text-gray-700">{c.age}</td>
                      <td className="px-4 py-3 text-gray-700">{c.deathType}</td>
                      <td className="px-4 py-3 text-gray-700">{c.affiliatedCenter}</td>
                      <td className="px-4 py-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/corpse-storage/_/?id=${c.id}`}
                            className="inline-flex items-center gap-1 text-gov-primary hover:underline"
                          >
                            <Eye className="h-4 w-4" />
                            عرض
                          </Link>
                          {canEditDelete(c) && (
                            <>
                              <Link
                                href={`/corpse-storage/_/edit/?id=${c.id}`}
                                className="inline-flex items-center gap-1 text-amber-600 hover:underline"
                              >
                                <Pencil className="h-4 w-4" />
                                تعديل
                              </Link>
                              <button
                                type="button"
                                onClick={() => setDeleteId(c.id)}
                                className="inline-flex items-center gap-1 text-red-600 hover:underline"
                              >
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
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="corpse-delete-title"
          >
            <div className="card max-w-sm p-6 shadow-xl">
              <h3 id="corpse-delete-title" className="text-lg font-bold text-gray-900">
                تأكيد الحذف
              </h3>
              <p className="mt-2 text-gray-600">
                هل أنت متأكد من حذف هذا السجل؟ لا يمكن التراجع عن هذا الإجراء.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteId(null)}
                  className="btn-secondary"
                  disabled={deleting}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(deleteId)}
                  disabled={deleting}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-2.5 font-medium text-white hover:bg-red-700 disabled:opacity-60"
                >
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
