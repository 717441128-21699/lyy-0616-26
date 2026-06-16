import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  VoteTopic,
  Ballot,
  Comment,
  Project,
  Member,
  Notification,
  Attachment,
  VoteResult,
  VoteOption,
} from "@/types";

const now = Date.now();
const DAY = 86400000;

const initialProjects: Project[] = [
  { id: "p1", name: "产品规划", color: "#F59E0B" },
  { id: "p2", name: "技术架构", color: "#10B981" },
  { id: "p3", name: "团队运营", color: "#6366F1" },
];

const initialMembers: Member[] = [
  { id: "m1", name: "张明", avatar: "", defaultWeight: 2 },
  { id: "m2", name: "李华", avatar: "", defaultWeight: 1 },
  { id: "m3", name: "王芳", avatar: "", defaultWeight: 1 },
  { id: "m4", name: "赵强", avatar: "", defaultWeight: 3 },
  { id: "m5", name: "陈静", avatar: "", defaultWeight: 1 },
  { id: "m6", name: "刘洋", avatar: "", defaultWeight: 2 },
];

const initialTopics: VoteTopic[] = [
  {
    id: "t1",
    title: "Q3产品优先级投票",
    description: "请为Q3季度的产品功能优先级进行投票",
    options: [
      { id: "o1", text: "用户权限系统重构", order: 1, addedAt: now - DAY, isAppended: false },
      { id: "o2", text: "数据看板升级", order: 2, addedAt: now - DAY, isAppended: false },
      { id: "o3", text: "移动端适配", order: 3, addedAt: now - DAY, isAppended: false },
    ],
    rule: { type: "single" },
    visibility: "public",
    weights: initialMembers.map((m) => ({ memberId: m.id, name: m.name, weight: m.defaultWeight })),
    deadline: now + DAY * 3,
    createdAt: now - DAY,
    createdBy: "m1",
    projectId: "p1",
    tags: ["产品", "优先级"],
    attachments: [
      { id: "att1", name: "Q3产品规划.pdf", url: "#", size: 2048000, type: "pdf" },
    ],
    status: "active",
    allowAppend: true,
  },
  {
    id: "t2",
    title: "技术栈选型投票",
    description: "新项目技术栈选型，请选择你偏好的方案",
    options: [
      { id: "o4", text: "React + Node.js", order: 1, addedAt: now - DAY * 2, isAppended: false },
      { id: "o5", text: "Vue + Go", order: 2, addedAt: now - DAY * 2, isAppended: false },
      { id: "o6", text: "Angular + Java", order: 3, addedAt: now - DAY * 2, isAppended: false },
    ],
    rule: { type: "multiple", maxChoices: 2 },
    visibility: "anonymous",
    weights: initialMembers.map((m) => ({ memberId: m.id, name: m.name, weight: m.defaultWeight })),
    deadline: now + DAY * 5,
    createdAt: now - DAY * 2,
    createdBy: "m4",
    projectId: "p2",
    tags: ["技术", "选型"],
    attachments: [],
    status: "active",
    allowAppend: false,
  },
  {
    id: "t3",
    title: "团建活动方案投票",
    description: "本月团建活动方案选择",
    options: [
      { id: "o7", text: "户外徒步", order: 1, addedAt: now - DAY * 7, isAppended: false },
      { id: "o8", text: "密室逃脱", order: 2, addedAt: now - DAY * 7, isAppended: false },
      { id: "o9", text: "桌游比赛", order: 3, addedAt: now - DAY * 7, isAppended: false },
    ],
    rule: { type: "ranked" },
    visibility: "public",
    weights: initialMembers.map((m) => ({ memberId: m.id, name: m.name, weight: m.defaultWeight })),
    deadline: now - DAY,
    createdAt: now - DAY * 7,
    createdBy: "m3",
    projectId: "p3",
    tags: ["团建", "活动"],
    attachments: [],
    status: "closed",
    allowAppend: false,
  },
];

const initialBallots: Ballot[] = [
  {
    id: "b1",
    topicId: "t1",
    voterId: "m1",
    voterName: "张明",
    choices: ["o1"],
    weight: 2,
    votedAt: now - 7200000,
  },
  {
    id: "b2",
    topicId: "t1",
    voterId: "m2",
    voterName: "李华",
    choices: ["o1"],
    weight: 1,
    votedAt: now - 5400000,
  },
  {
    id: "b3",
    topicId: "t1",
    voterId: "m4",
    voterName: "赵强",
    choices: ["o2"],
    weight: 3,
    votedAt: now - 3600000,
  },
  {
    id: "b4",
    topicId: "t3",
    voterId: "m1",
    voterName: "张明",
    choices: ["o7", "o8", "o9"],
    rankings: { o7: 1, o8: 2, o9: 3 },
    weight: 2,
    votedAt: now - DAY * 2,
  },
  {
    id: "b5",
    topicId: "t3",
    voterId: "m3",
    voterName: "王芳",
    choices: ["o8", "o7", "o9"],
    rankings: { o8: 1, o7: 2, o9: 3 },
    weight: 1,
    votedAt: now - DAY * 2 + 3600000,
  },
  {
    id: "b6",
    topicId: "t3",
    voterId: "m5",
    voterName: "陈静",
    choices: ["o7", "o9", "o8"],
    rankings: { o7: 1, o9: 2, o8: 3 },
    weight: 1,
    votedAt: now - DAY * 2 + 7200000,
  },
];

const initialComments: Comment[] = [
  {
    id: "c1",
    topicId: "t1",
    authorId: "m2",
    authorName: "李华",
    content: "我认为用户权限系统是最关键的",
    createdAt: now - 3600000,
  },
  {
    id: "c2",
    topicId: "t1",
    authorId: "m1",
    authorName: "张明",
    content: "同意，权限系统影响面最广",
    createdAt: now - 1800000,
    parentId: "c1",
  },
  {
    id: "c3",
    topicId: "t2",
    authorId: "m4",
    authorName: "赵强",
    content: "React生态更成熟，推荐React方案",
    createdAt: now - 7200000,
  },
];

const initialNotifications: Notification[] = [
  {
    id: "n1",
    topicId: "t1",
    recipientId: "m2",
    type: "new_vote",
    message: "张明发起了新投票：Q3产品优先级投票",
    createdAt: now - 3600000,
    read: false,
  },
];

interface AppState {
  voteTopics: VoteTopic[];
  ballots: Ballot[];
  comments: Comment[];
  projects: Project[];
  members: Member[];
  notifications: Notification[];
  currentUserId: string;
  addComment: (comment: Comment) => void;
  addBallot: (ballot: Ballot) => void;
  removeBallot: (topicId: string, voterId: string) => void;
  addTopic: (topic: VoteTopic) => void;
  updateTopic: (id: string, updates: Partial<VoteTopic>) => void;
  closeExpiredTopics: () => { closedIds: string[] };
  addOption: (topicId: string, option: VoteOption) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addAttachment: (topicId: string, attachment: Attachment) => void;
  removeAttachment: (topicId: string, attachmentId: string) => void;
  getTopicResults: (topicId: string) => VoteResult[];
  hasNewOptionsSinceVote: (topicId: string, voterId: string) => boolean;
  getMyNotifications: () => Notification[];
  getUnreadCount: () => number;
  getTopicVoterDetails: (topicId: string) => {
    totalVoters: number;
    totalWeight: number;
    ballots: (Ballot & { member?: Member })[];
    optionsBreakdown: {
      optionId: string;
      optionText: string;
      voters: { voterId: string; voterName: string; weight: number; rank?: number }[];
    }[];
  } | null;
  exportReport: (topicId: string) => string;
}

function computeTopicResults(topic: VoteTopic, ballots: Ballot[]): VoteResult[] {
  const topicBallots = ballots.filter((b) => b.topicId === topic.id);
  const optionCount = topic.options.length;

  const results = topic.options.map((option) => {
    let totalWeightedVotes = 0;
    let voteCount = 0;

    for (const ballot of topicBallots) {
      if (topic.rule.type === "ranked" && ballot.rankings) {
        const rank = ballot.rankings[option.id];
        if (rank !== undefined) {
          totalWeightedVotes += (optionCount - rank + 1) * ballot.weight;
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

  const totalWeight = results.reduce((s, r) => s + r.totalWeightedVotes, 0);
  const withPct = results.map((r) => ({
    ...r,
    percentage: totalWeight > 0 ? (r.totalWeightedVotes / totalWeight) * 100 : 0,
  }));
  withPct.sort((a, b) => b.totalWeightedVotes - a.totalWeightedVotes);
  return withPct.map((r, i) => ({ ...r, rank: i + 1 }));
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      voteTopics: initialTopics,
      ballots: initialBallots,
      comments: initialComments,
      projects: initialProjects,
      members: initialMembers,
      notifications: initialNotifications,
      currentUserId: "m1",

      addComment: (comment) =>
        set((state) => ({ comments: [...state.comments, comment] })),

      addBallot: (ballot) =>
        set((state) => ({ ballots: [...state.ballots, ballot] })),

      removeBallot: (topicId, voterId) =>
        set((state) => ({
          ballots: state.ballots.filter(
            (b) => !(b.topicId === topicId && b.voterId === voterId)
          ),
        })),

      addTopic: (topic) => {
        const { members, currentUserId, addNotification } = get();
        const newNotifs: Notification[] = members
          .filter((m) => m.id !== currentUserId && m.id !== topic.createdBy)
          .map((m) => ({
            id: `n-${Date.now()}-${m.id}`,
            topicId: topic.id,
            recipientId: m.id,
            type: "new_vote",
            message: `有新投票需要您参与：${topic.title}`,
            createdAt: Date.now(),
            read: false,
          }));
        set((state) => ({
          voteTopics: [...state.voteTopics, topic],
          notifications: [...state.notifications, ...newNotifs],
        }));
      },

      updateTopic: (id, updates) =>
        set((state) => ({
          voteTopics: state.voteTopics.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),

      closeExpiredTopics: () => {
        const state = get();
        const nowTime = Date.now();
        const newlyClosed: VoteTopic[] = [];
        const updatedTopics = state.voteTopics.map((t) => {
          if (t.status === "active" && t.deadline <= nowTime) {
            newlyClosed.push(t);
            return { ...t, status: "closed" as const };
          }
          return t;
        });
        if (newlyClosed.length === 0) {
          return { closedIds: [] };
        }
        const newNotifs: Notification[] = newlyClosed.flatMap((topic) => {
          return topic.weights.map((w) => ({
            id: `n-close-${topic.id}-${w.memberId}`,
            topicId: topic.id,
            recipientId: w.memberId,
            type: "vote_closed" as const,
            message: `投票已截止：${topic.title}`,
            createdAt: nowTime,
            read: false,
          }));
        });
        set({
          voteTopics: updatedTopics,
          notifications: [...state.notifications, ...newNotifs],
        });
        return { closedIds: newlyClosed.map((t) => t.id) };
      },

      addOption: (topicId, option) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) return;
        const votedMemberIds = new Set(
          state.ballots.filter((b) => b.topicId === topicId).map((b) => b.voterId)
        );
        const newNotifs: Notification[] = Array.from(votedMemberIds).map(
          (mid) => ({
            id: `n-append-${topicId}-${mid}-${Date.now()}`,
            topicId,
            recipientId: mid,
            type: "option_appended" as const,
            message: `投票「${topic.title}」追加了新选项：${option.text}`,
            createdAt: Date.now(),
            read: false,
          })
        );
        set((s) => ({
          voteTopics: s.voteTopics.map((t) =>
            t.id === topicId ? { ...t, options: [...t.options, option] } : t
          ),
          notifications: [...s.notifications, ...newNotifs],
        }));
      },

      addNotification: (notification) =>
        set((state) => ({
          notifications: [...state.notifications, notification],
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      addAttachment: (topicId, attachment) =>
        set((state) => ({
          voteTopics: state.voteTopics.map((t) =>
            t.id === topicId
              ? { ...t, attachments: [...t.attachments, attachment] }
              : t
          ),
        })),

      removeAttachment: (topicId, attachmentId) =>
        set((state) => ({
          voteTopics: state.voteTopics.map((t) =>
            t.id === topicId
              ? {
                  ...t,
                  attachments: t.attachments.filter((a) => a.id !== attachmentId),
                }
              : t
          ),
        })),

      getTopicResults: (topicId) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) return [];
        return computeTopicResults(topic, state.ballots);
      },

      hasNewOptionsSinceVote: (topicId, voterId) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) return false;
        const ballot = state.ballots.find(
          (b) => b.topicId === topicId && b.voterId === voterId
        );
        if (!ballot) return false;
        return topic.options.some(
          (o) => o.isAppended && o.addedAt > ballot.votedAt
        );
      },

      getMyNotifications: () => {
        const { notifications, currentUserId } = get();
        return notifications
          .filter((n) => n.recipientId === currentUserId)
          .sort((a, b) => b.createdAt - a.createdAt);
      },

      getUnreadCount: () => {
        const { notifications, currentUserId } = get();
        return notifications.filter(
          (n) => n.recipientId === currentUserId && !n.read
        ).length;
      },

      getTopicVoterDetails: (topicId) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) return null;
        const topicBallots = state.ballots.filter((b) => b.topicId === topicId);
        const totalWeight = topicBallots.reduce((s, b) => s + b.weight, 0);
        const ballotsWithMember = topicBallots.map((b) => ({
          ...b,
          member: state.members.find((m) => m.id === b.voterId),
        }));
        const optionsBreakdown = topic.options.map((opt) => {
          const voters: { voterId: string; voterName: string; weight: number; rank?: number }[] = [];
          for (const b of topicBallots) {
            if (topic.rule.type === "ranked" && b.rankings) {
              const rank = b.rankings[opt.id];
              if (rank !== undefined) {
                voters.push({
                  voterId: b.voterId,
                  voterName: b.voterName,
                  weight: b.weight,
                  rank,
                });
              }
            } else {
              if (b.choices.includes(opt.id)) {
                voters.push({
                  voterId: b.voterId,
                  voterName: b.voterName,
                  weight: b.weight,
                });
              }
            }
          }
          voters.sort((a, b) => b.weight - a.weight);
          return {
            optionId: opt.id,
            optionText: opt.text,
            voters,
          };
        });
        return {
          totalVoters: topicBallots.length,
          totalWeight,
          ballots: ballotsWithMember,
          optionsBreakdown,
        };
      },

      exportReport: (topicId) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) return "";
        const results = computeTopicResults(topic, state.ballots);
        const details = state.ballots.filter((b) => b.topicId === topicId);
        const comments = state.comments
          .filter((c) => c.topicId === topicId && !c.parentId)
          .slice(0, 5)
          .map((c) => `${c.authorName}: ${c.content}`)
          .join("\n  ");
        const project = state.projects.find((p) => p.id === topic.projectId);

        const ruleText =
          topic.rule.type === "single"
            ? "单选"
            : topic.rule.type === "multiple"
              ? `多选（最多${topic.rule.maxChoices}项）`
              : "排序投票（Borda计数）";
        const visibilityText = topic.visibility === "public" ? "公开票" : "匿名票";

        const rankingText = results
          .map((r, i) => `  ${i + 1}. ${r.optionText}  —  ${r.percentage.toFixed(1)}% （加权票 ${r.totalWeightedVotes}，共 ${r.voteCount} 人）`)
          .join("\n");

        const attachmentsText = topic.attachments.length
          ? topic.attachments.map((a) => `  - ${a.name}  (${a.url})`).join("\n")
          : "  （无）";

        const report = `=== VoteFlow 投票结果报告 ===

议题：${topic.title}
项目：${project?.name ?? "未分类"}
标签：${topic.tags.join("、") || "无"}
发起人：${state.members.find((m) => m.id === topic.createdBy)?.name ?? topic.createdBy}
截止时间：${new Date(topic.deadline).toLocaleString("zh-CN")}

【投票规则】
类型：${ruleText}
可见性：${visibilityText}
参与人数：${details.length} / ${topic.weights.length}
总权重：${details.reduce((s, b) => s + b.weight, 0)}
参与率：${((details.length / topic.weights.length) * 100).toFixed(1)}%

【说明文件】
${attachmentsText}

【最终排名】
${rankingText}

【评论摘要（最近5条）】
  ${comments || "（暂无评论）"}

---
报告由 VoteFlow 自动生成
`;
        return report;
      },
    }),
    {
      name: "voteflow-store",
      version: 2,
      migrate: (persistedState: unknown, version: number) => {
        if (version < 2) {
          return undefined as unknown as typeof persistedState;
        }
        return persistedState;
      },
    }
  )
);
