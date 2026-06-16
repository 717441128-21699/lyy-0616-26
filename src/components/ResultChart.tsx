import { cn } from "@/lib/utils";
import type { VoteResult, Visibility } from "@/types";
import { Lock } from "lucide-react";

interface ResultChartProps {
  results: VoteResult[];
  visibility: Visibility;
  isClosed: boolean;
  totalVoters: number;
  votedCount: number;
}

export default function ResultChart({
  results,
  visibility,
  isClosed,
  totalVoters,
  votedCount,
}: ResultChartProps) {
  const showResults = isClosed || visibility === "public";

  if (!showResults) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg bg-slate-800/60 py-12 text-slate-400">
        <Lock className="mb-3 h-8 w-8" />
        <p className="text-sm">投票进行中，结果将在截止后公布</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>投票结果</span>
        <span>
          {votedCount}/{totalVoters} 人已投票
        </span>
      </div>
      {results.map((result) => (
        <div key={result.optionId} className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {result.rank !== undefined && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-400">
                  {result.rank}
                </span>
              )}
              <span className="text-sm text-white">{result.optionText}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {result.totalWeightedVotes} 票
              </span>
              <span className="text-sm font-bold text-amber-400">
                {result.percentage.toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-500 ease-out"
              style={{ width: `${result.percentage}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
