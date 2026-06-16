import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "@/store/index";
import {
  Archive as ArchiveIcon,
  Search,
  Calendar,
  Trophy,
  Tag,
  Copy,
  CheckCircle,
  XCircle,
  Filter,
  FileEdit,
  ClipboardList,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { zhCN } from "date-fns/locale/zh-CN";

type TimeRange = "7" | "30" | "90" | "all";
type RuleFilter = "all" | "single" | "multiple" | "ranked";
type ValidityFilter = "all" | "valid" | "invalid";
type ConclusionFilter = "all" | "passed" | "rejected" | "inconclusive";

export default function Archive() {
  const { voteTopics, ballots, projects, getVoteValidity, duplicateTopicAsDraft } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [ruleFilter, setRuleFilter] = useState<RuleFilter>("all");
  const [validityFilter, setValidityFilter] = useState<ValidityFilter>("all");
  const [conclusionFilter, setConclusionFilter] = useState<ConclusionFilter>("all");

  const closedTopics = voteTopics.filter((t) => t.status === "closed");

  const allTags = useMemo(
    () => [...new Set(closedTopics.flatMap((t) => t.tags))],
    [closedTopics]
  );

  const filteredTopics = useMemo(() => {
    const now = Date.now();
    const DAY = 86400000;
    const sq = searchQuery.toLowerCase();
    return closedTopics.filter((t) => {
      if (searchQuery) {
        const titleMatch = t.title.toLowerCase().includes(sq);
        const descMatch = t.description.toLowerCase().includes(sq);
        const tagsMatch = t.tags.some((tag) => tag.toLowerCase().includes(sq));
        const notesMatch = t.decisionRecord?.notes?.toLowerCase().includes(sq);
        const summaryMatch = t.decisionRecord?.summary?.toLowerCase().includes(sq);
        const reasonsMatch = t.decisionRecord?.reasons?.join(" ").toLowerCase().includes(sq);
        const ownerMatch = t.decisionRecord?.ownerName?.toLowerCase().includes(sq);
        if (!titleMatch && !descMatch && !tagsMatch && !notesMatch && !summaryMatch && !reasonsMatch && !ownerMatch) return false;
      }
      if (projectFilter !== "all" && t.projectId !== projectFilter) return false;
      if (tagFilter && !t.tags.includes(tagFilter)) return false;
      if (timeRange !== "all") {
        const days = parseInt(timeRange);
        if (t.deadline < now - days * DAY) return false;
      }
      if (ruleFilter !== "all" && t.rule.type !== ruleFilter) return false;
      if (validityFilter !== "all") {
        const validity = getVoteValidity(t.id);
        if (validityFilter === "valid" && !validity.overallValid) return false;
        if (validityFilter === "invalid" && validity.overallValid) return false;
      }
      if (conclusionFilter !== "all") {
        if (!t.decisionRecord || t.decisionRecord.conclusion !== conclusionFilter) return false;
      }
      return true;
    });
  }, [closedTopics, searchQuery, projectFilter, tagFilter, timeRange, ruleFilter, validityFilter, conclusionFilter, getVoteValidity]);

  const getWinner = (topicId: string) => {
    const topic = voteTopics.find((t) => t.id === topicId);
    if (!topic) return null;
    const topicBallots = ballots.filter((b) => b.topicId === topicId);
    const optionScores = topic.options.map((opt) => {
      let totalWeight = 0;
      for (const ballot of topicBallots) {
        if (topic.rule.type === "ranked" && ballot.rankings) {
          const rank = ballot.rankings[opt.id];
          if (rank !== undefined) {
            totalWeight += (topic.options.length - rank + 1) * ballot.weight;
          }
        } else {
          if (ballot.choices.includes(opt.id)) {
            totalWeight += ballot.weight;
          }
        }
      }
      return { text: opt.text, score: totalWeight };
    });
    optionScores.sort((a, b) => b.score - a.score);
    return optionScores[0];
  };

  const getVoteCount = (topicId: string) =>
    new Set(ballots.filter((b) => b.topicId === topicId).map((b) => b.voterId)).size;

  const getProject = (projectId: string) =>
    projects.find((p) => p.id === projectId);

  const timeRanges: { value: TimeRange; label: string }[] = [
    { value: "7", label: "最近7天" },
    { value: "30", label: "最近30天" },
    { value: "90", label: "最近90天" },
    { value: "all", label: "全部" },
  ];

  const ruleFilters: { value: RuleFilter; label: string }[] = [
    { value: "all", label: "全部规则" },
    { value: "single", label: "单选" },
    { value: "multiple", label: "多选" },
    { value: "ranked", label: "排序投票" },
  ];

  const validityFilters: { value: ValidityFilter; label: string }[] = [
    { value: "all", label: "全部" },
    { value: "valid", label: "有效决策" },
    { value: "invalid", label: "无效决策" },
  ];

  const conclusionFilters: { value: ConclusionFilter; label: string; icon: string }[] = [
    { value: "all", label: "全部结论", icon: "" },
    { value: "passed", label: "通过", icon: "✓" },
    { value: "rejected", label: "否决", icon: "✗" },
    { value: "inconclusive", label: "待定", icon: "—" },
  ];

  const handleDuplicate = (topicId: string) => {
    const newDraftId = duplicateTopicAsDraft(topicId);
    if (newDraftId) {
      navigate(`/create?draftId=${newDraftId}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="font-outfit text-3xl font-bold text-white">
            历史归档
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            查看已结束的投票记录与结果
          </p>
        </div>

        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索标题、描述、标签或决策备注..."
              className="w-full rounded-lg border border-slate-700 bg-slate-800 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 outline-none focus:border-amber-500"
            >
              <option value="all">全部项目</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-500" />
              {timeRanges.map((tr) => (
                <button
                  key={tr.value}
                  onClick={() => setTimeRange(tr.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    timeRange === tr.value
                      ? "bg-amber-500 text-slate-900"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {tr.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            {ruleFilters.map((rf) => (
              <button
                key={rf.value}
                onClick={() => setRuleFilter(rf.value)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  ruleFilter === rf.value
                    ? "bg-amber-500 text-slate-900"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {rf.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {validityFilters.map((vf) => (
              <button
                key={vf.value}
                onClick={() => setValidityFilter(vf.value)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  validityFilter === vf.value
                    ? vf.value === "valid"
                      ? "bg-emerald-500 text-slate-900"
                      : vf.value === "invalid"
                        ? "bg-red-500 text-white"
                        : "bg-amber-500 text-slate-900"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {vf.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-slate-500" />
            {conclusionFilters.map((cf) => (
              <button
                key={cf.value}
                onClick={() => setConclusionFilter(cf.value)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  conclusionFilter === cf.value
                    ? cf.value === "passed"
                      ? "bg-emerald-500 text-slate-900"
                      : cf.value === "rejected"
                        ? "bg-red-500 text-white"
                        : cf.value === "inconclusive"
                          ? "bg-slate-500 text-white"
                          : "bg-amber-500 text-slate-900"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {cf.icon ? `${cf.icon} ` : ""}{cf.label}
              </button>
            ))}
          </div>

          {allTags.length > 0 && (
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-slate-500" />
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      tagFilter === tag
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {filteredTopics.length > 0 ? (
          <div className="space-y-3">
            {filteredTopics.map((topic) => {
              const winner = getWinner(topic.id);
              const voteCount = getVoteCount(topic.id);
              const project = getProject(topic.projectId);
              const validity = getVoteValidity(topic.id);
              const dr = topic.decisionRecord;
              const ruleLabel = topic.rule.type === "single"
                ? "单选"
                : topic.rule.type === "multiple"
                  ? "多选"
                  : "排序投票";
              const conclusionBadge = dr
                ? dr.conclusion === "passed"
                  ? { text: "✓ 通过", className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" }
                  : dr.conclusion === "rejected"
                    ? { text: "✗ 否决", className: "bg-red-500/20 text-red-400 border-red-500/30" }
                    : { text: "— 待定", className: "bg-slate-500/20 text-slate-400 border-slate-500/30" }
                : null;
              return (
                <div
                  key={topic.id}
                  className="block rounded-xl border border-slate-700/50 bg-slate-800/60 p-5 transition hover:border-slate-600 hover:bg-slate-800"
                >
                  <Link to={`/vote/${topic.id}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-outfit text-lg font-bold text-white">
                          {topic.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-400 line-clamp-1">
                          {topic.description}
                        </p>
                      </div>
                      <span className="ml-3 flex-shrink-0 rounded-full bg-slate-700/50 px-2.5 py-0.5 text-xs text-slate-400">
                        已截止
                      </span>
                    </div>
                  </Link>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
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
                    {topic.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-400"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="rounded-full bg-slate-700/80 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                      {ruleLabel}
                    </span>
                    {validity.overallValid ? (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                        <CheckCircle className="h-3 w-3" />
                        有效
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-medium text-red-400">
                        <XCircle className="h-3 w-3" />
                        无效
                      </span>
                    )}
                    {conclusionBadge && (
                      <span className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${conclusionBadge.className}`}>
                        {conclusionBadge.text}
                      </span>
                    )}
                  </div>

                  {dr && (
                    <div className="mt-3 rounded-lg border border-slate-700/50 bg-slate-900/40 p-3">
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-400">决策备注</span>
                      </div>
                      {dr.notes && (
                        <p className="text-xs text-slate-300">
                          {dr.notes.length > 80 ? dr.notes.slice(0, 80) + "..." : dr.notes}
                        </p>
                      )}
                      {dr.ownerName && (
                        <p className="mt-1.5 text-xs text-slate-500">负责人：{dr.ownerName}</p>
                      )}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between border-t border-slate-700/50 pt-3">
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>
                        截止于{" "}
                        {formatDistanceToNow(topic.deadline, {
                          addSuffix: true,
                          locale: zhCN,
                        })}
                      </span>
                      <span>{voteCount} 人参与</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {winner && winner.score > 0 && (
                        <div className="flex items-center gap-1.5 text-xs text-amber-400">
                          <Trophy className="h-3.5 w-3.5" />
                          <span className="font-medium">{winner.text}</span>
                        </div>
                      )}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/vote/${topic.id}`);
                        }}
                        className="flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-sky-400"
                      >
                        <FileEdit className="h-3.5 w-3.5" />
                        记录卡
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleDuplicate(topic.id);
                        }}
                        className="flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-amber-400"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        复制为草稿
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <ArchiveIcon className="mb-4 h-16 w-16 text-slate-700" />
            <p className="font-outfit text-xl font-semibold text-slate-500">
              暂无归档
            </p>
            <p className="mt-1 text-sm text-slate-600">
              已结束的投票将显示在这里
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
