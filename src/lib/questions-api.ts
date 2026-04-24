import type { GenerateParams, GeneratedQuestion } from "./types";

export async function generateQuestions(
  params: GenerateParams,
): Promise<GeneratedQuestion[]> {
  const res = await fetch("/api/generate-questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.details || "Failed to generate questions");
  }
  
  const json = await res.json();
  return json.questions as GeneratedQuestion[];
}

// // =============================================================================
// // CLAUDE API INTEGRATION POINT
// // =============================================================================
// // Replace the body of `generateQuestions` with a call to your own backend
// // (which in turn calls Anthropic's Claude API). Do NOT call Anthropic directly
// // from the browser — your ANTHROPIC_API_KEY must stay on the server.
// //
// // Recommended server contract:
// //   POST /api/generate-questions
// //   body: GenerateParams
// //   returns: { questions: GeneratedQuestion[] }
// //
// // Suggested Claude system prompt + user prompt are documented in the README
// // section at the bottom of this file.
// // =============================================================================

// import type { GenerateParams, GeneratedQuestion, Difficulty, BloomsLevel } from "./types";

// export async function generateQuestions(
//   params: GenerateParams,
// ): Promise<GeneratedQuestion[]> {
//   // -----------------------------------------------------------------
//   // TODO (you): replace this mock with a real fetch to your backend.
//   //
//   // Example:
//   //   const res = await fetch("/api/generate-questions", {
//   //     method: "POST",
//   //     headers: { "Content-Type": "application/json" },
//   //     body: JSON.stringify(params),
//   //   });
//   //   if (!res.ok) throw new Error("Failed to generate questions");
//   //   const json = await res.json();
//   //   return json.questions as GeneratedQuestion[];
//   // -----------------------------------------------------------------
//   await new Promise((r) => setTimeout(r, 1200)); // simulate latency
//   return Array.from({ length: params.count }, (_, i) =>
//     mockQuestion(params, i + 1),
//   );
// }

// function mockQuestion(p: GenerateParams, n: number): GeneratedQuestion {
//   const blooms: BloomsLevel[] = ["Remember", "Understand", "Apply", "Analyze"];
//   const timeByDiff: Record<Difficulty, number> = { Easy: 2, Medium: 3, Hard: 5 };
//   return {
//     question: `[${p.difficulty} ${p.topic}] Sample question #${n}: Solve and explain a problem related to ${p.sub_topic} for grade ${p.grade}.`,
//     topic: p.topic,
//     sub_topic: p.sub_topic,
//     difficulty: p.difficulty,
//     grade: p.grade,
//     common_error_targeted:
//       "Students often forget to apply the correct order of operations or mishandle signs when rearranging terms.",
//     blooms_level: blooms[(n + p.grade) % blooms.length],
//     estimated_time_minutes: timeByDiff[p.difficulty],
//     correct_answer: "Sample answer (replace with Claude output).",
//     solution_steps: [
//       "Read the problem and identify the unknown.",
//       `Apply the relevant ${p.sub_topic} rule.`,
//       "Simplify and verify your answer.",
//     ],
//   };
// }

// /* =============================================================================
//  * REFERENCE: Suggested Claude prompt for your backend
//  * -----------------------------------------------------------------------------
//  * SYSTEM:
//  *   You are a CBSE mathematics question generator for grades 6-9. Generate
//  *   questions that follow CBSE curriculum standards, target specific common
//  *   student errors, are age-appropriate and clear, and use proper notation.
//  *   Return ONLY a JSON array (no prose) of objects with keys:
//  *     question, topic, sub_topic, difficulty, grade,
//  *     common_error_targeted, blooms_level, estimated_time_minutes,
//  *     correct_answer, solution_steps (array of strings)
//  *
//  * USER:
//  *   Generate {count} mathematics questions for:
//  *   - Grade: {grade}
//  *   - Topic: {topic}
//  *   - Sub-topic: {sub_topic}
//  *   - Difficulty: {difficulty}
//  * ============================================================================= */
