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
  DecisionRecord,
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
    rule: {
      type: "single",
      quorum: { enabled: true, minParticipationRate: 50 },
      passCondition: { type: "majority" },
    },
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
    rule: {
      type: "multiple",
      maxChoices: 2,
      quorum: { enabled: true, minParticipationRate: 70 },
      passCondition: { type: "absolute_majority", threshold: 66.7 },
    },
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
    rule: {
      type: "ranked",
      quorum: { enabled: false, minParticipationRate: 0 },
      passCondition: { type: "none" },
    },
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
    decisionRecord: {
      conclusion: "passed",
      summary: "活动方案已确认，户外徒步胜出",
      keyVotes: "户外徒步获得加权票总数第一（62.5%）",
      reasons: ["大多数成员偏好户外活动", "天气适宜徒步"],
      ownerId: "m3",
      ownerName: "王芳",
      notes: "计划下周举办，由王芳负责对接供应商",
      updatedAt: now - 86400000 / 2,
    },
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
  sendReminder: (topicId: string, memberIds?: string[]) => void;
  getVoteValidity: (topicId: string) => {
    quorumMet: boolean;
    participationRate: number;
    quorumRequired: number;
    quorumEnabled: boolean;
    passConditionMet: boolean;
    winnerPassed: boolean;
    passThreshold: number;
    passType: string;
    overallValid: boolean;
    winnerOption?: string;
    winningPercentage?: number;
    reasons: string[];
  };
  duplicateTopicAsDraft: (topicId: string) => string | null;
  saveDecisionRecord: (topicId: string, record: Partial<DecisionRecord>) => void;
  getTopicById: (id: string) => VoteTopic | undefined;
  updateDraft: (id: string, updates: Partial<VoteTopic>) => void;
  publishDraft: (id: string) => void;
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

function formatTimeLeft(ms: number): string {
  if (ms <= 0) return "已截止";
  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  if (days > 0) return `${days}天${hours}小时`;
  if (hours > 0) return `${hours}小时${minutes}分钟`;
  return `${minutes}分钟`;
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
        const newNotifs: Notification[] = topic.weights
          .filter((w) => w.memberId !== state.currentUserId)
          .map((w) => ({
            id: `n-append-${topicId}-${w.memberId}-${Date.now()}`,
            topicId,
            recipientId: w.memberId,
            type: "option_appended" as const,
            message: `投票「${topic.title}」追加了新选项：${option.text}`,
            createdAt: Date.now(),
            read: false,
          }));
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

      sendReminder: (topicId, memberIds) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) return;

        const votedMemberIds = new Set(
          state.ballots.filter((b) => b.topicId === topicId).map((b) => b.voterId)
        );

        let targetMemberIds: string[];
        if (memberIds && memberIds.length > 0) {
          const weightMemberIds = new Set(topic.weights.map((w) => w.memberId));
          targetMemberIds = memberIds.filter((mid) => weightMemberIds.has(mid));
        } else {
          targetMemberIds = topic.weights
            .filter((w) => !votedMemberIds.has(w.memberId))
            .map((w) => w.memberId);
        }

        const nowTime = Date.now();
        const oneHourAgo = nowTime - 3600000;
        const recentReminderRecipients = new Set(
          state.notifications
            .filter(
              (n) =>
                n.topicId === topicId &&
                n.type === "reminder" &&
                n.createdAt >= oneHourAgo
            )
            .map((n) => n.recipientId)
        );

        const timeLeft = formatTimeLeft(topic.deadline - nowTime);

        const newNotifs: Notification[] = targetMemberIds
          .filter((mid) => !recentReminderRecipients.has(mid))
          .map((mid, i) => ({
            id: `n-reminder-${topicId}-${mid}-${nowTime}-${i}`,
            topicId,
            recipientId: mid,
            type: "reminder" as const,
            message: `提醒：「${topic.title}」还有 ${timeLeft} 截止，请尽快投票`,
            createdAt: nowTime,
            read: false,
          }));

        if (newNotifs.length > 0) {
          set((s) => ({
            notifications: [...s.notifications, ...newNotifs],
          }));
        }
      },

      getVoteValidity: (topicId) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) {
          return {
            quorumMet: false,
            participationRate: 0,
            quorumRequired: 0,
            quorumEnabled: false,
            passConditionMet: false,
            winnerPassed: false,
            passThreshold: 0,
            passType: "none",
            overallValid: false,
            reasons: [],
          };
        }

        const totalMembers = topic.weights.length;
        const votedCount = state.ballots.filter((b) => b.topicId === topicId).length;
        const participationRate = totalMembers > 0 ? (votedCount / totalMembers) * 100 : 0;

        const quorumEnabled = topic.rule.quorum.enabled;
        const quorumRequired = topic.rule.quorum.minParticipationRate;
        const quorumMet = quorumEnabled
          ? participationRate >= quorumRequired
          : true;

        const results = computeTopicResults(topic, state.ballots);
        const winner = results[0];
        const winnerOption = winner?.optionText;
        const winningPercentage = winner?.percentage;

        const passType = topic.rule.passCondition.type;
        const threshold = topic.rule.passCondition.threshold;
        let passThreshold = 0;
        let passConditionMet = false;
        let winnerPassed = false;

        if (votedCount === 0) {
          passConditionMet = false;
          winnerPassed = false;
        } else {
          switch (passType) {
            case "none":
              passConditionMet = true;
              winnerPassed = true;
              passThreshold = 0;
              break;
            case "majority":
              passThreshold = 50;
              passConditionMet = (winner?.percentage ?? 0) > 50;
              winnerPassed = passConditionMet;
              break;
            case "absolute_majority":
              passThreshold = threshold ?? 66.7;
              passConditionMet = (winner?.percentage ?? 0) >= passThreshold;
              winnerPassed = passConditionMet;
              break;
            case "weighted_majority":
              const totalWeight = results.reduce((s, r) => s + r.totalWeightedVotes, 0);
              passThreshold = threshold ?? 50;
              const weightedPct = totalWeight > 0
                ? ((winner?.totalWeightedVotes ?? 0) / totalWeight) * 100
                : 0;
              passConditionMet = weightedPct > passThreshold;
              winnerPassed = passConditionMet;
              break;
            default:
              passConditionMet = true;
              winnerPassed = true;
              passThreshold = 0;
          }
        }

        let overallValid: boolean;
        if (totalMembers > 0 && votedCount === 0) {
          overallValid = false;
        } else {
          overallValid = quorumMet && passConditionMet && winnerPassed && votedCount > 0;
        }

        const reasons: string[] = [];
        if (totalMembers > 0 && votedCount === 0) {
          reasons.push("参与率为0，未达到法定人数");
          reasons.push("无人参与投票");
        } else {
          if (quorumEnabled && !quorumMet) {
            reasons.push(`未达到法定人数 (${participationRate.toFixed(0)}% / ${quorumRequired}%)`);
          }
          if (passType !== "none" && !winnerPassed) {
            reasons.push(`胜出者未通过阈值 (${(winningPercentage ?? 0).toFixed(1)}% / ${passThreshold}%)`);
          }
        }

        return {
          quorumMet,
          participationRate,
          quorumRequired,
          quorumEnabled,
          passConditionMet,
          winnerPassed,
          passThreshold,
          passType,
          overallValid,
          winnerOption,
          winningPercentage,
          reasons,
        };
      },

      duplicateTopicAsDraft: (topicId) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === topicId);
        if (!topic) return null;

        const newOptions: VoteOption[] = topic.options.map((opt) => ({
          ...opt,
          id: crypto.randomUUID(),
          isAppended: false,
        }));

        const newTopic: VoteTopic = {
          id: crypto.randomUUID(),
          title: `${topic.title} (副本)`,
          description: topic.description,
          options: newOptions,
          rule: { ...topic.rule },
          visibility: topic.visibility,
          weights: topic.weights.map((w) => ({ ...w })),
          deadline: Date.now() + 7 * DAY,
          createdAt: Date.now(),
          createdBy: state.currentUserId,
          projectId: topic.projectId,
          tags: [...topic.tags],
          attachments: [...topic.attachments],
          status: "draft",
          allowAppend: topic.allowAppend,
        };

        set((s) => ({
          voteTopics: [...s.voteTopics, newTopic],
        }));

        return newTopic.id;
      },

      saveDecisionRecord: (topicId, record) =>
        set((state) => ({
          voteTopics: state.voteTopics.map((t) => {
            if (t.id !== topicId) return t;
            const existing = t.decisionRecord ?? {
              conclusion: "inconclusive" as const,
              summary: "",
              keyVotes: "",
              reasons: [],
              notes: "",
              updatedAt: 0,
            };
            return {
              ...t,
              decisionRecord: {
                ...existing,
                ...record,
                updatedAt: Date.now(),
              },
            };
          }),
        })),

      getTopicById: (id) => {
        const state = get();
        return state.voteTopics.find((t) => t.id === id);
      },

      updateDraft: (id, updates) =>
        set((state) => ({
          voteTopics: state.voteTopics.map((t) =>
            t.id === id && t.status === "draft" ? { ...t, ...updates } : t
          ),
        })),

      publishDraft: (id) => {
        const state = get();
        const topic = state.voteTopics.find((t) => t.id === id);
        if (!topic || topic.status !== "draft") return;

        const publishedAt = Date.now();
        const newNotifs: Notification[] = state.members
          .filter((m) => m.id !== state.currentUserId && m.id !== topic.createdBy)
          .map((m) => ({
            id: `n-${publishedAt}-${m.id}`,
            topicId: id,
            recipientId: m.id,
            type: "new_vote" as const,
            message: `有新投票需要您参与：${topic.title}`,
            createdAt: publishedAt,
            read: false,
          }));

        set((s) => ({
          voteTopics: s.voteTopics.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: "active" as const,
                  createdAt: publishedAt,
                }
              : t
          ),
          notifications: [...s.notifications, ...newNotifs],
        }));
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

        const validity = state.getVoteValidity(topicId);

        const ruleText =
          topic.rule.type === "single"
            ? "单选"
            : topic.rule.type === "multiple"
              ? `多选（最多${topic.rule.maxChoices}项）`
              : "排序投票（Borda计数）";
        const visibilityText = topic.visibility === "public" ? "公开票" : "匿名票";

        const quorumText = topic.rule.quorum.enabled ? "是" : "否";
        const quorumMetText = validity.quorumMet ? "是" : "否";

        const passConditionText =
          topic.rule.passCondition.type === "none"
            ? "无"
            : topic.rule.passCondition.type === "majority"
              ? "简单多数"
              : topic.rule.passCondition.type === "absolute_majority"
                ? "绝对多数"
                : "加权多数";
        const winnerPassedText = validity.winnerPassed ? "是" : "否";

        const rankingText = results
          .map((r, i) => `  ${i + 1}. ${r.optionText}  —  ${r.percentage.toFixed(1)}% （加权票 ${r.totalWeightedVotes}，共 ${r.voteCount} 人）`)
          .join("\n");

        const attachmentsText = topic.attachments.length
          ? topic.attachments.map((a) => `  - ${a.name}  (${a.url})`).join("\n")
          : "  （无）";

        let decisionConclusion = "";
        if (validity.overallValid) {
          decisionConclusion = `【决策结论】
✓ 决策有效，${validity.winnerOption} 胜出`;
        } else {
          const reasonParts: string[] = [];
          validity.reasons.forEach((r) => reasonParts.push(r));
          const reason = reasonParts.length > 0 ? reasonParts.join("；") : "无有效投票";
          decisionConclusion = `【决策结论】
✗ 决策无效，原因：${reason}`;
        }

        let decisionRecordSection = "";
        if (topic.decisionRecord) {
          const dr = topic.decisionRecord;
          const conclusionText =
            dr.conclusion === "passed"
              ? "通过"
              : dr.conclusion === "rejected"
                ? "未通过"
                : "无结论";
          decisionRecordSection = `
【决策记录】
结论：${conclusionText}
摘要：${dr.summary}
关键票数：${dr.keyVotes}
原因：${dr.reasons.length > 0 ? dr.reasons.join("；") : "无"}
负责人：${dr.ownerName ?? "未指定"}${dr.ownerId ? ` (${dr.ownerId})` : ""}
复盘备注：${dr.notes || "无"}
更新时间：${new Date(dr.updatedAt).toLocaleString("zh-CN")}
`;
        }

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
参与率：${validity.participationRate.toFixed(1)}%
法定人数要求：${quorumText}
法定人数达标：${quorumMetText}
通过条件：${passConditionText}
胜出选项是否达标：${winnerPassedText}

【说明文件】
${attachmentsText}

【最终排名】
${rankingText}

【评论摘要（最近5条）】
  ${comments || "（暂无评论）"}

${decisionConclusion}
${decisionRecordSection}
---
报告由 VoteFlow 自动生成
`;
        return report;
      },
    }),
    {
      name: "voteflow-store",
      version: 4,
      migrate: (persistedState: unknown, version: number) => {
        if (version < 4) {
          return undefined as unknown as typeof persistedState;
        }
        return persistedState;
      },
    }
  )
);
