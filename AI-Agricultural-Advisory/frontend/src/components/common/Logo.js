"use client";

import Link from "next/link";
import { Sprout } from "lucide-react";

export default function Logo({ dark = false }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-700 text-white shadow-lg shadow-green-700/20">
        <Sprout size={24} strokeWidth={2.2} />
      </div>

      <div>
        <p
          className={`text-lg font-bold leading-none ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          Krishi Sahayak
        </p>

        <p
          className={`mt-1 text-[11px] ${
            dark ? "text-green-100" : "text-slate-500"
          }`}
        >
          Smart farming assistant
        </p>
      </div>
    </Link>
  );
}