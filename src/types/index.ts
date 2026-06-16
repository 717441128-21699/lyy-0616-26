export interface VoteOption {
  id: string;
  text: string;
  order: number;
  addedAt: number;
  isAppended: boolean;
}

export interface DecisionRecord {
  conclusion: "passed" | "rejected" | "inconclusive";
  summary: string;
  keyVotes: string;
  reasons: string[];
  ownerId?: string;
  ownerName?: string;
  notes: string;
  updatedAt: number;
}

export interface VoteRule {
  type: "single" | "multiple" | "ranked";
  maxChoices?: number;
  quorum: {
    enabled: boolean;
    minParticipationRate: number;
  };
  passCondition: {
    type: "none" | "majority" | "absolute_majority" | "weighted_majority";
    threshold?: number;
  };
  templateId?: "committee" | "consensus" | "simple" | "custom";
}

export type Visibility = "public" | "anonymous";

export interface WeightConfig {
  memberId: string;
  name: string;
  weight: number;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  type?: string;
}

export interface VoteTopic {
  id: string;
  title: string;
  description: string;
  options: VoteOption[];
  rule: VoteRule;
  visibility: Visibility;
  weights: WeightConfig[];
  deadline: number;
  createdAt: number;
  createdBy: string;
  projectId: string;
  tags: string[];
  attachments: Attachment[];
  status: "active" | "closed" | "draft";
  allowAppend: boolean;
  decisionRecord?: DecisionRecord;
}

export interface Ballot {
  id: string;
  topicId: string;
  voterId: string;
  voterName: string;
  choices: string[];
  rankings?: Record<string, number>;
  weight: number;
  votedAt: number;
}

export interface Comment {
  id: string;
  topicId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: number;
  parentId?: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
  avatar: string;
  defaultWeight: number;
}

export interface VoteResult {
  optionId: string;
  optionText: string;
  totalWeightedVotes: number;
  voteCount: number;
  percentage: number;
  rank?: number;
}

export interface Notification {
  id: string;
  topicId: string;
  recipientId: string;
  type: "new_vote" | "reminder" | "option_appended" | "vote_closed";
  message: string;
  createdAt: number;
  read: boolean;
}
