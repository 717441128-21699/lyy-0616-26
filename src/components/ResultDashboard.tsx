import { useState } from "react";
import { useStore } from "@/store/index";
import type { VoteResult, Visibility } from "@/types";
import {
  Trophy,
  Users,
  Scale,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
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
  const getVoteValidity = useStore((s) => s.getVoteValidity);
  const details = getTopicVoterDetails(topicId);
  const validity = getVoteValidity(topicId);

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
        <div
          className={`relative overflow-hidden rounded-lg p-6 border ${
            isClosed && validity.overallValid
              ? "bg-gradient-to-br from-amber-500/20 via-amber-500/10 to-transparent border-amber-500/30"
              : isClosed && !validity.overallValid
                ? "bg-gradient-to-br from-slate-700/30 via-slate-700/10 to-transparent border-slate-600/50"
                : "bg-gradient-to-br from-sky-500/15 via-sky-500/5 to-transparent border-sky-500/20"
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${
                isClosed && validity.overallValid
                  ? "bg-amber-500/20"
                  : isClosed && !validity.overallValid
                    ? "bg-slate-600/30"
                    : "bg-sky-500/20"
              }`}
            >
              {isClosed && validity.overallValid ? (
                <Trophy className="h-8 w-8 text-amber-400" />
              ) : isClosed && !validity.overallValid ? (
                <AlertTriangle className="h-8 w-8 text-slate-400" />
              ) : (
                <Trophy className="h-8 w-8 text-sky-400" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {isClosed && validity.overallValid ? (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-900">
                    胜出
                  </span>
                ) : isClosed && !validity.overallValid ? (
                  <span className="rounded-full bg-slate-600 px-2 py-0.5 text-xs font-bold text-slate-300">
                    票数最高
                  </span>
                ) : (
                  <span className="rounded-full bg-sky-500/30 px-2 py-0.5 text-xs font-bold text-sky-300">
                    暂时领先
                  </span>
                )}
              </div>
              <h3 className="text-xl font-bold text-white mb-1">
                {winner.optionText}
              </h3>
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-3xl font-bold ${
                    isClosed && validity.overallValid
                      ? "text-amber-400"
                      : isClosed && !validity.overallValid
                        ? "text-slate-300"
                        : "text-sky-400"
                  }`}
                >
                  {winner.percentage.toFixed(1)}%
                </span>
                <span className="text-sm text-slate-400">
                  加权票 {winner.totalWeightedVotes}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-700/50">
            {isClosed && validity.overallValid ? (
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm font-medium">决策有效</span>
              </div>
            ) : isClosed && !validity.overallValid ? (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-rose-400">
                  <XCircle className="h-5 w-5" />
                  <span className="text-sm font-medium">决策无效</span>
                </div>
                {validity.reasons.map((reason, i) => (
                  <p key={i} className="text-xs text-slate-400 pl-7">
                    {reason}
                  </p>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-slate-400">
                <Clock className="h-5 w-5" />
                <span className="text-sm">投票进行中</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg bg-slate-800/80 p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-slate-400" />
            <span className="text-xs text-slate-400">参与率</span>
          </div>
          <div className="flex items-baseline gap-1">
            <span
              className={`text-2xl font-bold ${
                validity.quorumMet ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {participationRate.toFixed(0)}%
            </span>
            {validity.quorumEnabled && (
              <span className="text-xs text-slate-500">
                / {validity.quorumRequired}%
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-700 relative">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                validity.quorumMet ? "bg-emerald-500" : "bg-rose-500"
              }`}
              style={{ width: `${Math.min(participationRate, 100)}%` }}
            />
            {validity.quorumEnabled && (
              <div
                className="absolute top-0 h-full w-0.5 bg-slate-400"
                style={{ left: `${validity.quorumRequired}%` }}
              />
            )}
          </div>
          {validity.quorumEnabled && (
            <div className="mt-1 flex items-center gap-1">
              {validity.quorumMet ? (
                <CheckCircle className="h-3 w-3 text-emerald-400" />
              ) : (
                <XCircle className="h-3 w-3 text-rose-400" />
              )}
              <span className="text-[10px] text-slate-500">
                法定人数 {validity.quorumRequired}%
              </span>
            </div>
          )}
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

        <div className="rounded-lg bg-slate-800/80 p-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="h-4 w-4 text-slate-400" />
            <span className="text-xs text-slate-400">通过阈值</span>
          </div>
          <div className="flex items-baseline gap-1">
            {validity.passType !== "none" ? (
              <>
                <span
                  className={`text-2xl font-bold ${
                    validity.winnerPassed ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {validity.passThreshold}%
                </span>
                <span className="text-xs text-slate-500">要求</span>
              </>
            ) : (
              <span className="text-2xl font-bold text-slate-400">无</span>
            )}
          </div>
          {validity.passType !== "none" ? (
            <div className="mt-1 flex items-center gap-1">
              {validity.winnerPassed ? (
                <CheckCircle className="h-3 w-3 text-emerald-400" />
              ) : (
                <XCircle className="h-3 w-3 text-rose-400" />
              )}
              <span className="text-[10px] text-slate-500">
                {validity.winnerPassed ? "已通过" : "未通过"}
              </span>
            </div>
          ) : (
            <p className="mt-1 text-xs text-slate-500">简单多数胜出</p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-slate-300">投票结果排名</h4>
          {validity.passType !== "none" && (
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Scale className="h-3.5 w-3.5" />
              <span>胜出需 ≥ {validity.passThreshold}%</span>
            </div>
          )}
        </div>
        {results.map((result) => {
          const isExpanded = expandedOptionId === result.optionId;
          const voters = getOptionVoters(result.optionId);
          const hasThreshold = validity.passType !== "none";
          const passesThreshold = result.percentage >= validity.passThreshold;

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
                        <span
                          className={`text-sm font-bold w-14 text-right ${
                            hasThreshold
                              ? passesThreshold
                                ? "text-emerald-400"
                                : "text-slate-400"
                              : "text-amber-400"
                          }`}
                        >
                          {result.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="relative h-2 overflow-hidden rounded-full bg-slate-700">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${
                          hasThreshold
                            ? passesThreshold
                              ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                              : "bg-gradient-to-r from-slate-500 to-slate-400"
                            : "bg-gradient-to-r from-amber-500 to-amber-400"
                        }`}
                        style={{ width: `${result.percentage}%` }}
                      />
                      {hasThreshold && (
                        <div
                          className="absolute top-0 h-full w-0.5 bg-amber-400 z-10"
                          style={{ left: `${validity.passThreshold}%` }}
                        />
                      )}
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
