import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { Vote, Clock, CheckCircle, Plus, Filter, Tag, PlusCircle } from "lucide-react";
import { useStore } from "@/store/index";
import VoteCard from "@/components/VoteCard";

type StatusFilter = "全部" | "进行中" | "已截止" | "草稿";

const statusMap: Record<StatusFilter, string[]> = {
  全部: ["active", "closed", "draft"],
  进行中: ["active"],
  已截止: ["closed"],
  草稿: ["draft"],
};

export default function Home() {
  const { voteTopics, ballots, members, projects, currentUserId, closeExpiredTopics } = useStore();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("全部");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    closeExpiredTopics();
    const interval = setInterval(() => {
      closeExpiredTopics();
      setTick((t) => t + 1);
    }, 15000);
    return () => clearInterval(interval);
  }, [closeExpiredTopics]);

  const activeCount = voteTopics.filter((t) => t.status === "active").length;
  const pendingForMe = voteTopics.filter(
    (t) =>
      t.status === "active" &&
      !ballots.some((b) => b.topicId === t.id && b.voterId === currentUserId)
  ).length;
  const completedCount = voteTopics.filter((t) => t.status === "closed").length;

  const allTags = useMemo(
    () => [...new Set(voteTopics.flatMap((t) => t.tags))],
    [voteTopics]
  );

  const filteredTopics = useMemo(() => {
    return voteTopics.filter((t) => {
      if (!statusMap[statusFilter].includes(t.status)) return false;
      if (projectFilter !== "all" && t.projectId !== projectFilter) return false;
      if (tagFilter && !t.tags.includes(tagFilter)) return false;
      return true;
    });
  }, [voteTopics, statusFilter, projectFilter, tagFilter]);

  const getVotedCount = (topicId: string) =>
    new Set(ballots.filter((b) => b.topicId === topicId).map((b) => b.voterId)).size;

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-outfit text-3xl font-bold text-white">
              投票大厅
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              当前有 {activeCount} 个活跃投票
            </p>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            创建投票
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-800/80 p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                <Vote className="h-4 w-4 text-emerald-400" />
              </div>
              <span className="text-xs text-slate-400">活跃投票</span>
            </div>
            <p className="font-outfit text-2xl font-bold text-white">
              {activeCount}
            </p>
          </div>
          <div className="rounded-xl bg-slate-800/80 p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20">
                <Clock className="h-4 w-4 text-amber-400" />
              </div>
              <span className="text-xs text-slate-400">待我投票</span>
            </div>
            <p className="font-outfit text-2xl font-bold text-white">
              {pendingForMe}
            </p>
          </div>
          <div className="rounded-xl bg-slate-800/80 p-4">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-600/50">
                <CheckCircle className="h-4 w-4 text-slate-400" />
              </div>
              <span className="text-xs text-slate-400">已完成</span>
            </div>
            <p className="font-outfit text-2xl font-bold text-white">
              {completedCount}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" />
            <div className="flex flex-wrap gap-2">
              {(Object.keys(statusMap) as StatusFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    statusFilter === f
                      ? "bg-amber-500 text-slate-900"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredTopics.map((topic) => {
              const hasNewOpts = useStore
                .getState()
                .hasNewOptionsSinceVote(topic.id, currentUserId);
              return (
                <div key={topic.id} className="relative">
                  {hasNewOpts && (
                    <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-0.5 text-xs font-bold text-slate-900">
                      <PlusCircle className="h-3 w-3" />
                      有新选项
                    </span>
                  )}
                  <VoteCard
                    topic={topic}
                    votedCount={getVotedCount(topic.id)}
                    totalMembers={members.length}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <Vote className="mb-4 h-16 w-16 text-slate-700" />
            <p className="font-outfit text-xl font-semibold text-slate-500">
              暂无投票
            </p>
            <p className="mt-1 text-sm text-slate-600">
              当前筛选条件下没有匹配的投票
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
