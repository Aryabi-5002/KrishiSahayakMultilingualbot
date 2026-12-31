"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
BarChart3,
BookOpen,
Home,
MessageCircle,
MessageSquareText,
User,
} from "lucide-react";

import Logo from "../common/Logo";

const links = [
{
name: "Dashboard",
href: "/dashboard",
icon: Home,
},
{
name: "AI Advisory",
href: "/chat",
icon: MessageCircle,
},
{
name: "Market Prices",
href: "/market",
icon: BarChart3,
},


{
    name: "Weather",
    href: "/weather",
    icon: BookOpen,
},
{
name: "Profile",
href: "/profile",
icon: User,
},
];

export default function Sidebar() {
const pathname = usePathname();

return ( <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">


  <div className="p-5">
    <Logo />
  </div>

  <nav className="flex-1 space-y-1 px-3 py-4">

    <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
      Main menu
    </p>

    {links.map((link) => {
      const Icon = link.icon;

      const active = pathname === link.href;

      return (
        <Link
          key={link.href}
          href={link.href}
          className={`
            flex items-center gap-3 rounded-xl px-3 py-3
            text-sm font-medium transition
            ${
              active
                ? "bg-green-50 text-green-800"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }
          `}
        >
          <Icon size={19} />
          {link.name}
        </Link>
      );
    })}

  </nav>

  <div className="border-t border-slate-100 p-3">


  </div>

</aside>


);
}