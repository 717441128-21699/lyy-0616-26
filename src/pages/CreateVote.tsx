import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "@/store/index";
import type { VoteRule, Visibility, WeightConfig, VoteTopic, Attachment } from "@/types";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Vote,
  Eye,
  EyeOff,
  ListOrdered,
  CheckCircle,
  FileText,
  Settings,
  Clock,
  User,
  ToggleLeft,
  File,
  Link,
  Upload,
  Scale,
  Users,
  CheckCheck,
  ThumbsUp,
  FileEdit,
  LayoutTemplate,
  Lightbulb,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const STEPS = ["基本信息", "选项设置", "规则配置", "确认发布"];
const STEP_ICONS = [FileText, Vote, Settings, CheckCircle];

const GOVERNANCE_TEMPLATES = [
  {
    id: "committee" as const,
    icon: "🏛",
    name: "委员会表决",
    note: "适合董事会/委员会正式决策场景",
    quorum: { enabled: true, minParticipationRate: 75 },
    passCondition: { type: "absolute_majority" as const, threshold: 66.7 },
  },
  {
    id: "consensus" as const,
    icon: "🤝",
    name: "全员共识",
    note: "需全体参与且高度一致",
    quorum: { enabled: true, minParticipationRate: 100 },
    passCondition: { type: "absolute_majority" as const, threshold: 90 },
  },
  {
    id: "simple" as const,
    icon: "⚡",
    name: "普通多数",
    note: "快速决策，简单多数通过",
    quorum: { enabled: true, minParticipationRate: 50 },
    passCondition: { type: "majority" as const },
  },
  {
    id: "custom" as const,
    icon: "🔧",
    name: "自定义",
    note: "自由配置规则",
    quorum: { enabled: false, minParticipationRate: 50 },
    passCondition: { type: "none" as const },
  },
];

export default function CreateVote() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const draftId = searchParams.get("draftId");
  const { projects, members, addTopic, currentUserId, getTopicById, publishDraft, updateDraft } = useStore();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [options, setOptions] = useState<{ id: string; text: string }[]>([
    { id: crypto.randomUUID(), text: "" },
    { id: crypto.randomUUID(), text: "" },
  ]);
  const [allowAppend, setAllowAppend] = useState(false);
  const [voteType, setVoteType] = useState<VoteRule["type"]>("single");
  const [maxChoices, setMaxChoices] = useState(2);
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [weights, setWeights] = useState<WeightConfig[]>(
    members.map((m) => ({ memberId: m.id, name: m.name, weight: m.defaultWeight }))
  );
  const [deadline, setDeadline] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkName, setLinkName] = useState("");
  const [quorumEnabled, setQuorumEnabled] = useState(false);
  const [minParticipationRate, setMinParticipationRate] = useState(50);
  const [passConditionType, setPassConditionType] = useState<
    VoteRule["passCondition"]["type"]
  >("none");
  const [passThreshold, setPassThreshold] = useState(66.7);
  const [templateId, setTemplateId] = useState<"committee" | "consensus" | "simple" | "custom">("custom");
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (!draftId) return;
    const topic = getTopicById(draftId);
    if (!topic || topic.status !== "draft") return;
    setTitle(topic.title);
    setDescription(topic.description);
    setOptions(topic.options.map((o) => ({ id: o.id, text: o.text })));
    setVoteType(topic.rule.type);
    if (topic.rule.maxChoices !== undefined) {
      setMaxChoices(topic.rule.maxChoices);
    }
    setQuorumEnabled(topic.rule.quorum.enabled);
    setMinParticipationRate(topic.rule.quorum.minParticipationRate);
    setPassConditionType(topic.rule.passCondition.type);
    if (topic.rule.passCondition.threshold !== undefined) {
      setPassThreshold(topic.rule.passCondition.threshold);
    }
    setVisibility(topic.visibility);
    setWeights(topic.weights);
    setProjectId(topic.projectId);
    setTags(topic.tags);
    setAttachments(topic.attachments);
    setAllowAppend(topic.allowAppend);
    const d = new Date(topic.deadline);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    setDeadline(`${year}-${month}-${day}T${hours}:${minutes}`);
    if (topic.rule.templateId) {
      setTemplateId(topic.rule.templateId);
    }
  }, [draftId, getTopicById]);

  useEffect(() => {
    if (!saveSuccess) return;
    const t = setTimeout(() => setSaveSuccess(false), 2000);
    return () => clearTimeout(t);
  }, [saveSuccess]);

  const applyTemplate = (id: "committee" | "consensus" | "simple" | "custom") => {
    const tpl = GOVERNANCE_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    setTemplateId(id);
    setQuorumEnabled(tpl.quorum.enabled);
    setMinParticipationRate(tpl.quorum.minParticipationRate);
    setPassConditionType(tpl.passCondition.type);
    if (tpl.passCondition.threshold !== undefined) {
      setPassThreshold(tpl.passCondition.threshold);
    }
  };

  const formatSize = (size: number): string => {
    if (size < 1024) return "0 KB";
    if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
    return `${Math.round(size / (1024 * 1024))} MB`;
  };

  const validOptions = useMemo(
    () => options.filter((o) => o.text.trim()),
    [options]
  );

  const canProceed = useMemo(() => {
    if (step === 1) return title.trim().length > 0;
    if (step === 2) return validOptions.length >= 2;
    if (step === 3)
      return deadline !== "" && new Date(deadline).getTime() > Date.now();
    return true;
  }, [step, title, validOptions, deadline]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setTagInput("");
    }
  };

  const removeTag = (t: string) => setTags(tags.filter((tag) => tag !== t));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setAttachments([
        ...attachments,
        {
          id: crypto.randomUUID(),
          name: file.name,
          url: dataUrl,
          size: file.size,
          type: file.type,
        },
      ]);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleAddLink = () => {
    const name = linkName.trim();
    const url = linkUrl.trim();
    if (name && url) {
      setAttachments([
        ...attachments,
        { id: crypto.randomUUID(), name, url, size: 0, type: "link" },
      ]);
      setLinkName("");
      setLinkUrl("");
    }
  };

  const removeAttachment = (id: string) =>
    setAttachments(attachments.filter((a) => a.id !== id));

  const addOptionField = () =>
    setOptions([...options, { id: crypto.randomUUID(), text: "" }]);

  const removeOptionField = (id: string) => {
    if (options.length > 2) setOptions(options.filter((o) => o.id !== id));
  };

  const updateOptionText = (id: string, text: string) =>
    setOptions(options.map((o) => (o.id === id ? { ...o, text } : o)));

  const updateWeight = (memberId: string, weight: number) =>
    setWeights(
      weights.map((w) => (w.memberId === memberId ? { ...w, weight } : w))
    );

  const buildTopic = (status: VoteTopic["status"]): VoteTopic => ({
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    options: validOptions.map((o, i) => ({
      id: o.id,
      text: o.text.trim(),
      order: i + 1,
      addedAt: Date.now(),
      isAppended: false,
    })),
    rule: {
      type: voteType,
      maxChoices: voteType === "multiple" ? maxChoices : undefined,
      quorum: {
        enabled: quorumEnabled,
        minParticipationRate: minParticipationRate,
      },
      passCondition: {
        type: passConditionType,
        threshold:
          passConditionType === "absolute_majority" ||
          passConditionType === "weighted_majority"
            ? passThreshold
            : undefined,
      },
      templateId,
    },
    visibility,
    weights,
    deadline: new Date(deadline).getTime(),
    createdAt: Date.now(),
    createdBy: currentUserId,
    projectId,
    tags,
    attachments,
    status,
    allowAppend,
  });

  const handlePublish = () => {
    if (draftId) {
      publishDraft(draftId);
      navigate(`/vote/${draftId}`);
    } else {
      addTopic(buildTopic("active"));
      navigate("/");
    }
  };

  const handleDraft = () => {
    addTopic(buildTopic("draft"));
    navigate("/");
  };

  const handleSaveDraft = () => {
    if (!draftId) return;
    updateDraft(draftId, buildTopic("draft") as Partial<VoteTopic>);
    setSaveSuccess(true);
  };

  return (
    <div
      className="min-h-screen bg-slate-900 px-4 py-8 text-white"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <h1
            className="mb-2 flex items-center gap-2 text-2xl font-bold text-white"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            {draftId ? (
              <><FileEdit className="h-6 w-6 text-amber-400" /> 编辑草稿</>
            ) : (
              <><Vote className="h-6 w-6 text-amber-400" /> 发起新投票</>
            )}
          </h1>
          {saveSuccess && (
            <div className="rounded-lg bg-emerald-500/20 px-4 py-2 text-sm text-emerald-400">
              ✓ 已保存
            </div>
          )}
        </div>
        <div className="mb-8 flex items-center justify-between">
          {STEPS.map((label, i) => {
            const s = i + 1;
            const Icon = STEP_ICONS[i];
            const active = step === s;
            const done = step > s;
            return (
              <div key={s} className="flex flex-1 items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                      done
                        ? "border-emerald-500 bg-emerald-500"
                        : active
                          ? "border-amber-500 bg-amber-500/20"
                          : "border-slate-600 bg-slate-800"
                    }`}
                  >
                    {done ? (
                      <CheckCircle className="h-5 w-5 text-white" />
                    ) : (
                      <Icon
                        className={`h-5 w-5 ${active ? "text-amber-400" : "text-slate-500"}`}
                      />
                    )}
                  </div>
                  <span
                    className={`mt-1 text-xs ${active ? "text-amber-400" : done ? "text-emerald-400" : "text-slate-500"}`}
                  >
                    {label}
                  </span>
                </div>
                {i < 3 && (
                  <div
                    className={`mx-2 h-0.5 flex-1 ${step > s ? "bg-emerald-500" : "bg-slate-700"}`}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-6">
          {step === 1 && (
            <div className="space-y-5">
              <h2
                className="text-xl font-bold"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                基本信息
              </h2>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  议题标题
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="输入投票标题"
                  className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  议题描述
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="描述投票背景和目的"
                  className="w-full resize-none rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  所属项目
                </label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white outline-none focus:border-amber-500"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  标签
                </label>
                <div className="flex gap-2">
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="输入标签"
                    className="flex-1 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                  />
                  <button
                    onClick={addTag}
                    className="rounded-lg bg-amber-500/20 px-3 py-2 text-amber-400 transition hover:bg-amber-500/30"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 text-sm text-amber-400"
                      >
                        {t}
                        <button onClick={() => removeTag(t)}>
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  附件材料
                </label>
                {attachments.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {attachments.map((a) => (
                      <span
                        key={a.id}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm",
                          a.type === "link"
                            ? "bg-sky-500/20 text-sky-400"
                            : "bg-slate-700 text-slate-300"
                        )}
                      >
                        {a.type === "link" ? (
                          <Link className="h-3.5 w-3.5" />
                        ) : (
                          <File className="h-3.5 w-3.5" />
                        )}
                        <span className="max-w-[160px] truncate">{a.name}</span>
                        {a.type !== "link" && (
                          <span className="text-xs text-slate-400">
                            {formatSize(a.size)}
                          </span>
                        )}
                        <button
                          onClick={() => removeAttachment(a.id)}
                          className="ml-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      value={linkName}
                      onChange={(e) => setLinkName(e.target.value)}
                      placeholder="文件名"
                      className="flex-1 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                    />
                    <input
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="文件链接/URL"
                      className="flex-1 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                    />
                    <button
                      onClick={handleAddLink}
                      className="rounded-lg bg-amber-500/20 px-4 py-2 text-sm text-amber-400 transition hover:bg-amber-500/30"
                    >
                      添加
                    </button>
                  </div>
                  <div>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-600 px-4 py-2.5 text-sm text-slate-400 transition hover:border-amber-500 hover:text-amber-400"
                    >
                      <Upload className="h-4 w-4" /> 上传文件
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2
                className="text-xl font-bold"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                选项设置
              </h2>
              <div className="space-y-3">
                {options.map((opt, i) => (
                  <div key={opt.id} className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-sm text-slate-400">
                      {i + 1}
                    </span>
                    <input
                      value={opt.text}
                      onChange={(e) => updateOptionText(opt.id, e.target.value)}
                      placeholder={`选项 ${i + 1}`}
                      className="flex-1 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white placeholder-slate-500 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50"
                    />
                    {options.length > 2 && (
                      <button
                        onClick={() => removeOptionField(opt.id)}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/20 hover:text-red-400"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={addOptionField}
                className="flex items-center gap-2 rounded-lg border border-dashed border-slate-600 px-4 py-2.5 text-sm text-slate-400 transition hover:border-amber-500 hover:text-amber-400"
              >
                <Plus className="h-4 w-4" /> 添加选项
              </button>
              <div className="flex items-center justify-between rounded-lg bg-slate-700/50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <ToggleLeft className="h-5 w-5 text-slate-400" />
                  <span className="text-sm text-slate-300">允许追加选项</span>
                </div>
                <button
                  onClick={() => setAllowAppend(!allowAppend)}
                  className={`relative h-6 w-11 rounded-full transition ${allowAppend ? "bg-emerald-500" : "bg-slate-600"}`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${allowAppend ? "left-[22px]" : "left-0.5"}`}
                  />
                </button>
              </div>
              {validOptions.length < 2 && (
                <p className="text-sm text-red-400">至少需要2个选项</p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2
                className="text-xl font-bold"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                规则配置
              </h2>
              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  投票类型
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { value: "single" as const, icon: Vote, label: "单选" },
                      {
                        value: "multiple" as const,
                        icon: ListOrdered,
                        label: "多选",
                      },
                      {
                        value: "ranked" as const,
                        icon: ListOrdered,
                        label: "排序投票",
                      },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setVoteType(t.value)}
                      className={`flex flex-col items-center gap-2 rounded-lg border p-4 transition ${
                        voteType === t.value
                          ? "border-amber-500 bg-amber-500/10 text-amber-400"
                          : "border-slate-600 bg-slate-700/50 text-slate-400 hover:border-slate-500"
                      }`}
                    >
                      <t.icon className="h-6 w-6" />
                      <span className="text-sm">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              {voteType === "multiple" && (
                <div>
                  <label className="mb-1 block text-sm text-slate-400">
                    最多可选数
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={validOptions.length}
                    value={maxChoices}
                    onChange={(e) =>
                      setMaxChoices(
                        Math.min(
                          Math.max(2, Number(e.target.value)),
                          validOptions.length
                        )
                      )
                    }
                    className="w-32 rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white outline-none focus:border-amber-500"
                  />
                </div>
              )}
              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  可见性
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      {
                        value: "public" as const,
                        icon: Eye,
                        label: "公开票",
                        desc: "所有人可见投票详情",
                      },
                      {
                        value: "anonymous" as const,
                        icon: EyeOff,
                        label: "匿名票",
                        desc: "投票内容不公开",
                      },
                    ] as const
                  ).map((v) => (
                    <button
                      key={v.value}
                      onClick={() => setVisibility(v.value)}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-4 transition ${
                        visibility === v.value
                          ? "border-amber-500 bg-amber-500/10 text-amber-400"
                          : "border-slate-600 bg-slate-700/50 text-slate-400 hover:border-slate-500"
                      }`}
                    >
                      <v.icon className="h-6 w-6" />
                      <span className="text-sm font-medium">{v.label}</span>
                      <span className="text-xs text-slate-500">{v.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  投票权重
                </label>
                <div className="overflow-hidden rounded-lg border border-slate-600">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-700/50">
                        <th className="px-4 py-2 text-left text-slate-400">
                          <User className="mr-1 inline h-4 w-4" />
                          成员
                        </th>
                        <th className="px-4 py-2 text-right text-slate-400">
                          权重
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {weights.map((w) => (
                        <tr
                          key={w.memberId}
                          className="border-t border-slate-700"
                        >
                          <td className="px-4 py-2 text-white">{w.name}</td>
                          <td className="px-4 py-2 text-right">
                            <input
                              type="number"
                              step={0.5}
                              min={0.5}
                              value={w.weight}
                              onChange={(e) =>
                                updateWeight(
                                  w.memberId,
                                  Math.max(0.5, Number(e.target.value))
                                )
                              }
                              className="w-20 rounded border border-slate-600 bg-slate-700 px-2 py-1 text-right text-white outline-none focus:border-amber-500"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-300">
                  <LayoutTemplate className="h-4 w-4 text-amber-400" />
                  快速模板
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {GOVERNANCE_TEMPLATES.map((tpl) => {
                    const selected = templateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        onClick={() => applyTemplate(tpl.id)}
                        className={`flex flex-col items-start gap-1 rounded-lg border-2 p-3 text-left transition ${
                          selected
                            ? "border-amber-500 bg-amber-500/10"
                            : "border-slate-600 bg-slate-700/50 hover:border-slate-500"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{tpl.icon}</span>
                          <span
                            className={`text-sm font-bold ${
                              selected ? "text-amber-400" : "text-slate-300"
                            }`}
                          >
                            {tpl.name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{tpl.note}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-4 rounded-lg border border-slate-600 bg-slate-700/30 p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-300">
                  <Scale className="h-4 w-4 text-amber-400" />
                  治理规则
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-300">法定人数</span>
                    </div>
                    <button
                      onClick={() => setQuorumEnabled(!quorumEnabled)}
                      className={`relative h-6 w-11 rounded-full transition ${quorumEnabled ? "bg-emerald-500" : "bg-slate-600"}`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${quorumEnabled ? "left-[22px]" : "left-0.5"}`}
                      />
                    </button>
                  </div>
                  {quorumEnabled && (
                    <div className="space-y-2 pl-6">
                      <label className="block text-xs text-slate-400">
                        参与率达到多少视为有效投票
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={minParticipationRate}
                          onChange={(e) =>
                            setMinParticipationRate(Number(e.target.value))
                          }
                          className="flex-1 accent-amber-500"
                        />
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={5}
                            value={minParticipationRate}
                            onChange={(e) =>
                              setMinParticipationRate(
                                Math.min(
                                  100,
                                  Math.max(0, Number(e.target.value))
                                )
                              )
                            }
                            className="w-16 rounded border border-slate-600 bg-slate-700 px-2 py-1 text-right text-sm text-white outline-none focus:border-amber-500"
                          />
                          <span className="text-xs text-slate-400">%</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500">
                        需要至少{" "}
                        {Math.ceil(
                          (members.length * minParticipationRate) / 100
                        )}{" "}
                        人参与（共 {members.length} 人）
                      </p>
                    </div>
                  )}
                </div>
                <div className="space-y-3 border-t border-slate-600 pt-4">
                  <div className="flex items-center gap-2">
                    <CheckCheck className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-300">通过条件</span>
                  </div>
                  <div className="space-y-2 pl-6">
                    {(
                      [
                        {
                          value: "none" as const,
                          icon: ThumbsUp,
                          label: "无",
                          desc: "无需满足特定条件",
                        },
                        {
                          value: "majority" as const,
                          icon: CheckCheck,
                          label: "简单多数",
                          desc: "得票率超过 50% 方为有效胜出",
                        },
                        {
                          value: "absolute_majority" as const,
                          icon: CheckCheck,
                          label: "绝对多数",
                          desc: "达到或超过阈值比例",
                        },
                        {
                          value: "weighted_majority" as const,
                          icon: Scale,
                          label: "加权多数",
                          desc: "按加权票数比例计算",
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setPassConditionType(opt.value)}
                        className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition ${
                          passConditionType === opt.value
                            ? "border-amber-500 bg-amber-500/10"
                            : "border-slate-600 bg-slate-700/30 hover:border-slate-500"
                        }`}
                      >
                        <div
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            passConditionType === opt.value
                              ? "border-amber-500 bg-amber-500"
                              : "border-slate-500"
                          }`}
                        >
                          {passConditionType === opt.value && (
                            <div className="h-2 w-2 rounded-full bg-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-white">
                            {opt.label}
                          </div>
                          <div className="text-xs text-slate-500">
                            {opt.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                    {(passConditionType === "absolute_majority" ||
                      passConditionType === "weighted_majority") && (
                      <div className="mt-3 space-y-2">
                        <label className="block text-xs text-slate-400">
                          通过阈值
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.1}
                            value={passThreshold}
                            onChange={(e) =>
                              setPassThreshold(
                                Math.min(
                                  100,
                                  Math.max(0, Number(e.target.value))
                                )
                              )
                            }
                            className="w-24 rounded border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-amber-500"
                          />
                          <span className="text-xs text-slate-400">%</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-3 rounded-lg border border-slate-600 bg-slate-700/30 p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-300">
                  <Lightbulb className="h-4 w-4 text-amber-400" />
                  套用后判定说明
                </h3>
                <div className="space-y-2 text-sm">
                  {quorumEnabled ? (
                    <div className="flex items-start gap-2">
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-300">
                        需要 {Math.ceil((members.length * minParticipationRate) / 100)} 人以上参与方可生效（共 {members.length} 人）
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-300">
                        不设置法定人数，任何参与人数结果皆算
                      </span>
                    </div>
                  )}
                  {passConditionType === "none" ? (
                    <div className="flex items-start gap-2">
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-300">
                        不设通过门槛，票数最高者直接胜出
                      </span>
                    </div>
                  ) : passConditionType === "majority" ? (
                    <div className="flex items-start gap-2">
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-300">
                        胜出选项需获得：超过 50%
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-300">
                        胜出选项需获得：≥ {passThreshold}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-400">
                  <Clock className="mr-1 inline h-4 w-4" />
                  截止时间
                </label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-2.5 text-white outline-none focus:border-amber-500"
                />
                {deadline &&
                  new Date(deadline).getTime() <= Date.now() && (
                    <p className="mt-1 text-sm text-red-400">
                      截止时间必须在未来
                    </p>
                  )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2
                className="text-xl font-bold"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                确认发布
              </h2>
              <div className="space-y-4 rounded-lg bg-slate-700/50 p-4">
                <div>
                  <span className="text-sm text-slate-400">标题：</span>
                  <span className="text-white">{title}</span>
                </div>
                {description && (
                  <div>
                    <span className="text-sm text-slate-400">描述：</span>
                    <span className="text-slate-300">{description}</span>
                  </div>
                )}
                <div>
                  <span className="text-sm text-slate-400">项目：</span>
                  <span className="text-white">
                    {projects.find((p) => p.id === projectId)?.name}
                  </span>
                </div>
                {tags.length > 0 && (
                  <div>
                    <span className="text-sm text-slate-400">标签：</span>
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="mr-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-400"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <div>
                  <span className="text-sm text-slate-400">附件：</span>
                  <span className="text-white">{attachments.length} 个</span>
                </div>
                <div>
                  <span className="text-sm text-slate-400">选项：</span>
                  <span className="text-white">
                    {validOptions.map((o) => o.text).join("、")}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-slate-400">规则：</span>
                  <span className="text-white">
                    {voteType === "single"
                      ? "单选"
                      : voteType === "multiple"
                        ? `多选（最多${maxChoices}项）`
                        : "排序投票"}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-slate-400">法定人数：</span>
                  <span className="text-white">
                    {quorumEnabled
                      ? `开启（${minParticipationRate}%）`
                      : "关闭"}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-slate-400">通过条件：</span>
                  <span className="text-white">
                    {passConditionType === "none"
                      ? "无"
                      : passConditionType === "majority"
                        ? "简单多数"
                        : passConditionType === "absolute_majority"
                          ? `绝对多数（${passThreshold}%）`
                          : `加权多数（${passThreshold}%）`}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-slate-400">可见性：</span>
                  <span className="text-white">
                    {visibility === "public" ? "公开票" : "匿名票"}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-slate-400">截止：</span>
                  <span className="text-white">
                    {format(new Date(deadline), "yyyy-MM-dd HH:mm")}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-slate-400">允许追加：</span>
                  <span className="text-white">
                    {allowAppend ? "是" : "否"}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-600 bg-slate-800 p-4">
                <h3
                  className="mb-3 text-sm font-bold text-slate-400"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  投票预览
                </h3>
                <div className="space-y-2">
                  <h4
                    className="text-lg font-bold text-white"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    {title}
                  </h4>
                  <p className="text-sm text-slate-400">{description}</p>
                  <div className="space-y-2 pt-2">
                    {validOptions.map((o, i) => (
                      <div
                        key={o.id}
                        className="flex items-center gap-3 rounded-lg border border-slate-600 bg-slate-700/50 px-4 py-2.5"
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-500 text-xs text-slate-500" />
                        <span className="text-sm text-white">
                          {o.text || `选项 ${i + 1}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handlePublish}
                  className="flex-1 rounded-lg bg-amber-500 py-3 text-lg font-bold text-slate-900 transition hover:bg-amber-400"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {draftId ? "发布投票" : "发布投票"}
                </button>
                {draftId ? (
                  <button
                    onClick={handleSaveDraft}
                    className="rounded-lg border border-slate-600 px-6 py-3 text-slate-300 transition hover:bg-slate-700"
                  >
                    保存草稿
                  </button>
                ) : (
                  <button
                    onClick={handleDraft}
                    className="rounded-lg border border-slate-600 px-6 py-3 text-slate-300 transition hover:bg-slate-700"
                  >
                    保存草稿
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {step < 4 && (
          <div className="mt-6 flex justify-between">
            <button
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
              className="flex items-center gap-1 rounded-lg border border-slate-600 px-4 py-2 text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" /> 上一步
            </button>
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed}
              className="flex items-center gap-1 rounded-lg bg-amber-500 px-4 py-2 font-medium text-slate-900 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              下一步 <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
