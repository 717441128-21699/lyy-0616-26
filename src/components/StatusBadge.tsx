import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface StatusBadgeProps {
  status: "draft" | "active" | "closed";
}

const config: Record<
  StatusBadgeProps["status"],
  {
    bg: string;
    text: string;
    label: string;
    pulse?: boolean;
    icon?: boolean;
  }
> = {
  draft: {
    bg: "bg-slate-600/50",
    text: "text-slate-300",
    label: "草稿",
  },
  active: {
    bg: "bg-emerald-500/20",
    text: "text-emerald-400",
    label: "进行中",
    pulse: true,
  },
  closed: {
    bg: "bg-slate-600/50",
    text: "text-slate-400",
    label: "已截止",
    icon: true,
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const c = config[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider",
        c.bg,
        c.text
      )}
    >
      {c.pulse && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
      )}
      {c.icon && <Check className="h-3 w-3" />}
      {c.label}
    </span>
  );
}
