"use client";

import { BookOpen, FileText, Layers, ListOrdered, Sparkles, Timer } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Daily", icon: Sparkles },
  { href: "/practice", label: "Review", icon: Layers },
  { href: "/build", label: "Build", icon: ListOrdered },
  { href: "/text", label: "Text", icon: FileText },
  { href: "/dictionary", label: "Dictionary", icon: BookOpen },
  { href: "/note", label: "5 min", icon: Timer },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);

          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center gap-1 px-0.5 py-2.5 text-[10px] font-medium leading-tight tracking-tight transition-colors min-[380px]:text-xs min-[380px]:tracking-normal ${
                  isActive ? "text-accent" : "text-muted hover:text-ink"
                }`}
              >
                <Icon className="size-5" strokeWidth={isActive ? 2.4 : 2} />
                <span className="max-w-full text-center">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
