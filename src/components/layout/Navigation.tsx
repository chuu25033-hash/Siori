"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROOMS } from "@/data/rooms";
import { hasUnreadArchive } from "@/features/archive/shelf";
import { cn } from "@/lib/cn";
import { useGame } from "@/stores/GameProvider";

export function Navigation() {
  const pathname = usePathname();
  const { ready, state } = useGame();
  const currentIndex = ROOMS.findIndex((room) => pathname.startsWith(room.href));
  const hasUnread = ready && hasUnreadArchive(state);

  return (
    <nav aria-label="間取り">
      <ul className="flex items-center gap-1 sm:gap-2">
        {ROOMS.map((room, index) => {
          const active = index === currentIndex;
          const badge = room.href === "/archive" && hasUnread;
          return (
            <li key={room.href}>
              <Link
                href={room.href}
                aria-current={active ? "page" : undefined}
                // 家の奥へ進むか手前へ戻るかで、襖を引く向きを変える
                transitionTypes={[index > currentIndex ? "nav-forward" : "nav-back"]}
                className={cn(
                  "relative flex items-center px-3 py-2 pointer-coarse:min-h-11 font-serif text-sm tracking-[0.25em] transition-colors duration-300",
                  active
                    ? "text-ink dark:text-kinari"
                    : "text-ink/70 hover:text-ink/80 dark:text-kinari/60 dark:hover:text-kinari/80",
                )}
              >
                {room.label}
                {badge && (
                  <span
                    role="img"
                    aria-label="新しい記録があります"
                    className="absolute top-1.5 right-1 size-1.5 rounded-full bg-shu shadow-[0_0_6px_var(--color-shu)]"
                  />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-3 bottom-0.5 h-px bg-matcha transition-opacity duration-500 dark:bg-kohaku",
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
