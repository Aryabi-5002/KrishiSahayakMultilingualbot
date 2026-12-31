"use client";

import Link from "next/link";

import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  MessageCircle,
  Mic,
  Sprout,
} from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">

      {/* Navbar */}

      <nav className="border-b border-slate-100 bg-white/90 backdrop-blur">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

          <Link href="/" className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
              <Sprout size={22} />
            </div>

            <span className="font-bold text-slate-900">
              Krishi Sahayak
            </span>

          </Link>

          <div className="flex items-center gap-3">

            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 sm:block"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800"
            >
              Get started
            </Link>

          </div>

        </div>

      </nav>

      {/* Hero */}

      <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50">

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

          <div>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1.5 text-xs font-semibold text-green-700 shadow-sm">
              <Bot size={14} />
              AI-powered agricultural assistance
            </div>

            <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">

              Better farming
              <span className="block text-green-700">
                starts with better advice.
              </span>

            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Get multilingual AI-powered agricultural guidance,
              crop information, market prices and government
              scheme assistance in one simple platform.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-700/20 transition hover:bg-green-800"
              >
                Get started
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Sign in
              </Link>

            </div>

          </div>

          {/* Hero card */}

          <div className="relative">

            <div className="absolute -inset-6 rounded-[40px] bg-green-200/30 blur-3xl" />

            <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-900/10">

              <div className="rounded-2xl bg-slate-50 p-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
                    <Bot size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      AI Agricultural Advisor
                    </p>

                    <p className="text-xs text-green-600">
                      Online
                    </p>
                  </div>

                </div>

                <div className="mt-6 space-y-4">

                  <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-green-700 p-4 text-sm text-white">
                    How can I control potato blight?
                  </div>

                  <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600">
                    Potato blight can be managed through preventive
                    practices, crop monitoring and appropriate
                    disease-management measures.
                  </div>

                </div>

                <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">

                  <div className="flex-1 px-2 text-xs text-slate-400">
                    Ask your agricultural question...
                  </div>

                  <div className="rounded-lg bg-green-700 p-2 text-white">
                    <ArrowRight size={15} />
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* Features */}

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">

        <div className="mx-auto max-w-2xl text-center">

          <p className="text-sm font-bold uppercase tracking-wider text-green-700">
            Everything in one place
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Tools built around farmers
          </h2>

        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">

          {[
            {
              icon: MessageCircle,
              title: "AI Advisory",
              text: "Ask agricultural questions and receive contextual guidance.",
            },
            {
              icon: Mic,
              title: "Voice Assistant",
              text: "Interact with the assistant using voice.",
            },
            {
              icon: BarChart3,
              title: "Market Prices",
              text: "Access agricultural commodity price information.",
            },
            {
              icon: CheckCircle2,
              title: "Government Schemes",
              text: "Find relevant agricultural support programs.",
            },
          ].map((feature) => {

            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <Icon size={21} />
                </div>

                <h3 className="mt-5 font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {feature.text}
                </p>

              </div>
            );
          })}

        </div>

      </section>

      {/* Footer */}

      <footer className="border-t border-slate-100 bg-slate-50">

        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">

          <p>
            © 2026 Krishi Sahayak
          </p>

          <p>
            AI Agricultural Advisory System
          </p>

        </div>

      </footer>

    </main>
  );
}