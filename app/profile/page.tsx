"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/Layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { setUserProfile, updateUserPassword, simpleHash } from "@/lib/db";
import {
  User,
  Mail,
  Phone,
  Building,
  Briefcase,
  Shield,
  Calendar,
  Clock,
  Save,
  Key,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  Edit,
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    phone: "",
    department: "",
    jobTitle: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (profile) {
      setFormData({
        displayName: profile.displayName || "",
        email: profile.email || "",
        phone: profile.phone || "",
        department: profile.department || "",
        jobTitle: profile.jobTitle || "",
      });
    }
  }, [profile]);

  if (authLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gov-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!profile) return null;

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
      await setUserProfile(profile.uid, {
        displayName: formData.displayName.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        department: formData.department.trim() || undefined,
        jobTitle: formData.jobTitle.trim() || undefined,
      });

      await refreshProfile();
      setSuccess("تم حفظ التغييرات بنجاح");
      setIsEditing(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Error updating profile:", err);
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
      await updateUserPassword(profile.uid, simpleHash(passwordData.newPassword));
      setPasswordSuccess("تم تغيير كلمة المرور بنجاح");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowPasswordForm(false);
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
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Profile Header */}
        <div className="card p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gov-primary text-3xl font-bold text-white shadow-lg">
              {profile.displayName?.charAt(0) || profile.username.charAt(0)}
            </div>
            <div className="flex-1 text-center sm:text-right">
              <h1 className="text-2xl font-bold text-gray-900">{profile.displayName}</h1>
              <p className="text-gray-500">@{profile.username}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
                    profile.role === "admin"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-blue-100 text-blue-800"
                  }`}
                >
                  <Shield className="h-4 w-4" />
                  {profile.role === "admin" ? "مدير" : "موظف"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${
                    profile.isActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      profile.isActive ? "bg-emerald-500" : "bg-red-500"
                    }`}
                  />
                  {profile.isActive ? "نشط" : "معطل"}
                </span>
              </div>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn-secondary flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                تعديل
              </button>
            )}
          </div>
        </div>

        {/* Success Messages */}
        {success && (
          <div className="flex items-center gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-700">
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm font-medium">{success}</p>
          </div>
        )}

        {passwordSuccess && (
          <div className="flex items-center gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-700">
            <CheckCircle className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm font-medium">{passwordSuccess}</p>
          </div>
        )}

        {/* Profile Info */}
        <div className="card p-6">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="font-semibold text-gray-900 border-b pb-2">تعديل المعلومات الشخصية</h3>

              {error && (
                <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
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

                <div className="sm:col-span-2">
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

              <div className="flex gap-3">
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
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      displayName: profile.displayName || "",
                      email: profile.email || "",
                      phone: profile.phone || "",
                      department: profile.department || "",
                      jobTitle: profile.jobTitle || "",
                    });
                  }}
                  className="btn-secondary"
                >
                  إلغاء
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-900 border-b pb-2">المعلومات الشخصية</h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                  <div className="rounded-lg bg-white p-2 shadow-sm">
                    <User className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">اسم المستخدم</p>
                    <p className="font-medium text-gray-900">@{profile.username}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                  <div className="rounded-lg bg-white p-2 shadow-sm">
                    <Mail className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">البريد الإلكتروني</p>
                    <p className="font-medium text-gray-900">{profile.email || "-"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                  <div className="rounded-lg bg-white p-2 shadow-sm">
                    <Phone className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">رقم الهاتف</p>
                    <p className="font-medium text-gray-900" dir="ltr">
                      {profile.phone ? `+968 ${profile.phone}` : "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                  <div className="rounded-lg bg-white p-2 shadow-sm">
                    <Building className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">القسم</p>
                    <p className="font-medium text-gray-900">{profile.department || "-"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                  <div className="rounded-lg bg-white p-2 shadow-sm">
                    <Briefcase className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">المسمى الوظيفي</p>
                    <p className="font-medium text-gray-900">{profile.jobTitle || "-"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                  <div className="rounded-lg bg-white p-2 shadow-sm">
                    <Calendar className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">تاريخ الإنشاء</p>
                    <p className="font-medium text-gray-900">
                      {new Date(profile.createdAt).toLocaleDateString("ar-SA")}
                    </p>
                  </div>
                </div>

                {profile.lastLoginAt && (
                  <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4 sm:col-span-2">
                    <div className="rounded-lg bg-white p-2 shadow-sm">
                      <Clock className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">آخر تسجيل دخول</p>
                      <p className="font-medium text-gray-900">
                        {new Date(profile.lastLoginAt).toLocaleString("ar-SA")}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Change Password */}
        <div className="card p-6">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Key className="h-5 w-5" />
              كلمة المرور
            </h3>
            {!showPasswordForm && (
              <button
                onClick={() => setShowPasswordForm(true)}
                className="text-sm text-gov-primary hover:underline"
              >
                تغيير كلمة المرور
              </button>
            )}
          </div>

          {showPasswordForm && (
            <form onSubmit={handleChangePassword} className="mt-6 space-y-6">
              {passwordError && (
                <div className="flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm font-medium">{passwordError}</p>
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
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, newPassword: e.target.value })
                      }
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
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                      }
                      className="input-field pr-10"
                      placeholder="أعد إدخال كلمة المرور"
                      disabled={changingPassword}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="btn-primary flex items-center gap-2"
                >
                  {changingPassword ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>جارٍ التغيير...</span>
                    </>
                  ) : (
                    <>
                      <Key className="h-5 w-5" />
                      <span>تغيير كلمة المرور</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordForm(false);
                    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
                    setPasswordError("");
                  }}
                  className="btn-secondary"
                >
                  إلغاء
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
