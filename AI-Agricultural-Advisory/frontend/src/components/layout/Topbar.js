"use client";

import {
  Menu,
  LogOut,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  logoutUser,
  getUserProfile,
} from "@/services/userApi";

export default function Topbar({ onMenuClick }) {
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  const [userName, setUserName] =
    useState("");

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const data =
          await getUserProfile();

        setUserName(data.name || "");
      } catch (error) {
        console.error(
          "Failed to load user profile:",
          error
        );
      }
    };

    loadUserProfile();
  }, []);

  const userInitial = userName
    ? userName
        .charAt(0)
        .toUpperCase()
    : "U";

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logoutUser();

      localStorage.removeItem("token");
      localStorage.removeItem(
        "access_token"
      );

      router.push("/login");
    } catch (error) {
      console.error(
        "Logout failed:",
        error
      );

      localStorage.removeItem("token");
      localStorage.removeItem(
        "access_token"
      );

      router.push("/login");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-20 border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:px-7">

      <div className="flex h-full items-center justify-between">

        <div className="flex items-center gap-4">

          <button
            onClick={onMenuClick}
            className="rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-3">

            <div className="hidden h-10 w-10 items-center justify-center rounded-xl bg-green-100 sm:flex">
              <ShieldCheck
                size={21}
                className="text-green-700"
              />
            </div>

            <div>

              <p className="text-base font-bold text-slate-900">
                Farmer Dashboard
              </p>

              <p className="mt-0.5 hidden text-xs text-slate-400 sm:block">
                Agricultural information & services
              </p>

            </div>

          </div>

        </div>

        <div className="flex items-center gap-3">

          <div className="hidden items-center gap-2 rounded-xl border border-green-100 bg-green-50 px-3.5 py-2 sm:flex">

            <span className="h-2 w-2 rounded-full bg-green-500" />

            <span className="text-xs font-medium text-green-700">
              Services available
            </span>

          </div>

          <div className="hidden h-9 w-px bg-slate-200 sm:block" />

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-800">
              {userInitial}
            </div>

            <div className="hidden min-w-0 sm:block">

              <p className="max-w-[140px] truncate text-sm font-semibold text-slate-800">
                {userName || "User"}
              </p>

              <p className="text-xs text-slate-400">
                Farmer
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="ml-1 flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
            title="Logout"
          >

            {isLoggingOut ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <LogOut size={18} />
            )}

            <span className="hidden md:inline">
              {isLoggingOut
                ? "Logging out..."
                : "Logout"}
            </span>

          </button>

        </div>

      </div>

    </header>
  );
}