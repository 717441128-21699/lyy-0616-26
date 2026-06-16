import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useStore } from "@/store/index";
import type { VoteResult, VoteTopic, Ballot } from "@/types";
import ResultDashboard from "@/components/ResultDashboard";
import CommentSection from "@/components/CommentSection";
import ProgressBar from "@/components/ProgressBar";
import StatusBadge from "@/components/StatusBadge";
import {
  ArrowLeft,
  Clock,
  Eye,
  EyeOff,
  FileDown,
  Download,
  MessageSquare,
  GripVertical,
  Check,
  Vote,
  AlertTriangle,
  Plus,
  X,
  RotateCcw,
  Paperclip,
  File,
  Link,
  Users,
  Bell,
  UserCheck,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { zhCN } from "date-fns/locale/zh-CN";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const avatarColors = [
  "bg-amber-500",
  "bg-emerald-500",
  "bg-blue-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-cyan-500",
];

function getAvatarColor(id: string) {
  return avatarColors[id.charCodeAt(0) % avatarColors.length];
}

function computeResults(
  topic: VoteTopic,
  ballots: Ballot[]
): VoteResult[] {
  const topicBallots = ballots.filter((b) => b.topicId === topic.id);
  const optionCount = topic.options.length;

  const results = topic.options.map((option) => {
    let totalWeightedVotes = 0;
    let voteCount = 0;

    for (const ballot of topicBallots) {
      if (topic.rule.type === "ranked" && ballot.rankings) {
        const rank = ballot.rankings[option.id];
        if (rank !== undefined) {
          totalWeightedVotes +=
            (optionCount - rank + 1) * ballot.weight;
          voteCount += 1;
        }
      } else {
        if (ballot.choices.includes(option.id)) {
          totalWeightedVotes += ballot.weight;
          voteCount += 1;
        }
      }
    }

    return {
      optionId: option.id,
      optionText: option.text,
      totalWeightedVotes,
      voteCount,
      percentage: 0,
    };
  });

  const totalWeight = results.reduce(
    (s, r) => s + r.totalWeightedVotes,
    0
  );
  const withPct = results.map((r) => ({
    ...r,
    percentage:
      totalWeight > 0
        ? (r.totalWeightedVotes / totalWeight) * 100
        : 0,
  }));
  withPct.sort((a, b) => b.totalWeightedVotes - a.totalWeightedVotes);
  return withPct.map((r, i) => ({ ...r, rank: i + 1 }));
}

function SortableOption({
  id,
  text,
  rank,
}: {
  id: string;
  text: string;
  rank: number;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="flex cursor-grab items-center gap-3 rounded-lg bg-slate-700 p-3 active:cursor-grabbing"
    >
      <GripVertical className="h-5 w-5 text-slate-500" />
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-xs font-bold text-amber-400">
        {rank}
      </span>
      <span className="text-white">{text}</span>
    </div>
  );
}

export default function VoteDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    voteTopics,
    ballots,
    addBallot,
    removeBallot,
    updateTopic,
    addOption,
    currentUserId,
    members,
    projects,
    hasNewOptionsSinceVote,
    closeExpiredTopics,
    exportReport,
    comments,
    getTopicResults,
    sendReminder,
  } = useStore();

  const topic = voteTopics.find((t) => t.id === id);

  const [now, setNow] = useState(Date.now());
  const nowRef = useRef(Date.now());
  const [selectedChoices, setSelectedChoices] = useState<string[]>(
    []
  );
  const [rankedOrder, setRankedOrder] = useState<string[]>([]);
  const [appendInput, setAppendInput] = useState("");
  const [showAppendInput, setShowAppendInput] = useState(false);
  const [remindedIds, setRemindedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      nowRef.current = t;
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!topic) return;
    const checkClose = setInterval(() => {
      if (topic.deadline <= Date.now() && topic.status === "active") {
        closeExpiredTopics();
      }
    }, 1000);
    return () => clearInterval(checkClose);
  }, [topic, closeExpiredTopics]);

  useEffect(() => {
    if (topic) {
      setRankedOrder(topic.options.map((o) => o.id));
    }
  }, [topic]);

  if (!topic) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-400"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <p>投票不存在</p>
      </div>
    );
  }

  useEffect(() => {
    closeExpiredTopics();
  }, [closeExpiredTopics, id]);

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const userBallot = ballots.find(
    (b) => b.topicId === topic.id && b.voterId === currentUserId
  );
  const hasVoted = !!userBallot;
  const isActive = topic.status === "active";
  const isClosed = topic.status === "closed" || topic.deadline <= nowRef.current;
  const currentMember = members.find((m) => m.id === currentUserId);

  const topicComments = comments.filter((c) => c.topicId === topic.id);
  const commentCount = topicComments.length;
  const userWeight =
    topic.weights.find((w) => w.memberId === currentUserId)?.weight ?? 1;

  const project = projects.find((p) => p.id === topic.projectId);

  const topicBallots = ballots.filter(
    (b) => b.topicId === topic.id
  );
  const votedMemberIds = new Set(topicBallots.map((b) => b.voterId));
  const totalVoters = topic.weights.length;
  const votedCount = votedMemberIds.size;

  const pendingMembers = topic.weights.filter(
    (w) => !votedMemberIds.has(w.memberId)
  );
  const hasAppendedOptions = topic.options.some((o) => o.isAppended);
  const participationRate = totalVoters > 0 ? (votedCount / totalVoters) * 100 : 0;
  const quorumEnabled = topic.rule.quorum.enabled;
  const quorumRequired = topic.rule.quorum.minParticipationRate;
  const quorumMet = quorumEnabled ? participationRate >= quorumRequired : true;
  const passConditionText =
    topic.rule.passCondition.type === "none"
      ? "无"
      : topic.rule.passCondition.type === "majority"
        ? "简单多数"
        : topic.rule.passCondition.type === "absolute_majority"
          ? "绝对多数"
          : "加权多数";

  const remaining = topic.deadline - now;
  const isExpired = remaining <= 0;
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  const results = computeResults(topic, ballots);

  const toggleChoice = (optionId: string) => {
    if (topic.rule.type === "single") {
      setSelectedChoices([optionId]);
    } else if (topic.rule.type === "multiple") {
      const max = topic.rule.maxChoices ?? topic.options.length;
      if (selectedChoices.includes(optionId)) {
        setSelectedChoices(
          selectedChoices.filter((c) => c !== optionId)
        );
      } else if (selectedChoices.length < max) {
        setSelectedChoices([...selectedChoices, optionId]);
      }
    }
  };

  const handleDragEnd = (event: { active: { id: string | number }; over: { id: string | number } | null }) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setRankedOrder((prev) => {
        const oldIndex = prev.indexOf(active.id as string);
        const newIndex = prev.indexOf(over.id as string);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  };

  const handleSubmitVote = () => {
    let choices: string[];
    let rankings: Record<string, number> | undefined;

    if (topic.rule.type === "ranked") {
      choices = rankedOrder;
      rankings = {};
      rankedOrder.forEach((id, i) => {
        rankings![id] = i + 1;
      });
    } else {
      choices = selectedChoices;
    }

    const ballot: Ballot = {
      id: crypto.randomUUID(),
      topicId: topic.id,
      voterId: currentUserId,
      voterName: currentMember?.name ?? "Unknown",
      choices,
      weight: userWeight,
      votedAt: Date.now(),
      ...(rankings ? { rankings } : {}),
    };

    addBallot(ballot);
  };

  const handleWithdraw = () => {
    removeBallot(topic.id, currentUserId);
  };

  const handleRemindMember = (memberId: string) => {
    sendReminder(topic.id, [memberId]);
    setRemindedIds((prev) => new Set(prev).add(memberId));
  };

  const handleRemindAll = () => {
    sendReminder(topic.id);
    const allPendingIds = pendingMembers.map((m) => m.memberId);
    setRemindedIds((prev) => {
      const next = new Set(prev);
      allPendingIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const handleAppendOption = () => {
    if (!appendInput.trim()) return;
    addOption(topic.id, {
      id: crypto.randomUUID(),
      text: appendInput.trim(),
      order: topic.options.length + 1,
      addedAt: Date.now(),
      isAppended: true,
    });
    setAppendInput("");
    setShowAppendInput(false);
  };

  const handleExport = () => {
    const report = exportReport(topic.id);
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const safeTitle = topic.title.replace(/[\\/:*?"<>|\s]/g, "_");
    a.download = `投票结果_${safeTitle}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const showResults = topic.status === "closed" || topic.visibility === "public";

  const optionTextMap = new Map(
    topic.options.map((o) => [o.id, o.text])
  );

  return (
    <div
      className="min-h-screen bg-slate-900 text-white"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <h1
              className="text-2xl font-bold"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {topic.title}
            </h1>
          </div>
          <StatusBadge status={topic.status} />
        </div>

        {(hasNewOptionsSinceVote(topic.id, currentUserId) ||
          (!hasVoted && hasAppendedOptions)) && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-3 text-sm text-amber-400">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span>
              {hasVoted
                ? "新增选项提示：发起人追加了新选项，您可以撤回投票后重新投票"
                : "本投票有新增选项，投票时请注意参考"}
            </span>
          </div>
        )}

        <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-slate-400">
          <span className="flex items-center gap-1">
            <Vote className="h-4 w-4" />
            {topic.rule.type === "single"
              ? "单选"
              : topic.rule.type === "multiple"
                ? `多选（最多${topic.rule.maxChoices}项）`
                : "排序投票"}
          </span>
          <span className="flex items-center gap-1">
            {topic.visibility === "public" ? (
              <>
                <Eye className="h-4 w-4" /> 公开
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4" /> 匿名
              </>
            )}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4" />
            {commentCount} 条评论
          </span>
          {quorumEnabled && (
            <span className="flex items-center gap-1">
              {quorumMet ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <X className="h-4 w-4 text-rose-400" />
              )}
              法定人数: {quorumRequired}% 要求
            </span>
          )}
          <span className="flex items-center gap-1">
            <UserCheck className="h-4 w-4" />
            通过条件: {passConditionText}
          </span>
        </div>

        {topic.description && (
          <p className="mb-4 text-slate-300">{topic.description}</p>
        )}

        {topic.attachments.length > 0 && (
          <div className="mb-4">
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-300">
              <Paperclip className="h-4 w-4" />
              <span className="font-medium">说明文件</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {topic.attachments.map((a) => (
                <a
                  key={a.id}
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg bg-slate-800 px-3 py-2.5 text-sm transition hover:bg-slate-700"
                >
                  {a.type === "link" ? (
                    <Link className="h-4 w-4 flex-shrink-0 text-sky-400" />
                  ) : (
                    <File className="h-4 w-4 flex-shrink-0 text-amber-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-white">{a.name}</p>
                    <p className="text-xs text-slate-400">
                      {a.type === "link" ? "链接" : formatSize(a.size)}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          {project && (
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: project.color + "20",
                color: project.color,
              }}
            >
              {project.name}
            </span>
          )}
          {topic.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs text-amber-400"
            >
              {t}
            </span>
          ))}
        </div>

        {isActive && !isExpired && (
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3">
            <div className="flex items-center gap-2 text-amber-400">
              <Clock className="h-5 w-5" />
              <span className="font-medium">
                剩余 {days > 0 ? `${days}天 ` : ""}
                {hours}时 {minutes}分 {seconds}秒
              </span>
            </div>
          </div>
        )}
        {isClosed && (
          <div className="mb-4 text-sm text-slate-500">
            截止于{" "}
            {formatDistanceToNow(topic.deadline, {
              addSuffix: true,
              locale: zhCN,
            })}
          </div>
        )}

        <div className="mb-6">
          <ProgressBar current={votedCount} total={totalVoters} />
          <p className="mt-1 text-sm text-slate-400">
            已投 {votedCount} / 总 {totalVoters} 人
          </p>
        </div>

        {topic.createdBy === currentUserId && isActive && !isExpired && (
          <div className="mb-6 rounded-xl border border-slate-700 bg-slate-800/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-slate-400" />
                <h3
                  className="text-lg font-bold"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  待投成员
                </h3>
              </div>
              {pendingMembers.length > 0 && (
                <button
                  onClick={handleRemindAll}
                  className="flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-400 transition hover:bg-amber-500/20"
                >
                  <Bell className="h-3.5 w-3.5" />
                  催办所有人
                </button>
              )}
            </div>

            {pendingMembers.length === 0 ? (
              <div className="flex items-center gap-2 text-emerald-400">
                <Check className="h-5 w-5" />
                <span className="font-medium">全部已投票 ✓</span>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingMembers.map((member) => {
                  const initial = member.name.charAt(0).toUpperCase();
                  const isReminded = remindedIds.has(member.memberId);
                  return (
                    <div
                      key={member.memberId}
                      className="flex items-center justify-between rounded-lg bg-slate-700/50 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarColor(
                            member.memberId
                          )}`}
                        >
                          {initial}
                        </div>
                        <span className="text-sm text-white">
                          {member.name}
                        </span>
                        <span className="rounded-full bg-slate-600/50 px-2 py-0.5 text-xs text-slate-400">
                          未投
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemindMember(member.memberId)}
                        disabled={isReminded}
                        className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                          isReminded
                            ? "border-slate-600 bg-slate-700 text-slate-500"
                            : "border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                        }`}
                      >
                        {isReminded ? "已提醒" : "催办"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isActive && !hasVoted && !isExpired && (
          <div className="mb-6">
            <h3
              className="mb-3 text-lg font-bold"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              投票
            </h3>

            {topic.rule.type === "single" && (
              <div className="space-y-2">
                {topic.options.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => toggleChoice(opt.id)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition ${
                      selectedChoices.includes(opt.id)
                        ? "border-amber-500 bg-amber-500/10"
                        : "border-slate-600 bg-slate-800 hover:border-slate-500"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                        selectedChoices.includes(opt.id)
                          ? "border-amber-500 bg-amber-500"
                          : "border-slate-500"
                      }`}
                    >
                      {selectedChoices.includes(opt.id) && (
                        <Check className="h-3 w-3 text-slate-900" />
                      )}
                    </span>
                    <span className="text-white">{opt.text}</span>
                  </button>
                ))}
              </div>
            )}

            {topic.rule.type === "multiple" && (
              <div className="space-y-2">
                {topic.options.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => toggleChoice(opt.id)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition ${
                      selectedChoices.includes(opt.id)
                        ? "border-amber-500 bg-amber-500/10"
                        : "border-slate-600 bg-slate-800 hover:border-slate-500"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded border-2 ${
                        selectedChoices.includes(opt.id)
                          ? "border-amber-500 bg-amber-500"
                          : "border-slate-500"
                      }`}
                    >
                      {selectedChoices.includes(opt.id) && (
                        <Check className="h-3 w-3 text-slate-900" />
                      )}
                    </span>
                    <span className="text-white">{opt.text}</span>
                  </button>
                ))}
                <p className="text-xs text-slate-500">
                  已选 {selectedChoices.length}/{topic.rule.maxChoices ?? topic.options.length}
                </p>
              </div>
            )}

            {topic.rule.type === "ranked" && (
              <DndContext
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={rankedOrder}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {rankedOrder.map((id, i) => (
                      <SortableOption
                        key={id}
                        id={id}
                        text={optionTextMap.get(id) ?? ""}
                        rank={i + 1}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleSubmitVote}
                disabled={
                  topic.rule.type === "ranked"
                    ? rankedOrder.length === 0
                    : selectedChoices.length === 0
                }
                className="rounded-lg bg-amber-500 px-6 py-2.5 font-bold text-slate-900 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                提交投票
              </button>
              <span className="text-sm text-slate-400">
                您的投票权重: {userWeight}
              </span>
            </div>
          </div>
        )}

        {hasVoted && isActive && (
          <div className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <Check className="h-5 w-5" />
              <span className="font-medium">您已投票</span>
            </div>
            {topic.visibility === "public" && userBallot && (
              <div className="mt-2 text-sm text-slate-300">
                <p>
                  您的选择：
                  {userBallot.choices
                    .map((c) => optionTextMap.get(c) ?? c)
                    .join("、")}
                </p>
              </div>
            )}
            {topic.visibility === "anonymous" && (
              <p className="mt-2 text-sm text-slate-400">
                感谢您的投票，结果将在截止后公布
              </p>
            )}
            <button
              onClick={handleWithdraw}
              className="mt-3 flex items-center gap-1 rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-400 transition hover:bg-slate-700 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" /> 撤回投票
            </button>
          </div>
        )}

        {showResults ? (
          <div className="mb-6 rounded-xl border border-slate-700 bg-slate-800/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3
                className="text-lg font-bold"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                投票结果
              </h3>
              {isClosed && (
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-slate-700 hover:text-white"
                >
                  <Download className="h-4 w-4" />
                  导出报告
                </button>
              )}
            </div>
            <ResultDashboard
              topicId={topic.id}
              results={results}
              visibility={topic.visibility}
              isClosed={isClosed}
              totalMembers={topic.weights.length}
              votedCount={votedCount}
              creatorId={topic.createdBy}
            />
          </div>
        ) : (
          <div className="mb-6 flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/60 p-5">
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <EyeOff className="h-8 w-8 text-slate-500" />
              <p className="text-sm">投票结果将在截止后公布</p>
            </div>
          </div>
        )}

        {topic.allowAppend &&
          topic.createdBy === currentUserId &&
          isActive && (
            <div className="mb-6">
              {!showAppendInput ? (
                <button
                  onClick={() => setShowAppendInput(true)}
                  className="flex items-center gap-2 rounded-lg border border-dashed border-slate-600 px-4 py-2.5 text-sm text-slate-400 transition hover:border-amber-500 hover:text-amber-400"
                >
                  <Plus className="h-4 w-4" /> 追加选项
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    value={appendInput}
                    onChange={(e) => setAppendInput(e.target.value)}
                    placeholder="输入新选项"
                    className="flex-1 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAppendOption();
                    }}
                  />
                  <button
                    onClick={handleAppendOption}
                    disabled={!appendInput.trim()}
                    className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-slate-900 transition hover:bg-amber-400 disabled:opacity-40"
                  >
                    确认
                  </button>
                  <button
                    onClick={() => {
                      setShowAppendInput(false);
                      setAppendInput("");
                    }}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          )}

        <div className="rounded-xl border border-slate-700 bg-slate-800/60">
          <h3
            className="border-b border-slate-700 px-5 py-3 text-lg font-bold"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            评论区
          </h3>
          <CommentSection topicId={topic.id} />
        </div>
      </div>
    </div>
  );
}
