"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProfile, setUserProfile, updateUserPassword, simpleHash } from "@/lib/db";
import type { UserProfile, UserRole } from "@/lib/types";
import {
  Save,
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
  Key,
} from "lucide-react";

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;
  const { isAdmin } = useAuth();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    phone: "",
    department: "",
    jobTitle: "",
    role: "employee" as UserRole,
    isActive: true,
  });

  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await getUserProfile(userId);
        if (userData) {
          setUser(userData);
          setFormData({
            displayName: userData.displayName || "",
            email: userData.email || "",
            phone: userData.phone || "",
            department: userData.department || "",
            jobTitle: userData.jobTitle || "",
            role: userData.role,
            isActive: userData.isActive,
          });
        }
      } catch (err) {
        console.error("Error loading user:", err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [userId]);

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

  if (loading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gov-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-16 w-16 text-gray-400" />
          <p className="mt-4 text-lg text-gray-600">المستخدم غير موجود</p>
          <Link href="/admin/users" className="mt-4 btn-primary">
            العودة للمستخدمين
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.displayName.trim()) {
      setError("الرجاء إدخال الاسم الكامل");
      return;
    }

    setSaving(true);

    try {
      await setUserProfile(userId, {
        displayName: formData.displayName.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        department: formData.department.trim() || undefined,
        jobTitle: formData.jobTitle.trim() || undefined,
        role: formData.role,
        isActive: formData.isActive,
      });

      setSuccess("تم حفظ التغييرات بنجاح");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Error updating user:", err);
      setError("حدث خطأ أثناء حفظ التغييرات");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwordData.newPassword) {
      setPasswordError("الرجاء إدخال كلمة المرور الجديدة");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("كلمة المرور غير متطابقة");
      return;
    }

    setChangingPassword(true);

    try {
      await updateUserPassword(userId, simpleHash(passwordData.newPassword));
      setPasswordSuccess("تم تغيير كلمة المرور بنجاح");
      setPasswordData({ newPassword: "", confirmPassword: "" });
      setTimeout(() => setPasswordSuccess(""), 3000);
    } catch (err) {
      console.error("Error changing password:", err);
      setPasswordError("حدث خطأ أثناء تغيير كلمة المرور");
    } finally {
      setChangingPassword(false);
    }
  };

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
            <h1 className="text-2xl font-bold text-gray-900">تعديل المستخدم</h1>
            <p className="text-gray-600">@{user.username}</p>
          </div>
        </div>

        {/* User Info Form */}
        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="font-semibold text-gray-900 border-b pb-2">معلومات المستخدم</h3>

            {error && (
              <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-700">
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm font-medium">{success}</p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  اسم المستخدم
                </label>
                <input
                  type="text"
                  value={user.username}
                  className="input-field bg-gray-100"
                  disabled
                />
                <p className="mt-1 text-xs text-gray-500">لا يمكن تغيير اسم المستخدم</p>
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
                  disabled={saving}
                />
              </div>
            </div>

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
                    disabled={saving}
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
                    disabled={saving}
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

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
                    disabled={saving}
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
                    disabled={saving}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  الدور
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="input-field"
                  disabled={saving || user.username === "admin"}
                >
                  <option value="employee">موظف</option>
                  <option value="admin">مدير</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  حالة الحساب
                </label>
                <select
                  value={formData.isActive ? "active" : "inactive"}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.value === "active" })}
                  className="input-field"
                  disabled={saving || user.username === "admin"}
                >
                  <option value="active">نشط</option>
                  <option value="inactive">معطل</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>جارٍ الحفظ...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" />
                    <span>حفظ التغييرات</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="card p-6">
          <form onSubmit={handleChangePassword} className="space-y-6">
            <h3 className="font-semibold text-gray-900 border-b pb-2 flex items-center gap-2">
              <Key className="h-5 w-5" />
              تغيير كلمة المرور
            </h3>

            {passwordError && (
              <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm font-medium">{passwordError}</p>
              </div>
            )}

            {passwordSuccess && (
              <div className="flex items-center gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-700">
                <CheckCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm font-medium">{passwordSuccess}</p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="input-field pr-10 pl-10"
                    placeholder="6 أحرف على الأقل"
                    disabled={changingPassword}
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
                  تأكيد كلمة المرور
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="input-field pr-10"
                    placeholder="أعد إدخال كلمة المرور"
                    disabled={changingPassword}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="btn-secondary flex items-center gap-2"
            >
              {changingPassword ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
                  <span>جارٍ التغيير...</span>
                </>
              ) : (
                <>
                  <Key className="h-5 w-5" />
                  <span>تغيير كلمة المرور</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
