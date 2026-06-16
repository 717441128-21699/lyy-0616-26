import { cn } from "@/lib/utils";
import { useStore } from "@/store/index";
import { Home, PlusCircle, Archive, Settings, Vote } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { label: "投票大厅", icon: Home, path: "/" },
  { label: "创建投票", icon: PlusCircle, path: "/create" },
  { label: "历史归档", icon: Archive, path: "/archive" },
  { label: "设置", icon: Settings, path: "/settings" },
];

export default function Sidebar() {
  const location = useLocation();
  const { currentUserId, members } = useStore();
  const currentMember = members.find((m) => m.id === currentUserId);

  return (
    <aside className="flex h-screen w-64 flex-col bg-slate-900">
      <div className="flex items-center gap-2 px-6 py-5">
        <Vote className="h-7 w-7 text-amber-500" />
        <h1 className="font-outfit text-xl font-bold text-white">
          Vote<span className="text-amber-500">Flow</span>
        </h1>
      </div>

      <nav className="mt-2 flex-1 px-3">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                isActive
                  ? "border-l-2 border-amber-500 bg-amber-500/10 text-amber-400"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-300"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-slate-900">
            {currentMember?.name?.charAt(0).toUpperCase() ?? "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {currentMember?.name ?? "User"}
            </p>
            <p className="text-xs text-slate-500">
              权重: {currentMember?.defaultWeight ?? 1}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
