"use client";

import { Sprout } from "lucide-react";
import Logo from "../common/Logo";

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <div className="mx-auto flex min-h-screen max-w-7xl">

        {/* Left visual panel */}
        <div className="relative hidden w-1/2 overflow-hidden bg-green-800 p-12 lg:flex lg:flex-col lg:justify-between">

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-green-700" />

          <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-green-900/40" />

          <div className="relative z-10">
            <Logo dark />
          </div>

          <div className="relative z-10 max-w-lg text-white">

            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
              <Sprout size={34} />
            </div>

            <h2 className="text-4xl font-bold leading-tight">
              Smarter farming.
              <br />
              Better decisions.
            </h2>

            <p className="mt-5 text-base leading-7 text-green-100">
              Get AI-powered agricultural guidance,
              market information and government
              scheme assistance in one place.
            </p>

          </div>

          <p className="relative z-10 text-sm text-green-200">
            AI Agricultural Advisory System
          </p>

        </div>

        {/* Form panel */}
        <div className="flex w-full items-center justify-center px-5 py-10 lg:w-1/2 lg:px-12">

          <div className="w-full max-w-md">

            <div className="mb-8 lg:hidden">
              <Logo />
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">

              <h1 className="text-2xl font-bold text-slate-900">
                {title}
              </h1>

              {subtitle && (
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {subtitle}
                </p>
              )}

              <div className="mt-7">
                {children}
              </div>

            </div>

            {footer && (
              <div className="mt-6 text-center text-sm text-slate-500">
                {footer}
              </div>
            )}

          </div>

        </div>

      </div>
    </main>
  );
}