import { useState } from "react";
import { useStore } from "@/store/index";
import type { VoteResult, Visibility, DecisionRecord } from "@/types";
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
  ClipboardList,
  Edit3,
  Save,
  Plus,
  AlertOctagon,
  Lightbulb,
} from "lucide-react";

interface ResultDashboardProps {
  topicId: string;
  results: VoteResult[];
  visibility: Visibility;
  isClosed: boolean;
  totalMembers: number;
  votedCount: number;
  creatorId?: string;
}

export default function ResultDashboard({
  topicId,
  results,
  visibility,
  isClosed,
  totalMembers,
  votedCount,
  creatorId,
}: ResultDashboardProps) {
  const [expandedOptionId, setExpandedOptionId] = useState<string | null>(null);
  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [recordForm, setRecordForm] = useState<Partial<DecisionRecord>>({
    conclusion: "inconclusive",
    summary: "",
    keyVotes: "",
    reasons: [],
    ownerId: "",
    ownerName: "",
    notes: "",
  });
  const getTopicVoterDetails = useStore((s) => s.getTopicVoterDetails);
  const getVoteValidity = useStore((s) => s.getVoteValidity);
  const getTopicById = useStore((s) => s.getTopicById);
  const saveDecisionRecord = useStore((s) => s.saveDecisionRecord);
  const storeMembers = useStore((s) => s.members);
  const currentUserId = useStore((s) => s.currentUserId);
  const details = getTopicVoterDetails(topicId);
  const validity = getVoteValidity(topicId);
  const topic = getTopicById(topicId);
  const decisionRecord = topic?.decisionRecord;

  const showResults = isClosed || visibility === "public";
  const isPublic = visibility === "public";
  const winner = results[0];
  const participationRate = totalMembers > 0 ? (votedCount / totalMembers) * 100 : 0;
  const totalWeight = details?.totalWeight ?? 0;
  const isCreator = creatorId ? currentUserId === creatorId : currentUserId === topic?.createdBy;
  const hasZeroVotes = participationRate === 0;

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

  const enterEditMode = () => {
    if (decisionRecord) {
      setRecordForm({
        conclusion: decisionRecord.conclusion,
        summary: decisionRecord.summary,
        keyVotes: decisionRecord.keyVotes,
        reasons: [...decisionRecord.reasons],
        ownerId: decisionRecord.ownerId ?? "",
        ownerName: decisionRecord.ownerName ?? "",
        notes: decisionRecord.notes,
      });
    } else {
      setRecordForm({
        conclusion: "inconclusive",
        summary: "",
        keyVotes: "",
        reasons: [],
        ownerId: "",
        ownerName: "",
        notes: "",
      });
    }
    setIsEditingRecord(true);
  };

  const handleSaveRecord = () => {
    const member = storeMembers.find((m) => m.id === recordForm.ownerId);
    const ownerName = recordForm.ownerId && member ? member.name : recordForm.ownerName ?? "";
    saveDecisionRecord(topicId, {
      ...recordForm,
      ownerName,
    } as DecisionRecord);
    setIsEditingRecord(false);
  };

  const addReason = () => {
    setRecordForm((prev) => ({
      ...prev,
      reasons: [...(prev.reasons ?? []), ""],
    }));
  };

  const removeReason = (index: number) => {
    setRecordForm((prev) => ({
      ...prev,
      reasons: (prev.reasons ?? []).filter((_, i) => i !== index),
    }));
  };

  const updateReason = (index: number, value: string) => {
    setRecordForm((prev) => ({
      ...prev,
      reasons: (prev.reasons ?? []).map((r, i) => (i === index ? value : r)),
    }));
  };

  return (
    <div className="space-y-6">
      {hasZeroVotes && isClosed && (
        <div className="rounded-lg bg-rose-500/20 border border-rose-500/40 p-4 flex items-start gap-3">
          <AlertOctagon className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-rose-300 font-semibold">⚠ 无人参与投票</h4>
            <p className="text-rose-400/80 text-sm mt-1">
              参与率为 0%，无法形成有效决策。请检查投票通知是否送达，或延长投票期限。
            </p>
          </div>
        </div>
      )}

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
        {hasZeroVotes ? (
          <div className="rounded-lg bg-slate-800/40 border border-slate-700/40 p-8 text-center">
            <div className="flex justify-center mb-3">
              <Lightbulb className="h-10 w-10 text-slate-500" />
            </div>
            <p className="text-slate-400 font-medium">尚无投票记录</p>
            <p className="text-xs text-slate-500 mt-1">等待成员参与投票后将显示结果</p>
          </div>
        ) : (
          results.map((result) => {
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
        })
      )}
      </div>

      {isClosed && (
        <div className="rounded-lg bg-gradient-to-br from-indigo-500/15 via-indigo-500/5 to-transparent border border-indigo-500/25 overflow-hidden">
          <div className="p-5 border-b border-indigo-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20">
                <ClipboardList className="h-5 w-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">决策记录卡</h3>
                <p className="text-xs text-slate-400">记录投票后的最终决策与后续行动</p>
              </div>
            </div>
            {decisionRecord && isCreator && !isEditingRecord && (
              <button
                onClick={enterEditMode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-700/60 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5" />
                编辑
              </button>
            )}
          </div>

          {isEditingRecord ? (
            <div className="p-5 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">结论</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="conclusion"
                      value="passed"
                      checked={recordForm.conclusion === "passed"}
                      onChange={() => setRecordForm((p) => ({ ...p, conclusion: "passed" }))}
                      className="text-emerald-500 focus:ring-emerald-500"
                    />
                    <span className="text-sm text-slate-300">通过</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="conclusion"
                      value="rejected"
                      checked={recordForm.conclusion === "rejected"}
                      onChange={() => setRecordForm((p) => ({ ...p, conclusion: "rejected" }))}
                      className="text-rose-500 focus:ring-rose-500"
                    />
                    <span className="text-sm text-slate-300">否决</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="conclusion"
                      value="inconclusive"
                      checked={recordForm.conclusion === "inconclusive"}
                      onChange={() => setRecordForm((p) => ({ ...p, conclusion: "inconclusive" }))}
                      className="text-slate-500 focus:ring-slate-500"
                    />
                    <span className="text-sm text-slate-300">待定</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">总结摘要</label>
                <input
                  type="text"
                  value={recordForm.summary ?? ""}
                  onChange={(e) => setRecordForm((p) => ({ ...p, summary: e.target.value }))}
                  placeholder="最终结论的简短描述..."
                  className="w-full px-3 py-2 rounded-md bg-slate-800/80 border border-slate-600 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">关键票数</label>
                <input
                  type="text"
                  value={recordForm.keyVotes ?? ""}
                  onChange={(e) => setRecordForm((p) => ({ ...p, keyVotes: e.target.value }))}
                  placeholder="简述影响决策的关键票数..."
                  className="w-full px-3 py-2 rounded-md bg-slate-800/80 border border-slate-600 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-slate-300">原因分析</label>
                  <button
                    onClick={addReason}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-700/60 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                    添加原因
                  </button>
                </div>
                <div className="space-y-2">
                  {(recordForm.reasons ?? []).length === 0 ? (
                    <p className="text-xs text-slate-500 italic">暂无原因，点击上方按钮添加</p>
                  ) : (
                    (recordForm.reasons ?? []).map((reason, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={reason}
                          onChange={(e) => updateReason(idx, e.target.value)}
                          placeholder={`原因 ${idx + 1}...`}
                          className="flex-1 px-3 py-2 rounded-md bg-slate-800/80 border border-slate-600 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                        <button
                          onClick={() => removeReason(idx)}
                          className="px-3 py-2 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-sm transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">后续负责人</label>
                <select
                  value={recordForm.ownerId ?? ""}
                  onChange={(e) => setRecordForm((p) => ({ ...p, ownerId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-md bg-slate-800/80 border border-slate-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">— 未指定 —</option>
                  {storeMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">复盘备注</label>
                <textarea
                  value={recordForm.notes ?? ""}
                  onChange={(e) => setRecordForm((p) => ({ ...p, notes: e.target.value }))}
                  rows={3}
                  placeholder="多行文备注，记录复盘要点、后续计划等..."
                  className="w-full px-3 py-2 rounded-md bg-slate-800/80 border border-slate-600 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y"
                />
              </div>

              <button
                onClick={handleSaveRecord}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold text-sm transition-colors"
              >
                <Save className="h-4 w-4" />
                保存决策记录
              </button>
            </div>
          ) : decisionRecord ? (
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <p className="text-xs text-slate-400 mb-1">结论</p>
                  {decisionRecord.conclusion === "passed" ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-semibold border border-emerald-500/30">
                      ✓ 通过
                    </span>
                  ) : decisionRecord.conclusion === "rejected" ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 text-sm font-semibold border border-rose-500/30">
                      ✗ 否决
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-600/40 text-slate-300 text-sm font-semibold border border-slate-500/30">
                      — 待定
                    </span>
                  )}
                </div>
                {decisionRecord.updatedAt > 0 && (
                  <p className="text-xs text-slate-500">
                    更新于 {new Date(decisionRecord.updatedAt).toLocaleString("zh-CN")}
                  </p>
                )}
              </div>

              {decisionRecord.summary && (
                <div>
                  <p className="text-xs text-slate-400 mb-1">总结</p>
                  <p className="text-sm text-slate-200">{decisionRecord.summary}</p>
                </div>
              )}

              {decisionRecord.keyVotes && (
                <div>
                  <p className="text-xs text-slate-400 mb-1">关键票数</p>
                  <p className="text-sm text-slate-200">{decisionRecord.keyVotes}</p>
                </div>
              )}

              {decisionRecord.reasons && decisionRecord.reasons.length > 0 && (
                <div>
                  <p className="text-xs text-slate-400 mb-2">原因分析</p>
                  <div className="flex flex-wrap gap-2">
                    {decisionRecord.reasons.map((reason, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-700/50 text-slate-300 text-xs border border-slate-600/50"
                      >
                        <span className="text-indigo-400 font-semibold">•</span>
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {decisionRecord.ownerName && (
                <div>
                  <p className="text-xs text-slate-400 mb-2">后续负责人</p>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/20 border border-violet-500/30">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-500/30">
                      <User className="h-3.5 w-3.5 text-violet-300" />
                    </div>
                    <span className="text-sm font-medium text-violet-200">
                      {decisionRecord.ownerName}
                    </span>
                  </div>
                </div>
              )}

              {decisionRecord.notes && (
                <div>
                  <p className="text-xs text-slate-400 mb-1">复盘备注</p>
                  <div className="rounded-md bg-slate-800/60 border border-slate-700/50 p-3">
                    <p className="text-sm text-slate-300 whitespace-pre-wrap">
                      {decisionRecord.notes}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : isCreator ? (
            <div className="p-6 text-center">
              <div className="flex justify-center mb-3">
                <ClipboardList className="h-12 w-12 text-indigo-400/50" />
              </div>
              <h4 className="text-white font-semibold mb-1">创建决策记录</h4>
              <p className="text-sm text-slate-400 mb-4">
                作为发起人，您可以记录本次投票的最终决策与后续安排
              </p>
              <button
                onClick={enterEditMode}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold text-sm transition-colors"
              >
                <Edit3 className="h-4 w-4" />
                创建决策记录
              </button>
            </div>
          ) : (
            <div className="p-6 text-center">
              <div className="flex justify-center mb-3">
                <ClipboardList className="h-12 w-12 text-slate-500/50" />
              </div>
              <p className="text-slate-400 text-sm">
                发起人尚未创建决策记录
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
