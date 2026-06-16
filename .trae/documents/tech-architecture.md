## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 + Vite"]
        B["TailwindCSS 3"]
        C["Zustand 状态管理"]
        D["React Router v6"]
    end
    subgraph "数据层"
        E["LocalStorage 持久化"]
        F["Mock 数据服务"]
    end
    subgraph "工具层"
        G["日期处理 date-fns"]
        H["图标库 Lucide React"]
        I["拖拽排序 @dnd-kit"]
    end
    A --> C
    A --> D
    A --> B
    C --> E
    C --> F
    A --> G
    A --> H
    A --> I
```

## 2. 技术说明

- **前端**：React@18 + TailwindCSS@3 + Vite
- **初始化工具**：Vite (npm create vite@latest)
- **后端**：无（纯前端，数据使用 LocalStorage 持久化 + Mock 数据）
- **数据库**：LocalStorage + 内存状态管理
- **状态管理**：Zustand（轻量、简洁、支持持久化中间件）
- **路由**：React Router v6
- **拖拽排序**：@dnd-kit/core + @dnd-kit/sortable（排序投票场景）
- **图标**：Lucide React
- **日期处理**：date-fns

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 投票大厅 - 展示活跃投票列表与筛选 |
| `/create` | 创建投票 - 分步表单 |
| `/vote/:id` | 投票详情 - 投票操作、进度、评论 |
| `/vote/:id/results` | 投票结果 - 截止后详细统计 |
| `/archive` | 历史归档 - 已结束投票查询 |
| `/settings` | 设置 - 成员与权重管理 |

## 4. API定义

无后端API，使用 Zustand Store + LocalStorage 模拟数据操作。核心数据操作接口定义如下：

### 4.1 投票操作

```typescript
interface VoteOption {
  id: string;
  text: string;
  order: number;
  addedAt: number;
  isAppended: boolean;
}

interface VoteRule {
  type: "single" | "multiple" | "ranked";
  maxChoices?: number;
}

type Visibility = "public" | "anonymous";

interface WeightConfig {
  memberId: string;
  name: string;
  weight: number;
}

interface VoteTopic {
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
  status: "draft" | "active" | "closed";
  allowAppend: boolean;
}

interface Ballot {
  id: string;
  topicId: string;
  voterId: string;
  voterName: string;
  choices: string[];
  rankings?: Record<string, number>;
  weight: number;
  votedAt: number;
}

interface Comment {
  id: string;
  topicId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: number;
  parentId?: string;
}

interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
}

interface Project {
  id: string;
  name: string;
  color: string;
}

interface VoteResult {
  optionId: string;
  optionText: string;
  totalWeightedVotes: number;
  voteCount: number;
  percentage: number;
  rank?: number;
}
```

## 5. 服务器架构

不适用（纯前端项目）

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "VoteTopic" ||--o{ "VoteOption" : "包含"
    "VoteTopic" ||--o{ "Ballot" : "收到"
    "VoteTopic" ||--o{ "Comment" : "包含"
    "VoteTopic" }o--|| "Project" : "归属"
    "VoteTopic" ||--o{ "Attachment" : "附带"
    "VoteTopic" ||--o{ "WeightConfig" : "配置"
    "Member" ||--o{ "Ballot" : "提交"
    "Member" ||--o{ "Comment" : "发表"

    VoteTopic {
        string id PK
        string title
        string description
        string rule_type
        string visibility
        number deadline
        string status
        string projectId FK
        boolean allowAppend
    }

    VoteOption {
        string id PK
        string topicId FK
        string text
        number order
        boolean isAppended
    }

    Ballot {
        string id PK
        string topicId FK
        string voterId FK
        string choices
        number weight
        number votedAt
    }

    Comment {
        string id PK
        string topicId FK
        string authorId FK
        string content
        string parentId
    }

    Project {
        string id PK
        string name
        string color
    }

    Member {
        string id PK
        string name
        string avatar
        number defaultWeight
    }

    WeightConfig {
        string memberId FK
        number weight
    }

    Attachment {
        string id PK
        string name
        string url
        number size
    }
```

### 6.2 数据定义

使用 Zustand persist 中间件将以下 Store 持久化到 LocalStorage：

- `voteTopicsStore`: 投票议题列表
- `ballotsStore`: 投票记录
- `commentsStore`: 评论数据
- `projectsStore`: 项目列表
- `membersStore`: 成员列表与权重
- `notificationsStore`: 通知记录

初始 Mock 数据包含：
- 3个预设项目
- 6个预设成员（含不同权重）
- 2个进行中投票议题（1个公开单选、1个匿名多选）
- 1个已结束投票（含完整结果）
- 若干评论和投票记录
