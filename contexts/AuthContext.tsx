"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { UserProfile } from "@/lib/types";
import { getUserByUsername, updateUserLastLogin, simpleHash, createUserProfile, getUserProfile } from "@/lib/db";

interface AuthContextType {
  user: { uid: string } | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "auth_user";

// إنشاء مستخدم المدير الافتراضي عند أول تشغيل
async function ensureAdminExists() {
  const adminUser = await getUserByUsername("admin");
  if (!adminUser) {
    await createUserProfile({
      uid: "admin-default",
      username: "admin",
      displayName: "المدير العام",
      role: "admin",
      isActive: true,
      passwordHash: simpleHash("admin123"),
    });
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<{ uid: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // تحميل المستخدم من التخزين المحلي عند بدء التطبيق
  useEffect(() => {
    const init = async () => {
      try {
        await ensureAdminExists();
        
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          const userProfile = await getUserProfile(parsed.uid);
          if (userProfile && userProfile.isActive) {
            setUser({ uid: parsed.uid });
            setProfile(userProfile);
          } else {
            localStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch (err) {
        console.error("Error initializing auth:", err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setError(null);
    try {
      const userWithPassword = await getUserByUsername(username);
      
      if (!userWithPassword) {
        return { success: false, error: "اسم المستخدم غير موجود" };
      }

      if (!userWithPassword.isActive) {
        return { success: false, error: "الحساب معطل. تواصل مع المدير" };
      }

      const passwordHash = simpleHash(password);
      if (userWithPassword.passwordHash !== passwordHash) {
        return { success: false, error: "كلمة المرور غير صحيحة" };
      }

      // تسجيل الدخول ناجح
      await updateUserLastLogin(userWithPassword.uid);
      
      const { passwordHash: _, ...profileData } = userWithPassword;
      setUser({ uid: userWithPassword.uid });
      setProfile(profileData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ uid: userWithPassword.uid }));
      
      return { success: true };
    } catch (err) {
      console.error("Login error:", err);
      return { success: false, error: "حدث خطأ أثناء تسجيل الدخول" };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const updatedProfile = await getUserProfile(user.uid);
    if (updatedProfile) {
      setProfile(updatedProfile);
    }
  }, [user]);

  const value: AuthContextType = {
    user,
    profile,
    loading,
    error,
    isAdmin: profile?.role === "admin",
    login,
    logout,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
