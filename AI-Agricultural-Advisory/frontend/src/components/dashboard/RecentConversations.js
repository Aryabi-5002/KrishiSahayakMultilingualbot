"use client";

import Link from "next/link";

import {
  ArrowRight,
  MessageCircle,
} from "lucide-react";

const conversations = [
  {
    title: "Potato disease management",
    time: "Today",
  },
  {
    title: "Fertilizer recommendation",
    time: "Yesterday",
  },
  {
    title: "Mustard cultivation guidance",
    time: "2 days ago",
  },
];

export default function RecentConversations() {
  return (
    <section className="mt-8">

      <div className="mb-4 flex items-center justify-between">

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Recent conversations
          </h2>

          <p className="text-sm text-slate-500">
            Continue where you left off.
          </p>
        </div>

        <Link
          href="/chat"
          className="text-sm font-semibold text-green-700"
        >
          View all
        </Link>

      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        {conversations.map((conversation, index) => (
          <Link
            key={conversation.title}
            href="/chat"
            className={`flex items-center gap-4 p-4 transition hover:bg-slate-50 ${
              index !== conversations.length - 1
                ? "border-b border-slate-100"
                : ""
            }`}
          >

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <MessageCircle size={18} />
            </div>

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-semibold text-slate-800">
                {conversation.title}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {conversation.time}
              </p>

            </div>

            <ArrowRight
              size={17}
              className="text-slate-300"
            />

          </Link>
        ))}

      </div>

    </section>
  );
}