"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getAllUsers, deleteUser, setUserProfile } from "@/lib/db";
import type { UserProfile } from "@/lib/types";
import {
  Users,
  UserPlus,
  Search,
  Edit,
  Trash2,
  Shield,
  User,
  MoreVertical,
  CheckCircle,
  XCircle,
  ArrowRight,
} from "lucide-react";

export default function UsersPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading, user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "admin" | "employee">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    } else if (!authLoading && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [authLoading, user, isAdmin, router]);

  useEffect(() => {
    loadUsers();
  }, [isAdmin]);

  const loadUsers = async () => {
    if (!isAdmin) return;
    try {
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    } catch (err) {
      console.error("Error loading users:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    try {
      await setUserProfile(userId, { isActive: !currentStatus });
      setUsers((prev) =>
        prev.map((u) => (u.uid === userId ? { ...u, isActive: !currentStatus } : u))
      );
      setActionMenu(null);
    } catch (err) {
      console.error("Error toggling user status:", err);
    }
  };

  const handleDeleteUser = async (userId: string, username: string) => {
    if (username === "admin") {
      alert("لا يمكن حذف حساب المدير الرئيسي");
      return;
    }
    
    if (!confirm(`هل أنت متأكد من حذف المستخدم "${username}"؟`)) return;
    
    try {
      await deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.uid !== userId));
      setActionMenu(null);
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === "all" || u.role === filterRole;
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && u.isActive) ||
      (filterStatus === "inactive" && !u.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (authLoading || loading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gov-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!isAdmin) return null;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            >
              <ArrowRight className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">إدارة المستخدمين</h1>
              <p className="text-gray-600">إجمالي {users.length} مستخدم</p>
            </div>
          </div>
          <Link
            href="/admin/users/new"
            className="btn-primary flex items-center justify-center gap-2"
          >
            <UserPlus className="h-5 w-5" />
            <span>إضافة مستخدم جديد</span>
          </Link>
        </div>

        {/* Filters */}
        <div className="card p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="بحث بالاسم أو اسم المستخدم..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pr-10"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as typeof filterRole)}
              className="input-field sm:w-40"
            >
              <option value="all">كل الأدوار</option>
              <option value="admin">المديرين</option>
              <option value="employee">الموظفين</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
              className="input-field sm:w-40"
            >
              <option value="all">كل الحالات</option>
              <option value="active">نشط</option>
              <option value="inactive">معطل</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    المستخدم
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    معلومات الاتصال
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    الدور
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    تاريخ الإنشاء
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gov-primary/10 font-bold text-gov-primary">
                          {u.displayName?.charAt(0) || u.username.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{u.displayName}</p>
                          <p className="text-sm text-gray-500">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-900">{u.email || "-"}</p>
                        <p className="text-gray-500">{u.phone || "-"}</p>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.role === "admin"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {u.role === "admin" ? (
                          <Shield className="h-3 w-3" />
                        ) : (
                          <User className="h-3 w-3" />
                        )}
                        {u.role === "admin" ? "مدير" : "موظف"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            u.isActive ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        />
                        {u.isActive ? "نشط" : "معطل"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString("ar-SA")}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="relative">
                        <button
                          onClick={() => setActionMenu(actionMenu === u.uid ? null : u.uid)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                        >
                          <MoreVertical className="h-5 w-5" />
                        </button>
                        
                        {actionMenu === u.uid && (
                          <div className="absolute left-0 z-10 mt-2 w-48 rounded-lg border bg-white shadow-lg">
                            <Link
                              href={`/admin/users/${u.uid}/edit`}
                              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Edit className="h-4 w-4" />
                              تعديل
                            </Link>
                            <button
                              onClick={() => handleToggleStatus(u.uid, u.isActive)}
                              className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              {u.isActive ? (
                                <>
                                  <XCircle className="h-4 w-4 text-red-500" />
                                  تعطيل الحساب
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                                  تفعيل الحساب
                                </>
                              )}
                            </button>
                            {u.username !== "admin" && (
                              <button
                                onClick={() => handleDeleteUser(u.uid, u.username)}
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                                حذف
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <Users className="mx-auto h-12 w-12 text-gray-300" />
                      <p className="mt-2 text-gray-500">لا توجد نتائج</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
