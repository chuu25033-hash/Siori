import { cn } from "@/lib/cn";

type LanternButtonProps = React.ComponentProps<"button">;

/**
 * 玄関の開始ボタン。半透明の濃紺のガラス地に、琥珀色の細い枠線と淡い発光。
 * ホバー・フォーカスで暖かくふわっと光る（CLAUDE.md §3.1）。
 */
export function LanternButton({ className, type = "button", ...props }: LanternButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-w-52 items-center justify-center rounded-full px-8 py-3.5",
        "font-serif text-sm tracking-[0.35em] indent-[0.35em] text-kinari/90",
        "border border-kohaku/45 bg-aitetsu/35 backdrop-blur-sm",
        "shadow-[0_0_18px_color-mix(in_oklab,var(--color-kohaku)_14%,transparent),inset_0_0_12px_color-mix(in_oklab,var(--color-kohaku)_6%,transparent)]",
        "transition-[border-color,box-shadow,color,background-color] duration-700 ease-out",
        "hover:border-kohaku/80 hover:bg-aitetsu/50 hover:text-kinari",
        "hover:shadow-[0_0_36px_color-mix(in_oklab,var(--color-kohaku)_32%,transparent),inset_0_0_16px_color-mix(in_oklab,var(--color-kohaku)_12%,transparent)]",
        "focus-visible:border-kohaku/80 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-kohaku/70",
        "disabled:cursor-default",
        className,
      )}
      {...props}
    />
  );
}
