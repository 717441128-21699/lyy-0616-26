import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  VoteTopic,
  Ballot,
  Comment,
  Project,
  Member,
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
    attachments: [],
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

interface AppState {
  voteTopics: VoteTopic[];
  ballots: Ballot[];
  comments: Comment[];
  projects: Project[];
  members: Member[];
  currentUserId: string;
  addComment: (comment: Comment) => void;
  addBallot: (ballot: Ballot) => void;
  addTopic: (topic: VoteTopic) => void;
  updateTopic: (id: string, updates: Partial<VoteTopic>) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      voteTopics: initialTopics,
      ballots: initialBallots,
      comments: initialComments,
      projects: initialProjects,
      members: initialMembers,
      currentUserId: "m1",
      addComment: (comment) =>
        set((state) => ({ comments: [...state.comments, comment] })),
      addBallot: (ballot) =>
        set((state) => ({ ballots: [...state.ballots, ballot] })),
      addTopic: (topic) =>
        set((state) => ({ voteTopics: [...state.voteTopics, topic] })),
      updateTopic: (id, updates) =>
        set((state) => ({
          voteTopics: state.voteTopics.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),
    }),
    { name: "voteflow-store" }
  )
);
