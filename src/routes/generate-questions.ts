import { json } from '@tanstack/start';
import Anthropic from '@anthropic-ai/sdk';
import type { GenerateParams, GeneratedQuestion } from '../../lib/types';

export async function POST({ request }: { request: Request }) {
  try {
    const params: GenerateParams = await request.json();
    
    // Initialize Anthropic client
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || import.meta.env.VITE_ANTHROPIC_API_KEY,
    });

    // Call Claude API
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: `You are a CBSE mathematics question generator for grades 6-9. Generate questions that:
1. Follow CBSE curriculum standards
2. Target specific common student errors
3. Are age-appropriate and clear
4. Use proper mathematical notation

Return ONLY a valid JSON array with no additional text, markdown, or prose. Each object must have these exact keys:
{
  "question": "string",
  "topic": "string",
  "sub_topic": "string", 
  "difficulty": "Easy" | "Medium" | "Hard",
  "grade": number (6-9),
  "common_error_targeted": "string",
  "blooms_level": "Remember" | "Understand" | "Apply" | "Analyze",
  "estimated_time_minutes": number,
  "correct_answer": "string",
  "solution_steps": ["step1", "step2", "step3"]
}`,
      messages: [
        {
          role: 'user',
          content: `Generate ${params.count} mathematics questions for:
- Grade: ${params.grade}
- Topic: ${params.topic}
- Sub-topic: ${params.sub_topic}
- Difficulty: ${params.difficulty}

Return ONLY the JSON array, no other text.`
        }
      ]
    });

    // Extract text response
    const responseText = message.content[0].type === 'text' 
      ? message.content[0].text 
      : '';

    // Parse JSON (remove markdown code blocks if present)
    const cleanJson = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    
    const questions: GeneratedQuestion[] = JSON.parse(cleanJson);

    return json({ questions });
    
  } catch (error) {
    console.error('Error generating questions:', error);
    return json(
      { error: 'Failed to generate questions', details: String(error) },
      { status: 500 }
    );
  }
}