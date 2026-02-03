"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/Layout/AppLayout";
import { getDashboardStats } from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, FolderOpen, FolderCheck, CalendarDays } from "lucide-react";

const INITIAL_STATS = {
  totalComplaints: 0,
  openComplaints: 0,
  closedComplaints: 0,
  inProgressComplaints: 0,
  totalDailyEvents: 0,
};

export default function DashboardPage() {
  const router = useRouter();
  const { profile, user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);

  const createdBy = useMemo(
    () => (profile?.role === "employee" ? profile.uid : undefined),
    [profile?.role, profile?.uid]
  );

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getDashboardStats(createdBy);
        if (!cancelled) setStats(data);
      } catch (err) {
        if (!cancelled) console.error("Error loading stats:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [createdBy, user]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">لوحة التحكم</h2>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gov-primary border-t-transparent" />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">إجمالي الشكاوى</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stats.totalComplaints}</p>
                </div>
                <div className="rounded-full bg-gov-primary/10 p-3">
                  <FileText className="h-6 w-6 text-gov-primary" />
                </div>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">حالات مفتوحة</p>
                  <p className="mt-1 text-2xl font-bold text-amber-600">{stats.openComplaints}</p>
                </div>
                <div className="rounded-full bg-amber-100 p-3">
                  <FolderOpen className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">قيد الإجراء</p>
                  <p className="mt-1 text-2xl font-bold text-blue-600">{stats.inProgressComplaints}</p>
                </div>
                <div className="rounded-full bg-blue-100 p-3">
                  <FolderOpen className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">حالات مغلقة</p>
                  <p className="mt-1 text-2xl font-bold text-emerald-600">{stats.closedComplaints}</p>
                </div>
                <div className="rounded-full bg-emerald-100 p-3">
                  <FolderCheck className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </div>
            <div className="card p-5 sm:col-span-2 lg:col-span-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">إجمالي الأحداث اليومية</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stats.totalDailyEvents}</p>
                </div>
                <div className="rounded-full bg-slate-100 p-3">
                  <CalendarDays className="h-6 w-6 text-gray-600" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
