export type Difficulty = "Easy" | "Medium" | "Hard";
export type Grade = 6 | 7 | 8 | 9;
export type QuestionStatus = "pending" | "approved" | "rejected";
export type BloomsLevel = "Remember" | "Understand" | "Apply" | "Analyze";

export interface GeneratedQuestion {
  question: string;
  topic: string;
  sub_topic: string;
  difficulty: Difficulty;
  grade: Grade;
  common_error_targeted: string;
  blooms_level: BloomsLevel;
  estimated_time_minutes: number;
  correct_answer: string;
  solution_steps: string[];
}

export interface StoredQuestion extends GeneratedQuestion {
  id: string;
  status: QuestionStatus;
  created_at: string;
  approved_at?: string;
  teacher_notes?: string;
}

export interface GenerateParams {
  grade: Grade;
  topic: string;
  sub_topic: string;
  difficulty: Difficulty;
  count: number;
}
