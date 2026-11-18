"use client";

import { usePathname } from "next/navigation";
import { SCENIC_ROUTES } from "@/data/rooms";
import { cn } from "@/lib/cn";

type FrameToneProps = {
  as: "header" | "footer";
  className?: string;
  children: React.ReactNode;
};

/**
 * 縁側ではヘッダーが軒、フッターが板の間（どちらも濃い木）の上に載るため、
 * テーマに関わらず夜の配色（明るい文字）にする。`dark` クラスで dark: バリアントを効かせる。
 */
export function FrameTone({ as: Tag, className, children }: FrameToneProps) {
  const pathname = usePathname();
  const onWood = SCENIC_ROUTES.some((route) => pathname.startsWith(route));

  return <Tag className={cn(className, onWood && "dark text-kinari")}>{children}</Tag>;
}
