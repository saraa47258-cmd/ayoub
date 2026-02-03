"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import {
  Settings,
  ArrowRight,
  Database,
  Shield,
  Bell,
  Palette,
  AlertCircle,
  Construction,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading, user } = useAuth();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    } else if (!authLoading && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [authLoading, user, isAdmin, router]);

  if (authLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gov-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!isAdmin) return null;

  const settingsSections = [
    {
      title: "إعدادات قاعدة البيانات",
      description: "إدارة اتصال Firebase وقاعدة البيانات",
      icon: Database,
      status: "coming_soon",
    },
    {
      title: "إعدادات الأمان",
      description: "سياسات كلمة المرور والمصادقة",
      icon: Shield,
      status: "coming_soon",
    },
    {
      title: "الإشعارات",
      description: "إعدادات إشعارات النظام",
      icon: Bell,
      status: "coming_soon",
    },
    {
      title: "المظهر",
      description: "تخصيص ألوان ومظهر النظام",
      icon: Palette,
      status: "coming_soon",
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <ArrowRight className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إعدادات النظام</h1>
            <p className="text-gray-600">تكوين إعدادات التطبيق</p>
          </div>
        </div>

        {/* Under Construction Notice */}
        <div className="flex items-center gap-4 rounded-lg bg-amber-50 border border-amber-200 p-4">
          <Construction className="h-8 w-8 text-amber-500" />
          <div>
            <p className="font-medium text-amber-800">صفحة قيد التطوير</p>
            <p className="text-sm text-amber-700">
              الإعدادات المتقدمة ستكون متاحة في تحديث قادم
            </p>
          </div>
        </div>

        {/* Settings Sections */}
        <div className="grid gap-4 sm:grid-cols-2">
          {settingsSections.map((section) => (
            <div
              key={section.title}
              className="card p-5 opacity-60"
            >
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-gray-100 p-3">
                  <section.icon className="h-6 w-6 text-gray-500" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{section.title}</h3>
                    <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                      قريباً
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{section.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Firebase Info */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 border-b pb-2 mb-4">معلومات Firebase</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Project ID</p>
              <p className="font-mono text-sm text-gray-900">sinaw-6ff49</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Auth Domain</p>
              <p className="font-mono text-sm text-gray-900">sinaw-6ff49.firebaseapp.com</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
