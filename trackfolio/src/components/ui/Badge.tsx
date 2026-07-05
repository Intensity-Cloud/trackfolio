import type { ReactNode } from "react";
import clsx from "clsx";

interface BadgeProps {
  children: ReactNode;
  tone?: "neutral" | "brass" | "arc" | "green" | "red" | "violet";
  size?: "xs" | "sm";
  className?: string;
}

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  neutral: "bg-surface-hover text-ink-dim border-hairline",
  brass: "bg-[color:var(--color-brass)]/12 text-brass border-[color:var(--color-brass)]/30",
  arc: "bg-[color:var(--color-arc)]/12 text-arc border-[color:var(--color-arc)]/30",
  green: "bg-[color:var(--color-signal-green)]/12 text-[color:var(--color-signal-green)] border-[color:var(--color-signal-green)]/30",
  red: "bg-[color:var(--color-signal-red)]/12 text-[color:var(--color-signal-red)] border-[color:var(--color-signal-red)]/30",
  violet: "bg-[color:var(--color-signal-violet)]/12 text-[color:var(--color-signal-violet)] border-[color:var(--color-signal-violet)]/30",
};

export function Badge({ children, tone = "neutral", size = "xs", className }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full border font-medium leading-none whitespace-nowrap",
        size === "xs" ? "px-2 py-1 text-[10px] tracking-wide uppercase" : "px-2.5 py-1 text-xs",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
