import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { generateQuestions } from "@/lib/questions-api";
import { approveQuestion } from "@/lib/questions-db";
import type {
  Difficulty,
  GeneratedQuestion,
  GenerateParams,
  Grade,
} from "@/lib/types";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Generate Questions · MathMint" },
      {
        name: "description",
        content: "Generate, review and approve CBSE Mathematics questions.",
      },
    ],
  }),
  component: Dashboard,
});

interface DraftQuestion extends GeneratedQuestion {
  _key: string;
  _notes?: string;
  _editing?: boolean;
}

function Dashboard() {
  const [params, setParams] = useState<GenerateParams>({
    grade: 7,
    topic: "Algebra",
    sub_topic: "Linear equations",
    difficulty: "Medium",
    count: 3,
  });
  const [loading, setLoading] = useState(false);
  const [drafts, setDrafts] = useState<DraftQuestion[]>([]);

  function update<K extends keyof GenerateParams>(k: K, v: GenerateParams[K]) {
    setParams((p) => ({ ...p, [k]: v }));
  }

  async function handleGenerate() {
    if (!params.topic.trim() || !params.sub_topic.trim()) {
      toast.error("Topic and sub-topic are required");
      return;
    }
    setLoading(true);
    try {
      const qs = await generateQuestions(params);
      setDrafts(qs.map((q, i) => ({ ...q, _key: `${Date.now()}_${i}` })));
      toast.success(`Generated ${qs.length} question${qs.length > 1 ? "s" : ""}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(d: DraftQuestion) {
    await approveQuestion(d, d._notes);
    setDrafts((ds) => ds.filter((x) => x._key !== d._key));
    toast.success("Approved & saved to bank");
  }

  function handleReject(d: DraftQuestion) {
    setDrafts((ds) => ds.filter((x) => x._key !== d._key));
    toast("Rejected", { description: "Question discarded." });
  }

  async function handleRegenerate(d: DraftQuestion) {
    setLoading(true);
    try {
      const [q] = await generateQuestions({ ...params, count: 1 });
      setDrafts((ds) =>
        ds.map((x) => (x._key === d._key ? { ...q, _key: d._key, _notes: d._notes } : x)),
      );
      toast.success("Regenerated");
    } finally {
      setLoading(false);
    }
  }

  function patchDraft(key: string, patch: Partial<DraftQuestion>) {
    setDrafts((ds) => ds.map((x) => (x._key === key ? { ...x, ...patch } : x)));
  }

  async function handleBulkApprove() {
    for (const d of drafts) await approveQuestion(d, d._notes);
    toast.success(`Approved ${drafts.length} question${drafts.length > 1 ? "s" : ""}`);
    setDrafts([]);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Toaster richColors position="top-right" />
      <h1 className="text-2xl font-bold text-foreground">Question Generator</h1>
      <p className="text-sm text-muted-foreground mt-1">
        CBSE Mathematics · powered by Claude (wire up in{" "}
        <code className="text-xs bg-secondary px-1 rounded">src/lib/questions-api.ts</code>
        )
      </p>

      {/* Form */}
      <div className="mt-6 rounded-xl border border-border bg-card p-5 grid gap-4 md:grid-cols-2">
        <Field label="Grade Level">
          <select
            value={params.grade}
            onChange={(e) => update("grade", Number(e.target.value) as Grade)}
            className={selectCls}
          >
            {[6, 7, 8, 9].map((g) => (
              <option key={g} value={g}>
                Grade {g}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subject">
          <input
            disabled
            value="Mathematics — CBSE"
            className={`${inputCls} bg-muted text-muted-foreground`}
          />
        </Field>
        <Field label="Topic">
          <input
            value={params.topic}
            onChange={(e) => update("topic", e.target.value)}
            placeholder="e.g. Algebra"
            className={inputCls}
          />
        </Field>
        <Field label="Sub-topic">
          <input
            value={params.sub_topic}
            onChange={(e) => update("sub_topic", e.target.value)}
            placeholder="e.g. Linear equations"
            className={inputCls}
          />
        </Field>
        <Field label="Difficulty">
          <select
            value={params.difficulty}
            onChange={(e) => update("difficulty", e.target.value as Difficulty)}
            className={selectCls}
          >
            {(["Easy", "Medium", "Hard"] as Difficulty[]).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Number of Questions (1–10)">
          <input
            type="number"
            min={1}
            max={10}
            value={params.count}
            onChange={(e) =>
              update("count", Math.max(1, Math.min(10, Number(e.target.value) || 1)))
            }
            className={inputCls}
          />
        </Field>
        <div className="md:col-span-2 flex justify-end">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
          >
            {loading ? "Claude is generating questions…" : "Generate Questions"}
          </button>
        </div>
      </div>

      {/* Drafts */}
      {drafts.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Review ({drafts.length} pending)
            </h2>
            <button
              onClick={handleBulkApprove}
              className="text-sm rounded-md border border-border bg-card px-3 py-1.5 hover:bg-secondary transition-colors"
            >
              ✅ Bulk approve all
            </button>
          </div>
          <div className="mt-4 space-y-4">
            {drafts.map((d, i) => (
              <DraftCard
                key={d._key}
                index={i + 1}
                total={drafts.length}
                draft={d}
                onApprove={() => handleApprove(d)}
                onReject={() => handleReject(d)}
                onRegenerate={() => handleRegenerate(d)}
                onPatch={(patch) => patchDraft(d._key, patch)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
const selectCls = inputCls;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-muted-foreground mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}

function DraftCard({
  index,
  total,
  draft,
  onApprove,
  onReject,
  onRegenerate,
  onPatch,
}: {
  index: number;
  total: number;
  draft: DraftQuestion;
  onApprove: () => void;
  onReject: () => void;
  onRegenerate: () => void;
  onPatch: (patch: Partial<DraftQuestion>) => void;
}) {
  const [showSolution, setShowSolution] = useState(false);

  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <header className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Question {index} of {total}
        </span>
        <span className="inline-flex items-center gap-2">
          <Pill tone="info">Grade {draft.grade}</Pill>
          <Pill tone={diffTone(draft.difficulty)}>{draft.difficulty}</Pill>
        </span>
      </header>

      {draft._editing ? (
        <textarea
          value={draft.question}
          onChange={(e) => onPatch({ question: e.target.value })}
          rows={3}
          className={`mt-3 ${inputCls}`}
        />
      ) : (
        <p className="mt-3 text-foreground leading-relaxed">{draft.question}</p>
      )}

      <dl className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <Meta k="Topic" v={draft.topic} />
        <Meta k="Sub-topic" v={draft.sub_topic} />
        <Meta k="Bloom's level" v={draft.blooms_level} />
        <Meta k="Est. time" v={`${draft.estimated_time_minutes} min`} />
        <Meta k="Common error" v={draft.common_error_targeted} full />
      </dl>

      <button
        onClick={() => setShowSolution((s) => !s)}
        className="mt-3 text-xs font-medium text-primary hover:underline"
      >
        {showSolution ? "Hide solution" : "Show solution"}
      </button>
      {showSolution && (
        <div className="mt-2 rounded-md bg-secondary/60 p-3 text-sm">
          <p>
            <span className="font-medium">Answer:</span> {draft.correct_answer}
          </p>
          <ol className="mt-2 list-decimal list-inside space-y-1 text-muted-foreground">
            {draft.solution_steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      )}

      <textarea
        value={draft._notes ?? ""}
        onChange={(e) => onPatch({ _notes: e.target.value })}
        placeholder="Teacher notes (optional)…"
        rows={2}
        className={`mt-3 ${inputCls} text-sm`}
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <ActionBtn tone="success" onClick={onApprove}>✅ Approve</ActionBtn>
        <ActionBtn tone="destructive" onClick={onReject}>❌ Reject</ActionBtn>
        <ActionBtn tone="warning" onClick={onRegenerate}>🔄 Regenerate</ActionBtn>
        <ActionBtn tone="info" onClick={() => onPatch({ _editing: !draft._editing })}>
          ✏️ {draft._editing ? "Done editing" : "Edit"}
        </ActionBtn>
      </div>
    </article>
  );
}

function Meta({ k, v, full }: { k: string; v: string; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt>
      <dd className="text-foreground">{v}</dd>
    </div>
  );
}

type Tone = "info" | "success" | "warning" | "destructive";
function diffTone(d: Difficulty): Tone {
  return d === "Easy" ? "success" : d === "Medium" ? "info" : "warning";
}

function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const map: Record<Tone, string> = {
    info: "bg-info/15 text-info",
    success: "bg-success/15 text-success",
    warning: "bg-warning/20 text-warning-foreground",
    destructive: "bg-destructive/15 text-destructive",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[tone]}`}>
      {children}
    </span>
  );
}

function ActionBtn({
  tone,
  onClick,
  children,
}: {
  tone: Tone;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const map: Record<Tone, string> = {
    success: "bg-success text-success-foreground hover:opacity-90",
    destructive: "bg-destructive text-destructive-foreground hover:opacity-90",
    warning: "bg-warning text-warning-foreground hover:opacity-90",
    info: "bg-info text-info-foreground hover:opacity-90",
  };
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium transition-opacity ${map[tone]}`}
    >
      {children}
    </button>
  );
}
