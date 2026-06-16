import { cn } from "@/lib/utils";
import type { VoteTopic } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import ProgressBar from "@/components/ProgressBar";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { zhCN } from "date-fns/locale/zh-CN";
import { Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";

interface VoteCardProps {
  topic: VoteTopic;
  votedCount: number;
  totalMembers: number;
}

const borderColors: Record<VoteTopic["status"], string> = {
  active: "border-l-emerald-500",
  closed: "border-l-slate-500",
  draft: "border-l-amber-500",
};

const ruleLabels: Record<string, string> = {
  single: "单选",
  multiple: "多选",
  ranked: "排序",
};

export default function VoteCard({
  topic,
  votedCount,
  totalMembers,
}: VoteCardProps) {
  const deadline = formatDistanceToNow(topic.deadline, {
    addSuffix: true,
    locale: zhCN,
  });

  return (
    <Link
      to={`/vote/${topic.id}`}
      className={cn(
        "block rounded-lg border-l-4 bg-slate-800/80 p-5 transition-transform hover:scale-[1.02]",
        borderColors[topic.status]
      )}
    >
      <div className="mb-3 flex items-start justify-between">
        <h3 className="text-lg font-bold text-white">{topic.title}</h3>
        <StatusBadge status={topic.status} />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-400">
          {topic.projectId}
        </span>
        {topic.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-400"
          >
            {tag}
          </span>
        ))}
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs",
            topic.visibility === "public"
              ? "text-slate-400"
              : "text-slate-500"
          )}
        >
          {topic.visibility === "public" ? (
            <Eye className="h-3 w-3" />
          ) : (
            <EyeOff className="h-3 w-3" />
          )}
        </span>
        <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
          {ruleLabels[topic.rule.type]}
        </span>
      </div>

      <ProgressBar current={votedCount} total={totalMembers} showLabel />

      <p className="mt-2 text-xs text-slate-500">截止: {deadline}</p>
    </Link>
  );
}
