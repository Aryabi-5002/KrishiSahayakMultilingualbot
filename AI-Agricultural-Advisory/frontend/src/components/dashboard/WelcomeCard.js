"use client";

import Link from "next/link";
import {
  ArrowRight,
  Sprout,
} from "lucide-react";

export default function WelcomeCard() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-green-800 p-6 text-white shadow-lg sm:p-8">

      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-green-700" />

      <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-green-900/40" />

      <div className="relative z-10 max-w-2xl">

        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
          <Sprout size={23} />
        </div>

        <p className="text-sm font-medium text-green-100">
          Good morning 👋
        </p>

        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
          How can we help your farm today?
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-green-100">
          Ask questions about crops, diseases,
          fertilizers, market prices or government
          schemes.
        </p>

        <Link
          href="/chat"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-green-800 transition hover:bg-green-50"
        >
          Ask AI Assistant
          <ArrowRight size={17} />
        </Link>

      </div>

    </div>
  );
}