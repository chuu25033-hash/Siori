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
 * 窓辺ではヘッダー・フッターをバーにせず、窓枠の上下の暗がり（鴨居・窓台・ビネット）に直接浮かべる。
 * そのためテーマに関わらず夜の配色（明るい文字）にする。`dark` クラスで dark: バリアントを効かせる。
 */
export function FrameTone({ as: Tag, className, children }: FrameToneProps) {
  const pathname = usePathname();
  const onWood = SCENIC_ROUTES.some((route) => pathname.startsWith(route));

  return <Tag className={cn(className, onWood && "dark ink-float text-kinari")}>{children}</Tag>;
}
