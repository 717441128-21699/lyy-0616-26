import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import type { Comment } from "@/types";
import { useStore } from "@/store/index";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { zhCN } from "date-fns/locale/zh-CN";
import { Send, MessageCircle } from "lucide-react";

interface CommentSectionProps {
  topicId: string;
}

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

function CommentItem({
  comment,
}: {
  comment: Comment;
}) {
  const initial = comment.authorName.charAt(0).toUpperCase();
  const timeAgo = formatDistanceToNow(comment.createdAt, {
    addSuffix: true,
    locale: zhCN,
  });

  return (
    <div className="flex gap-3">
      <div
        className={cn(
          "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
          getAvatarColor(comment.authorId)
        )}
      >
        {initial}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">
            {comment.authorName}
          </span>
          <span className="text-xs text-slate-500">{timeAgo}</span>
        </div>
        <p className="mt-1 text-sm text-slate-300">{comment.content}</p>
      </div>
    </div>
  );
}

export default function CommentSection({ topicId }: CommentSectionProps) {
  const { comments, addComment, currentUserId, members } = useStore();
  const [content, setContent] = useState("");

  const currentMember = members.find((m) => m.id === currentUserId);

  const topicComments = useMemo(
    () =>
      comments
        .filter((c) => c.topicId === topicId)
        .sort((a, b) => a.createdAt - b.createdAt),
    [comments, topicId]
  );

  const topLevel = topicComments.filter((c) => !c.parentId);
  const getReplies = (parentId: string) =>
    topicComments.filter((c) => c.parentId === parentId);

  const handleSubmit = () => {
    if (!content.trim()) return;
    const comment: Comment = {
      id: crypto.randomUUID(),
      topicId,
      authorId: currentUserId,
      authorName: currentMember?.name ?? "Unknown",
      content: content.trim(),
      createdAt: Date.now(),
    };
    addComment(comment);
    setContent("");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        {topicComments.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <MessageCircle className="mb-2 h-8 w-8" />
            <p className="text-sm">暂无评论</p>
          </div>
        )}
        {topLevel.map((comment) => (
          <div key={comment.id} className="mb-4">
            <CommentItem comment={comment} />
            {getReplies(comment.id).map((reply) => (
              <div key={reply.id} className="ml-8 mt-2">
                <CommentItem comment={reply} />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t border-slate-700 p-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="发表评论..."
            className="flex-1 rounded-lg bg-slate-700 px-4 py-2 text-sm text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-amber-500/50"
          />
          <button
            onClick={handleSubmit}
            disabled={!content.trim()}
            className="rounded-lg bg-amber-500 p-2 text-slate-900 transition hover:bg-amber-400 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
