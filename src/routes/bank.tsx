import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { deleteQuestion, listApprovedQuestions } from "@/lib/questions-db";
import type { Difficulty, StoredQuestion } from "@/lib/types";

export const Route = createFileRoute("/bank")({
  head: () => ({
    meta: [
      { title: "Question Bank · MathMint" },
      {
        name: "description",
        content: "Search, filter and export approved CBSE Mathematics questions.",
      },
    ],
  }),
  component: Bank,
});

function Bank() {
  const [items, setItems] = useState<StoredQuestion[]>([]);
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState<string>("all");
  const [topic, setTopic] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");

  async function load() {
    setItems(await listApprovedQuestions());
  }
  useEffect(() => {
    load();
  }, []);

  const topics = useMemo(
    () => Array.from(new Set(items.map((i) => i.topic))).sort(),
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (grade !== "all" && String(it.grade) !== grade) return false;
      if (topic !== "all" && it.topic !== topic) return false;
      if (difficulty !== "all" && it.difficulty !== difficulty) return false;
      if (
        q &&
        !`${it.question} ${it.topic} ${it.sub_topic}`.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [items, search, grade, topic, difficulty]);

  function exportJSON() {
    download(
      `mathmint-bank-${Date.now()}.json`,
      "application/json",
      JSON.stringify(filtered, null, 2),
    );
  }

  function exportCSV() {
    const headers = [
      "id",
      "grade",
      "topic",
      "sub_topic",
      "difficulty",
      "blooms_level",
      "estimated_time_minutes",
      "question",
      "correct_answer",
      "common_error_targeted",
      "teacher_notes",
      "created_at",
    ];
    const rows = filtered.map((q) =>
      headers.map((h) => csvCell((q as unknown as Record<string, unknown>)[h])).join(","),
    );
    download(
      `mathmint-bank-${Date.now()}.csv`,
      "text/csv",
      [headers.join(","), ...rows].join("\n"),
    );
  }

  async function remove(id: string) {
    await deleteQuestion(id);
    toast("Removed from bank");
    load();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Toaster richColors position="top-right" />
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Question Bank</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {items.length} approved · {filtered.length} shown
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            className="rounded-md border border-border bg-card px-3 py-1.5 text-sm hover:bg-secondary disabled:opacity-50"
          >
            ⬇ Export CSV
          </button>
          <button
            onClick={exportJSON}
            disabled={filtered.length === 0}
            className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-sm hover:bg-primary/90 disabled:opacity-50"
          >
            ⬇ Export JSON
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Total approved" value={items.length} />
        <Stat label="Topics" value={topics.length} />
        <Stat
          label="Avg. time (min)"
          value={
            items.length
              ? Math.round(
                  items.reduce((s, i) => s + i.estimated_time_minutes, 0) /
                    items.length,
                )
              : 0
          }
        />
        <Stat
          label="Hard questions"
          value={items.filter((i) => i.difficulty === "Hard").length}
        />
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 md:grid-cols-4 rounded-xl border border-border bg-card p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search question, topic…"
          className="rounded-md border border-input bg-background px-3 py-2 text-sm md:col-span-1"
        />
        <select
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All grades</option>
          {[6, 7, 8, 9].map((g) => (
            <option key={g} value={g}>
              Grade {g}
            </option>
          ))}
        </select>
        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All difficulties</option>
          {(["Easy", "Medium", "Hard"] as Difficulty[]).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="mt-10 text-center text-muted-foreground">
          {items.length === 0
            ? "No approved questions yet. Generate some on the Dashboard."
            : "No questions match your filters."}
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((q) => (
            <li
              key={q.id}
              className="rounded-xl border border-border bg-card p-4 flex flex-col"
            >
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-info/15 text-info font-medium">
                  Grade {q.grade}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium">
                  {q.topic}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                  {q.sub_topic}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-warning/20 text-warning-foreground font-medium">
                  {q.difficulty}
                </span>
              </div>
              <p className="mt-3 text-sm text-foreground leading-relaxed flex-1">
                {q.question}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                <span className="font-medium">Common error:</span>{" "}
                {q.common_error_targeted}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {new Date(q.created_at).toLocaleDateString()} · {q.estimated_time_minutes} min ·{" "}
                  {q.blooms_level}
                </span>
                <button
                  onClick={() => remove(q.id)}
                  className="text-destructive hover:underline"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-bold text-foreground">{value}</div>
    </div>
  );
}

function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return `"${s.replace(/"/g, '""').replace(/\n/g, " ")}"`;
}

function download(name: string, type: string, content: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
