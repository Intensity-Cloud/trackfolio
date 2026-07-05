import { type ButtonHTMLAttributes, forwardRef } from "react";
import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-brass text-[#14100a] hover:brightness-110 font-semibold",
  secondary: "bg-surface-raised text-ink border border-hairline hover:bg-surface-hover",
  ghost: "text-ink-dim hover:text-ink hover:bg-surface-hover",
  danger: "bg-transparent text-[color:var(--color-signal-red)] border border-[color:var(--color-signal-red)]/40 hover:bg-[color:var(--color-signal-red)]/10",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-7 px-2.5 text-xs rounded-md gap-1.5",
  md: "h-9 px-3.5 text-sm rounded-lg gap-2",
  lg: "h-11 px-5 text-sm rounded-lg gap-2",
  icon: "h-8 w-8 rounded-md justify-center",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none select-none",
          "active:scale-[0.98]",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
