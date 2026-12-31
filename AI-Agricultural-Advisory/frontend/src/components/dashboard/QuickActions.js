"use client";

import Link from "next/link";

import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  MessageCircle,
  Mic,
} from "lucide-react";

const actions = [
  {
    title: "Ask AI",
    description: "Get agricultural guidance",
    href: "/chat",
    icon: MessageCircle,
  },
  {
    title: "Voice Assistant",
    description: "Ask using your voice",
    href: "/chat",
    icon: Mic,
  },
  {
    title: "Market Prices",
    description: "Check current prices",
    href: "/market",
    icon: BarChart3,
  },
  {
    title: "Government Schemes",
    description: "Explore available schemes",
    href: "/schemes",
    icon: BookOpen,
  },
];

export default function QuickActions() {
  return (
    <section className="mt-8">

      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">
          Quick actions
        </h2>

        <p className="text-sm text-slate-500">
          Get started with the tools you need.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              href={action.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
            >

              <div className="flex items-start justify-between">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-300 transition group-hover:text-green-700"
                />

              </div>

              <h3 className="mt-5 font-semibold text-slate-900">
                {action.title}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {action.description}
              </p>

            </Link>
          );
        })}

      </div>

    </section>
  );
}