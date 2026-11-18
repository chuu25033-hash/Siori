"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROOMS } from "@/data/rooms";
import { cn } from "@/lib/cn";

export function Navigation() {
  const pathname = usePathname();
  const currentIndex = ROOMS.findIndex((room) => pathname.startsWith(room.href));

  return (
    <nav aria-label="間取り">
      <ul className="flex items-center gap-1 sm:gap-2">
        {ROOMS.map((room, index) => {
          const active = index === currentIndex;
          return (
            <li key={room.href}>
              <Link
                href={room.href}
                aria-current={active ? "page" : undefined}
                // 間取りの奥へ進むか手前へ戻るかで、襖を引く向きを変える
                transitionTypes={[index > currentIndex ? "nav-forward" : "nav-back"]}
                className={cn(
                  "relative block px-3 py-2 font-serif text-sm tracking-[0.25em] transition-colors duration-300",
                  active
                    ? "text-ink dark:text-kinari"
                    : "text-ink/50 hover:text-ink/80 dark:text-kinari/50 dark:hover:text-kinari/80",
                )}
              >
                {room.label}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-3 bottom-0.5 h-px bg-matcha transition-opacity duration-500",
                    active ? "opacity-70" : "opacity-0",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
