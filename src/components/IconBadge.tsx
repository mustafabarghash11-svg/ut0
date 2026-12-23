import { SmartIcon } from "./SmartIcon";

export function IconBadge({
  emoji,
  size = "md",
}: {
  emoji: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: { box: "h-10 w-10", icon: "h-5 w-5" },
    md: { box: "h-14 w-14", icon: "h-7 w-7" },
    lg: { box: "h-16 w-16", icon: "h-8 w-8" },
  };

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent shadow-[inset_0_1px_0_0_oklch(1_0_0/0.06)] ${sizes[size].box}`}
    >
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-accent/10 blur-xl" />
      <SmartIcon emoji={emoji} className={`relative text-accent ${sizes[size].icon}`} />
    </div>
  );
}
