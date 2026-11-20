import { cn } from "@/lib/cn";

type PaperProps = React.ComponentProps<"div">;

/** 和紙の紙面。部屋の中のカードはこれで揃える */
export function Paper({ className, ...props }: PaperProps) {
  return (
    <div
      className={cn(
        "rounded-sm border border-ink/8 bg-washi/80 shadow-[0_1px_3px_color-mix(in_oklab,var(--color-sumi)_6%,transparent)]",
        "dark:border-kinari/8 dark:bg-aitetsu/45",
        className,
      )}
      {...props}
    />
  );
}
