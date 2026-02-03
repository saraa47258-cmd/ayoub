"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  List,
  ClipboardList,
  Calendar,
  CalendarDays,
  ThermometerSnowflake,
  Shield,
  Users,
  User,
  LogOut,
  ChevronDown,
  Settings,
  Menu,
  X,
  Home,
  PlusCircle,
  FolderOpen,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard, group: "main" },
  { href: "/complaints/register", label: "تسجيل شكوى", icon: FileText, group: "complaints" },
  { href: "/complaints", label: "عرض الشكاوى", icon: List, group: "complaints" },
  { href: "/complaints/actions", label: "إجراءات الشكوى", icon: ClipboardList, group: "complaints" },
  { href: "/events/register", label: "تسجيل حدث يومي", icon: Calendar, group: "events" },
  { href: "/events", label: "عرض الأحداث", icon: CalendarDays, group: "events" },
  { href: "/corpse-storage/register", label: "تسجيل حفظ جثمان", icon: ThermometerSnowflake, group: "corpse" },
  { href: "/corpse-storage", label: "ثلاجة الجثامين", icon: ThermometerSnowflake, group: "corpse" },
];

// روابط التنقل السفلي للهاتف
const bottomNavItems = [
  { href: "/dashboard", label: "الرئيسية", icon: Home },
  { href: "/complaints", label: "الشكاوى", icon: FolderOpen },
  { href: "/events", label: "الأحداث", icon: CalendarDays },
  { href: "/corpse-storage", label: "الثلاجة", icon: ThermometerSnowflake },
];

export default function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, profile, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const closeMobileMenu = () => setShowMobileMenu(false);

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[var(--gov-header)] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setShowMobileMenu(true)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="فتح القائمة"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Title */}
          <h1 className="text-base font-bold tracking-tight sm:text-lg md:text-xl">
            <span className="hidden sm:inline">نظام إدارة الشكاوى والأحداث</span>
            <span className="sm:hidden">نظام الشكاوى</span>
          </h1>

          {/* Desktop Navigation */}
          <nav className="hidden flex-wrap items-center gap-1 lg:flex">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
            
            {/* Admin Link */}
            {isAdmin && (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  pathname.startsWith("/admin") ? "bg-amber-500/80" : "bg-amber-500/60 hover:bg-amber-500/80"
                }`}
              >
                <Shield className="h-4 w-4" />
                <span>الإدارة</span>
              </Link>
            )}
          </nav>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 text-sm font-medium transition hover:bg-white/20 sm:px-3 sm:py-2"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                {profile?.displayName?.charAt(0) || profile?.username?.charAt(0) || "م"}
              </div>
              <span className="hidden sm:inline">{profile?.displayName || "مستخدم"}</span>
              <ChevronDown className="h-4 w-4" />
            </button>

            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute left-0 z-20 mt-2 w-56 rounded-lg border bg-white shadow-lg">
                  {/* User Info */}
                  <div className="border-b p-4">
                    <p className="font-medium text-gray-900">{profile?.displayName}</p>
                    <p className="text-sm text-gray-500">@{profile?.username}</p>
                    <span
                      className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                        profile?.role === "admin"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {profile?.role === "admin" ? (
                        <>
                          <Shield className="h-3 w-3" />
                          مدير
                        </>
                      ) : (
                        <>
                          <User className="h-3 w-3" />
                          موظف
                        </>
                      )}
                    </span>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2">
                    <Link
                      href="/profile"
                      onClick={() => setShowUserMenu(false)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="h-4 w-4" />
                      الملف الشخصي
                    </Link>

                    {isAdmin && (
                      <>
                        <Link
                          href="/admin"
                          onClick={() => setShowUserMenu(false)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <Settings className="h-4 w-4" />
                          لوحة الإدارة
                        </Link>
                        <Link
                          href="/admin/users"
                          onClick={() => setShowUserMenu(false)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <Users className="h-4 w-4" />
                          إدارة المستخدمين
                        </Link>
                      </>
                    )}

                    <hr className="my-2" />

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      تسجيل الخروج
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide Menu */}
      {showMobileMenu && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/50 lg:hidden"
            onClick={closeMobileMenu}
          />
          <div className="fixed inset-y-0 right-0 z-50 w-72 bg-white shadow-xl lg:hidden">
            {/* Menu Header */}
            <div className="flex items-center justify-between bg-[var(--gov-header)] p-4 text-white">
              <h2 className="font-bold">القائمة</h2>
              <button
                onClick={closeMobileMenu}
                className="rounded-lg p-1 hover:bg-white/10"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* User Info in Mobile Menu */}
            <div className="border-b bg-gray-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gov-primary text-lg font-bold text-white">
                  {profile?.displayName?.charAt(0) || "م"}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{profile?.displayName}</p>
                  <p className="text-sm text-gray-500">@{profile?.username}</p>
                </div>
              </div>
            </div>

            {/* Menu Sections */}
            <div className="overflow-y-auto p-4" style={{ maxHeight: "calc(100vh - 180px)" }}>
              {/* Main Section */}
              <div className="mb-4">
                <Link
                  href="/dashboard"
                  onClick={closeMobileMenu}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition ${
                    pathname === "/dashboard"
                      ? "bg-gov-primary/10 text-gov-primary"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <LayoutDashboard className="h-5 w-5" />
                  لوحة التحكم
                </Link>
              </div>

              {/* Complaints Section */}
              <div className="mb-4">
                <p className="mb-2 px-4 text-xs font-semibold uppercase text-gray-400">الشكاوى</p>
                {navItems
                  .filter((item) => item.group === "complaints")
                  .map(({ href, label, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={closeMobileMenu}
                      className={`flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition ${
                        pathname === href || pathname.startsWith(href + "/")
                          ? "bg-gov-primary/10 text-gov-primary"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {label}
                    </Link>
                  ))}
              </div>

              {/* Events Section */}
              <div className="mb-4">
                <p className="mb-2 px-4 text-xs font-semibold uppercase text-gray-400">الأحداث اليومية</p>
                {navItems
                  .filter((item) => item.group === "events")
                  .map(({ href, label, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={closeMobileMenu}
                      className={`flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition ${
                        pathname === href || pathname.startsWith(href + "/")
                          ? "bg-gov-primary/10 text-gov-primary"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {label}
                    </Link>
                  ))}
              </div>

              {/* Corpse Storage Section */}
              <div className="mb-4">
                <p className="mb-2 px-4 text-xs font-semibold uppercase text-gray-400">ثلاجة الجثامين</p>
                {navItems
                  .filter((item) => item.group === "corpse")
                  .map(({ href, label, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={closeMobileMenu}
                      className={`flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition ${
                        pathname === href || pathname.startsWith(href + "/")
                          ? "bg-gov-primary/10 text-gov-primary"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {label}
                    </Link>
                  ))}
              </div>

              {/* Admin Section */}
              {isAdmin && (
                <div className="mb-4">
                  <p className="mb-2 px-4 text-xs font-semibold uppercase text-gray-400">الإدارة</p>
                  <Link
                    href="/admin"
                    onClick={closeMobileMenu}
                    className={`flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition ${
                      pathname === "/admin"
                        ? "bg-amber-100 text-amber-800"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Shield className="h-5 w-5" />
                    لوحة الإدارة
                  </Link>
                  <Link
                    href="/admin/users"
                    onClick={closeMobileMenu}
                    className={`flex items-center gap-3 rounded-lg px-4 py-3 font-medium transition ${
                      pathname.startsWith("/admin/users")
                        ? "bg-amber-100 text-amber-800"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Users className="h-5 w-5" />
                    إدارة المستخدمين
                  </Link>
                </div>
              )}

              {/* Profile & Logout */}
              <div className="border-t pt-4">
                <Link
                  href="/profile"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 font-medium text-gray-700 hover:bg-gray-100"
                >
                  <User className="h-5 w-5" />
                  الملف الشخصي
                </Link>
                <button
                  onClick={() => {
                    closeMobileMenu();
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-5 w-5" />
                  تسجيل الخروج
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Bottom Navigation for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-white shadow-lg lg:hidden">
        <div className="flex items-center justify-around">
          {bottomNavItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium transition ${
                  active ? "text-gov-primary" : "text-gray-500"
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "text-gov-primary" : ""}`} />
                <span>{label}</span>
              </Link>
            );
          })}
          {/* Quick Add Button */}
          <button
            onClick={() => setShowMobileMenu(true)}
            className="flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium text-gray-500"
          >
            <PlusCircle className="h-5 w-5" />
            <span>المزيد</span>
          </button>
        </div>
      </nav>

      {/* Spacer for bottom nav */}
      <div className="h-16 lg:hidden" />
    </>
  );
}
