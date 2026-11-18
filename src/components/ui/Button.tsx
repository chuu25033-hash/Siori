import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "quiet";

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: ButtonVariant;
};

export const buttonStyles = (variant: ButtonVariant = "quiet") =>
  cn(
    "inline-flex min-w-48 items-center justify-center rounded-sm px-6 py-3 font-sans text-sm tracking-[0.2em] indent-[0.2em]",
    "transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-matcha",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary" && "bg-matcha text-washi hover:bg-matcha/90",
    variant === "quiet" &&
      "border border-ink/20 text-ink hover:border-matcha/60 hover:bg-washi/60 dark:border-kinari/20 dark:text-kinari dark:hover:bg-aitetsu/40",
  );

export function Button({ variant = "quiet", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonStyles(variant), className)} {...props} />;
}
