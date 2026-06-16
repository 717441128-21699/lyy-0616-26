import { useState } from "react";
import { useStore } from "@/store/index";
import type { Member, Project } from "@/types";
import { Users, FolderOpen, Bell, Plus, Trash2, Save, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

const PRESET_COLORS = ["#F59E0B", "#10B981", "#6366F1", "#EF4444", "#EC4899", "#8B5CF6", "#14B8A6", "#F97316"];

const AVATAR_COLORS = [
  "bg-amber-500",
  "bg-emerald-500",
  "bg-indigo-500",
  "bg-rose-500",
  "bg-pink-500",
  "bg-violet-500",
  "bg-teal-500",
  "bg-orange-500",
];

function getAvatarColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

export default function Settings() {
  const { members, projects, voteTopics } = useStore();
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberWeight, setNewMemberWeight] = useState(1);
  const [editingWeights, setEditingWeights] = useState<Record<string, number>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [addProjectOpen, setAddProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectColor, setNewProjectColor] = useState(PRESET_COLORS[0]);
  const [deleteProjectConfirm, setDeleteProjectConfirm] = useState<string | null>(null);
  const [notifications, setNotifications] = useState({
    newVote: true,
    reminder: true,
    optionAppended: false,
    voteClosed: true,
  });

  const handleSaveWeight = (memberId: string) => {
    if (editingWeights[memberId] !== undefined) {
      const { members: _, ...rest } = useStore.getState();
      const updatedMembers = useStore.getState().members.map((m) =>
        m.id === memberId ? { ...m, defaultWeight: editingWeights[memberId] } : m
      );
      useStore.setState({ members: updatedMembers });
      setEditingWeights((prev) => {
        const next = { ...prev };
        delete next[memberId];
        return next;
      });
    }
  };

  const handleAddMember = () => {
    if (!newMemberName.trim()) return;
    const id = `m${Date.now()}`;
    const newMember: Member = {
      id,
      name: newMemberName.trim(),
      avatar: "",
      defaultWeight: newMemberWeight,
    };
    useStore.setState({ members: [...useStore.getState().members, newMember] });
    setNewMemberName("");
    setNewMemberWeight(1);
    setAddMemberOpen(false);
  };

  const handleDeleteMember = (memberId: string) => {
    useStore.setState({
      members: useStore.getState().members.filter((m) => m.id !== memberId),
    });
    setDeleteConfirm(null);
  };

  const handleAddProject = () => {
    if (!newProjectName.trim()) return;
    const id = `p${Date.now()}`;
    const newProject: Project = {
      id,
      name: newProjectName.trim(),
      color: newProjectColor,
    };
    useStore.setState({ projects: [...useStore.getState().projects, newProject] });
    setNewProjectName("");
    setNewProjectColor(PRESET_COLORS[0]);
    setAddProjectOpen(false);
  };

  const handleDeleteProject = (projectId: string) => {
    useStore.setState({
      projects: useStore.getState().projects.filter((p) => p.id !== projectId),
    });
    setDeleteProjectConfirm(null);
  };

  const canDeleteProject = (projectId: string) => {
    return !voteTopics.some((t) => t.projectId === projectId && t.status === "active");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <h1 className="font-outfit text-3xl font-bold text-white">设置</h1>

      <section className="rounded-xl bg-slate-800/50 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-amber-500" />
          <h2 className="font-outfit text-xl font-semibold text-white">团队成员管理</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700 text-left text-sm text-slate-400">
                <th className="pb-3 pr-4">成员</th>
                <th className="pb-3 pr-4">默认权重</th>
                <th className="pb-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member, index) => (
                <tr key={member.id} className="border-b border-slate-700/50">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white", getAvatarColor(index))}>
                        {member.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-slate-200">{member.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step={0.5}
                        min={0.5}
                        value={editingWeights[member.id] ?? member.defaultWeight}
                        onChange={(e) =>
                          setEditingWeights((prev) => ({
                            ...prev,
                            [member.id]: parseFloat(e.target.value) || 0.5,
                          }))
                        }
                        className="w-20 rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                      {editingWeights[member.id] !== undefined && editingWeights[member.id] !== member.defaultWeight && (
                        <button
                          onClick={() => handleSaveWeight(member.id)}
                          className="rounded-md bg-amber-500/20 p-1 text-amber-400 hover:bg-amber-500/30"
                        >
                          <Save className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-3 text-right">
                    {deleteConfirm === member.id ? (
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs text-red-400">确认删除?</span>
                        <button
                          onClick={() => handleDeleteMember(member.id)}
                          className="rounded-md bg-red-500/20 px-2 py-1 text-xs text-red-400 hover:bg-red-500/30"
                        >
                          确认
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="rounded-md bg-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-600"
                        >
                          取消
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(member.id)}
                        className="rounded-md p-1 text-slate-500 hover:bg-slate-700 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {addMemberOpen ? (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 p-3">
            <input
              type="text"
              placeholder="成员姓名"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              className="rounded-md border border-slate-600 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <input
              type="number"
              step={0.5}
              min={0.5}
              value={newMemberWeight}
              onChange={(e) => setNewMemberWeight(parseFloat(e.target.value) || 0.5)}
              className="w-20 rounded-md border border-slate-600 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button
              onClick={handleAddMember}
              className="rounded-md bg-amber-500 px-3 py-1.5 text-sm font-medium text-slate-900 hover:bg-amber-400"
            >
              保存
            </button>
            <button
              onClick={() => setAddMemberOpen(false)}
              className="rounded-md bg-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-600"
            >
              取消
            </button>
          </div>
        ) : (
          <button
            onClick={() => setAddMemberOpen(true)}
            className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-slate-600 px-4 py-2 text-sm text-slate-400 hover:border-amber-500 hover:text-amber-400"
          >
            <UserPlus className="h-4 w-4" />
            添加成员
          </button>
        )}
      </section>

      <section className="rounded-xl bg-slate-800/50 p-6">
        <div className="mb-4 flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-amber-500" />
          <h2 className="font-outfit text-xl font-semibold text-white">项目管理</h2>
        </div>

        <div className="space-y-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex items-center justify-between rounded-lg bg-slate-800 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: project.color }} />
                <span className="text-sm font-medium text-slate-200">{project.name}</span>
              </div>
              {deleteProjectConfirm === project.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-400">确认删除?</span>
                  <button
                    onClick={() => handleDeleteProject(project.id)}
                    className="rounded-md bg-red-500/20 px-2 py-1 text-xs text-red-400 hover:bg-red-500/30"
                  >
                    确认
                  </button>
                  <button
                    onClick={() => setDeleteProjectConfirm(null)}
                    className="rounded-md bg-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-600"
                  >
                    取消
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (canDeleteProject(project.id)) {
                      setDeleteProjectConfirm(project.id);
                    }
                  }}
                  disabled={!canDeleteProject(project.id)}
                  className={cn(
                    "rounded-md p-1",
                    canDeleteProject(project.id)
                      ? "text-slate-500 hover:bg-slate-700 hover:text-red-400"
                      : "cursor-not-allowed text-slate-700"
                  )}
                  title={!canDeleteProject(project.id) ? "该项目下有活跃投票，无法删除" : "删除项目"}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {addProjectOpen ? (
          <div className="mt-4 rounded-lg border border-slate-700 bg-slate-800 p-3">
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="项目名称"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                className="rounded-md border border-slate-600 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
              <div className="flex items-center gap-1.5">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setNewProjectColor(color)}
                    className={cn(
                      "h-6 w-6 rounded-full border-2 transition",
                      newProjectColor === color ? "border-white" : "border-transparent"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <button
                onClick={handleAddProject}
                className="rounded-md bg-amber-500 px-3 py-1.5 text-sm font-medium text-slate-900 hover:bg-amber-400"
              >
                保存
              </button>
              <button
                onClick={() => setAddProjectOpen(false)}
                className="rounded-md bg-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-600"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setAddProjectOpen(true)}
            className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-slate-600 px-4 py-2 text-sm text-slate-400 hover:border-amber-500 hover:text-amber-400"
          >
            <Plus className="h-4 w-4" />
            添加项目
          </button>
        )}
      </section>

      <section className="rounded-xl bg-slate-800/50 p-6">
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-5 w-5 text-amber-500" />
          <h2 className="font-outfit text-xl font-semibold text-white">通知设置</h2>
        </div>

        <div className="space-y-3">
          {[
            { key: "newVote" as const, label: "新投票通知" },
            { key: "reminder" as const, label: "投票截止提醒" },
            { key: "optionAppended" as const, label: "选项追加通知" },
            { key: "voteClosed" as const, label: "投票结果通知" },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between rounded-lg bg-slate-800 px-4 py-3">
              <span className="text-sm text-slate-300">{item.label}</span>
              <button
                onClick={() =>
                  setNotifications((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                }
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  notifications[item.key] ? "bg-amber-500" : "bg-slate-600"
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                    notifications[item.key] && "translate-x-5"
                  )}
                />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
