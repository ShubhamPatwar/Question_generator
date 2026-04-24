// =============================================================================
// SUPABASE INTEGRATION POINT
// =============================================================================
// This file is the only place that touches the database. Replace each function
// body with a Supabase call when you wire up your project.
//
// Suggested SQL schema (run in your Supabase SQL editor):
//
//   create type question_status as enum ('pending', 'approved', 'rejected');
//   create type question_difficulty as enum ('Easy', 'Medium', 'Hard');
//
//   create table questions (
//     id uuid primary key default gen_random_uuid(),
//     question_text text not null,
//     topic text not null,
//     sub_topic text not null,
//     difficulty question_difficulty not null,
//     grade int not null check (grade between 6 and 9),
//     common_error_targeted text,
//     blooms_level text,
//     estimated_time_minutes int,
//     correct_answer text,
//     solution_steps jsonb,
//     status question_status not null default 'pending',
//     teacher_notes text,
//     created_at timestamptz not null default now(),
//     approved_at timestamptz
//   );
//
//   alter table questions enable row level security;
//   -- add policies appropriate to your auth setup.
//
// Then in each function below, swap the localStorage logic with e.g.:
//   const { data, error } = await supabase.from("questions").insert(...).select();
// =============================================================================

import type { GeneratedQuestion, StoredQuestion } from "./types";

const STORAGE_KEY = "lms.questions.v1";

function readAll(): StoredQuestion[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredQuestion[]) : [];
  } catch {
    return [];
  }
}

function writeAll(qs: StoredQuestion[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(qs));
}

function uid() {
  return `q_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function approveQuestion(
  q: GeneratedQuestion,
  teacherNotes?: string,
): Promise<StoredQuestion> {
  // TODO (Supabase): insert into `questions` with status='approved'.
  const stored: StoredQuestion = {
    ...q,
    id: uid(),
    status: "approved",
    teacher_notes: teacherNotes,
    created_at: new Date().toISOString(),
    approved_at: new Date().toISOString(),
  };
  const all = readAll();
  all.unshift(stored);
  writeAll(all);
  return stored;
}

export async function listApprovedQuestions(): Promise<StoredQuestion[]> {
  // TODO (Supabase): select * from questions where status='approved' order by created_at desc.
  return readAll().filter((q) => q.status === "approved");
}

export async function deleteQuestion(id: string): Promise<void> {
  // TODO (Supabase): delete from questions where id = $1.
  writeAll(readAll().filter((q) => q.id !== id));
}
