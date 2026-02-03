"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getAllUsers } from "@/lib/db";
import type { UserProfile } from "@/lib/types";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Shield,
  Activity,
  Settings,
  FileText,
  CalendarDays,
  ThermometerSnowflake,
  TrendingUp,
  Clock,
} from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading, user } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    } else if (!authLoading && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [authLoading, user, isAdmin, router]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const allUsers = await getAllUsers();
        setUsers(allUsers);
      } catch (err) {
        console.error("Error loading users:", err);
      } finally {
        setLoading(false);
      }
    };
    if (isAdmin) {
      loadUsers();
    }
  }, [isAdmin]);

  if (authLoading || loading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gov-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const activeUsers = users.filter((u) => u.isActive).length;
  const admins = users.filter((u) => u.role === "admin").length;
  const employees = users.filter((u) => u.role === "employee").length;

  const quickActions = [
    {
      title: "إدارة المستخدمين",
      description: "عرض وإضافة وتعديل المستخدمين",
      icon: Users,
      href: "/admin/users",
      color: "bg-blue-500",
    },
    {
      title: "إضافة مستخدم جديد",
      description: "إنشاء حساب مستخدم جديد",
      icon: UserPlus,
      href: "/admin/users/new",
      color: "bg-emerald-500",
    },
    {
      title: "إعدادات النظام",
      description: "تكوين إعدادات التطبيق",
      icon: Settings,
      href: "/admin/settings",
      color: "bg-purple-500",
    },
  ];

  const systemModules = [
    { title: "الشكاوى", icon: FileText, href: "/complaints", count: "إدارة الشكاوى" },
    { title: "الأحداث اليومية", icon: CalendarDays, href: "/events", count: "سجل الأحداث" },
    { title: "ثلاجة الجثامين", icon: ThermometerSnowflake, href: "/corpse-storage", count: "سجل الحفظ" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">لوحة تحكم المدير</h1>
            <p className="mt-1 text-gray-600">مرحباً بك في لوحة التحكم الإدارية</p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2">
            <Shield className="h-5 w-5 text-amber-600" />
            <span className="font-medium text-amber-700">صلاحيات المدير</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">إجمالي المستخدمين</p>
                <p className="mt-1 text-3xl font-bold text-gray-900">{users.length}</p>
              </div>
              <div className="rounded-full bg-blue-100 p-3">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">المستخدمين النشطين</p>
                <p className="mt-1 text-3xl font-bold text-emerald-600">{activeUsers}</p>
              </div>
              <div className="rounded-full bg-emerald-100 p-3">
                <Activity className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">المديرين</p>
                <p className="mt-1 text-3xl font-bold text-amber-600">{admins}</p>
              </div>
              <div className="rounded-full bg-amber-100 p-3">
                <Shield className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">الموظفين</p>
                <p className="mt-1 text-3xl font-bold text-purple-600">{employees}</p>
              </div>
              <div className="rounded-full bg-purple-100 p-3">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">الإجراءات السريعة</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="card p-5 transition hover:shadow-md hover:border-gov-primary/30"
              >
                <div className="flex items-start gap-4">
                  <div className={`rounded-lg ${action.color} p-3`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{action.title}</h3>
                    <p className="mt-1 text-sm text-gray-600">{action.description}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* System Modules */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">وحدات النظام</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {systemModules.map((module) => (
              <Link
                key={module.href}
                href={module.href}
                className="card p-5 transition hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-slate-100 p-3">
                    <module.icon className="h-6 w-6 text-slate-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{module.title}</h3>
                    <p className="text-sm text-gray-500">{module.count}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">آخر المستخدمين</h2>
            <Link href="/admin/users" className="text-sm text-gov-primary hover:underline">
              عرض الكل
            </Link>
          </div>
          <div className="card overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    المستخدم
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    الدور
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    آخر دخول
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {users.slice(0, 5).map((u) => (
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
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.role === "admin"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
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
                      {u.lastLoginAt ? (
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {new Date(u.lastLoginAt).toLocaleDateString("ar-SA")}
                        </div>
                      ) : (
                        <span className="text-gray-400">لم يسجل الدخول بعد</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
