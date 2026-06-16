import { useState } from "react";
import { useStore } from "@/store/index";
import type { VoteResult, Visibility } from "@/types";
import {
  Trophy,
  Users,
  Scale,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  User,
} from "lucide-react";

interface ResultDashboardProps {
  topicId: string;
  results: VoteResult[];
  visibility: Visibility;
  isClosed: boolean;
  totalMembers: number;
  votedCount: number;
}

export default function ResultDashboard({
  topicId,
  results,
  visibility,
  isClosed,
  totalMembers,
  votedCount,
}: ResultDashboardProps) {
  const [expandedOptionId, setExpandedOptionId] = useState<string | null>(null);
  const getTopicVoterDetails = useStore((s) => s.getTopicVoterDetails);
  const details = getTopicVoterDetails(topicId);

  const showResults = isClosed || visibility === "public";
  const isPublic = visibility === "public";
  const winner = results[0];
  const participationRate = totalMembers > 0 ? (votedCount / totalMembers) * 100 : 0;
  const totalWeight = details?.totalWeight ?? 0;

  if (!showResults) {
    return null;
  }

  const toggleExpand = (optionId: string) => {
    setExpandedOptionId(expandedOptionId === optionId ? null : optionId);
  };

  const getOptionVoters = (optionId: string) => {
    if (!details) return [];
    const breakdown = details.optionsBreakdown.find((o) => o.optionId === optionId);
    return breakdown?.voters ?? [];
  };

  return (
    <div className="space-y-6">
      {winner && winner.totalWeightedVotes > 0 && (
        <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-amber-500/20 via-amber-500/10 to-transparent p-6 border border-amber-500/30">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-amber-500/20">
              <Trophy className="h-8 w-8 text-amber-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-900">
                  胜出
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-1">
                {winner.optionText}
              </h3>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-amber-400">
                  {winner.percentage.toFixed(1)}%
                </span>
                <span className="text-sm text-slate-400">
                  加权票 {winner.totalWeightedVotes}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg bg-slate-800/80 p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-slate-400" />
            <span className="text-xs text-slate-400">参与率</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-white">
              {participationRate.toFixed(0)}%
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${participationRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg bg-slate-800/80 p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Scale className="h-4 w-4 text-slate-400" />
            <span className="text-xs text-slate-400">总权重</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-white">{totalWeight}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">加权票合计</p>
        </div>

        <div className="rounded-lg bg-slate-800/80 p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-4 w-4 text-slate-400" />
            <span className="text-xs text-slate-400">投票人数</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-white">{votedCount}</span>
            <span className="text-sm text-slate-500">/ {totalMembers} 人</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-slate-300">投票结果排名</h4>
        {results.map((result) => {
          const isExpanded = expandedOptionId === result.optionId;
          const voters = getOptionVoters(result.optionId);

          return (
            <div
              key={result.optionId}
              className="overflow-hidden rounded-lg bg-slate-800/60 border border-slate-700/50"
            >
              <div
                className={`p-4 ${isPublic ? "cursor-pointer hover:bg-slate-800/80 transition-colors" : ""}`}
                onClick={() => isPublic && toggleExpand(result.optionId)}
              >
                <div className="flex items-center gap-3">
                  {isPublic && (
                    <div className="text-slate-500">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </div>
                  )}

                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      result.rank === 1
                        ? "bg-amber-500/20 text-amber-400"
                        : result.rank === 2
                          ? "bg-slate-400/20 text-slate-300"
                          : result.rank === 3
                            ? "bg-orange-500/20 text-orange-400"
                            : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {result.rank}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium text-white truncate">
                        {result.optionText}
                      </span>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <span className="text-xs text-slate-500">
                          {result.totalWeightedVotes} 票
                        </span>
                        <span className="text-sm font-bold text-amber-400 w-14 text-right">
                          {result.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-500 ease-out"
                        style={{ width: `${result.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {isPublic && isExpanded && voters.length > 0 && (
                <div className="border-t border-slate-700/50 bg-slate-800/40 p-4">
                  <p className="text-xs text-slate-500 mb-3">
                    共 {voters.length} 人投了此项
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {voters.map((voter) => (
                      <div
                        key={voter.voterId}
                        className="flex items-center gap-2 rounded-md bg-slate-700/40 px-2 py-1.5"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-600">
                          <User className="h-3.5 w-3.5 text-slate-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white truncate">
                            {voter.voterName}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {voter.rank !== undefined && (
                            <span className="rounded bg-slate-600/60 px-1.5 py-0.5 text-[10px] text-slate-300">
                              第{voter.rank}名
                            </span>
                          )}
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-400">
                            {voter.weight}权
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
