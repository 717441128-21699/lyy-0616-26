import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "@/store/index";
import type { Notification } from "@/types";
import {
  Bell,
  CheckCheck,
  Vote,
  AlertTriangle,
  CheckCircle,
  PlusCircle,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { zhCN } from "date-fns/locale/zh-CN";

interface NotificationCenterProps {
  open: boolean;
  onClose: () => void;
}

type FilterType = "all" | "unread" | "new_vote" | "vote_closed" | "option_appended";

const filterTabs: { key: FilterType; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "unread", label: "未读" },
  { key: "new_vote", label: "新投票" },
  { key: "vote_closed", label: "已截止" },
  { key: "option_appended", label: "追加选项" },
];

function getIcon(type: Notification["type"]) {
  switch (type) {
    case "new_vote":
      return <Vote className="h-4 w-4 text-amber-400" />;
    case "option_appended":
      return <PlusCircle className="h-4 w-4 text-blue-400" />;
    case "vote_closed":
      return <CheckCircle className="h-4 w-4 text-emerald-400" />;
    case "reminder":
      return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
  }
}

export default function NotificationCenter({
  open,
  onClose,
}: NotificationCenterProps) {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const myNotifs = useStore((s) => s.getMyNotifications());
  const markAllRead = useStore((s) => s.markAllNotificationsRead);
  const markRead = useStore((s) => s.markNotificationRead);
  const unreadCount = useStore((s) => s.getUnreadCount());

  if (!open) return null;

  const filteredNotifs = myNotifs.filter((n) => {
    switch (activeFilter) {
      case "all":
        return true;
      case "unread":
        return !n.read;
      case "new_vote":
        return n.type === "new_vote";
      case "vote_closed":
        return n.type === "vote_closed";
      case "option_appended":
        return n.type === "option_appended";
      default:
        return true;
    }
  });

  const showMarkAllRead = activeFilter === "unread" && filteredNotifs.length > 0;

  const handleClick = (n: Notification) => {
    if (!n.read) {
      markRead(n.id);
    }
  };

  const handleNavigate = (n: Notification) => {
    handleClick(n);
    onClose();
    navigate(`/vote/${n.topicId}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div className="relative z-10 h-full w-96 bg-slate-900 border-l border-slate-700 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-amber-400" />
            <h2 className="font-outfit text-lg font-bold text-white">
              通知中心
            </h2>
            {unreadCount > 0 && (
              <span className="text-[10px] inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-amber-500 text-slate-900 font-bold">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-slate-700">
          <div className="flex flex-wrap gap-1.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className={`px-3 py-1 text-xs font-medium rounded-full transition ${
                  activeFilter === tab.key
                    ? "bg-amber-500 text-slate-900"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-2 border-b border-slate-800">
          {showMarkAllRead ? (
            <button
              onClick={markAllRead}
              className="text-xs text-amber-400 hover:text-amber-300 font-medium transition"
            >
              全部标为已读
            </button>
          ) : (
            <div />
          )}
          <span className="text-xs text-slate-500">
            {filteredNotifs.length} 条通知
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredNotifs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
              {activeFilter === "unread" ? (
                <>
                  <CheckCircle className="mb-3 h-10 w-10 text-emerald-500 opacity-70" />
                  <p className="text-sm text-slate-400">全部已读 🎉</p>
                </>
              ) : (
                <>
                  <Bell className="mb-3 h-10 w-10 opacity-50" />
                  <p className="text-sm">暂无通知</p>
                </>
              )}
            </div>
          ) : (
            filteredNotifs.map((n) => (
              <button
                key={n.id}
                onClick={() => handleNavigate(n)}
                className={`w-full text-left flex gap-3 px-5 py-3 border-b border-slate-800 hover:bg-slate-800/50 transition relative ${
                  !n.read ? "pl-4" : ""
                }`}
              >
                {!n.read && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500" />
                )}
                <div className="mt-0.5 flex-shrink-0">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      n.read ? "bg-slate-800" : "bg-slate-700"
                    }`}
                  >
                    {getIcon(n.type)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm ${n.read ? "text-slate-500" : "text-white"}`}
                  >
                    {n.message}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {formatDistanceToNow(n.createdAt, {
                      addSuffix: true,
                      locale: zhCN,
                    })}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
