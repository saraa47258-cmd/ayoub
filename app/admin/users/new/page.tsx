"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { createUserProfile, getUserByUsername, simpleHash } from "@/lib/db";
import type { UserRole } from "@/lib/types";
import {
  UserPlus,
  ArrowRight,
  User,
  Lock,
  Mail,
  Phone,
  Building,
  Briefcase,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

export default function NewUserPage() {
  const router = useRouter();
  const { isAdmin, profile } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    displayName: "",
    email: "",
    phone: "",
    department: "",
    jobTitle: "",
    role: "employee" as UserRole,
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!isAdmin) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-16 w-16 text-red-500" />
          <p className="mt-4 text-lg text-gray-600">غير مصرح لك بالوصول لهذه الصفحة</p>
        </div>
      </AppLayout>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!formData.username.trim()) {
      setError("الرجاء إدخال اسم المستخدم");
      return;
    }

    if (!formData.displayName.trim()) {
      setError("الرجاء إدخال الاسم الكامل");
      return;
    }

    if (!formData.password) {
      setError("الرجاء إدخال كلمة المرور");
      return;
    }

    if (formData.password.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("كلمة المرور غير متطابقة");
      return;
    }

    setLoading(true);

    try {
      // Check if username exists
      const existingUser = await getUserByUsername(formData.username.trim());
      if (existingUser) {
        setError("اسم المستخدم موجود مسبقاً");
        setLoading(false);
        return;
      }

      // Create user
      const uid = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      await createUserProfile({
        uid,
        username: formData.username.trim(),
        displayName: formData.displayName.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        department: formData.department.trim() || undefined,
        jobTitle: formData.jobTitle.trim() || undefined,
        role: formData.role,
        isActive: true,
        createdBy: profile?.uid,
        passwordHash: simpleHash(formData.password),
      });

      setSuccess(true);
      setTimeout(() => {
        router.push("/admin/users");
      }, 1500);
    } catch (err) {
      console.error("Error creating user:", err);
      setError("حدث خطأ أثناء إنشاء المستخدم");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <div className="rounded-full bg-emerald-100 p-4">
            <CheckCircle className="h-16 w-16 text-emerald-500" />
          </div>
          <p className="mt-4 text-xl font-semibold text-gray-900">تم إنشاء المستخدم بنجاح!</p>
          <p className="mt-2 text-gray-600">جارٍ التحويل لصفحة المستخدمين...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link
            href="/admin/users"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <ArrowRight className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إضافة مستخدم جديد</h1>
            <p className="text-gray-600">إنشاء حساب مستخدم جديد في النظام</p>
          </div>
        </div>

        {/* Form */}
        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 border-b pb-2">معلومات الحساب</h3>
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    اسم المستخدم <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="input-field pr-10"
                      placeholder="مثال: ahmed123"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    الاسم الكامل <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    className="input-field"
                    placeholder="الاسم الرباعي"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="input-field pr-10 pl-10"
                      placeholder="6 أحرف على الأقل"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    تأكيد كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="input-field pr-10"
                      placeholder="أعد إدخال كلمة المرور"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  الدور <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="input-field"
                  disabled={loading}
                >
                  <option value="employee">موظف</option>
                  <option value="admin">مدير</option>
                </select>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 border-b pb-2">معلومات الاتصال (اختياري)</h3>
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    البريد الإلكتروني
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input-field pr-10"
                      placeholder="example@domain.com"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    رقم الهاتف
                  </label>
                  <div className="relative flex">
                    <span className="inline-flex items-center gap-1 rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-600">
                      <Phone className="h-4 w-4" />
                      968+
                    </span>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 8) })}
                      className="input-field rounded-r-none"
                      placeholder="9XXXXXXX"
                      disabled={loading}
                      dir="ltr"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">أدخل 8 أرقام بدون فتح الخط</p>
                </div>
              </div>
            </div>

            {/* Work Info */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 border-b pb-2">معلومات العمل (اختياري)</h3>
              
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    القسم
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <Building className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="input-field pr-10"
                      placeholder="القسم أو الإدارة"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    المسمى الوظيفي
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                      <Briefcase className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={formData.jobTitle}
                      onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                      className="input-field pr-10"
                      placeholder="المسمى الوظيفي"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>جارٍ الإنشاء...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5" />
                    <span>إنشاء المستخدم</span>
                  </>
                )}
              </button>
              <Link href="/admin/users" className="btn-secondary">
                إلغاء
              </Link>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
