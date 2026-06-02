import { streamText } from 'ai'

export async function POST(req: Request) {
  const { tasks } = await req.json()

  if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
    return new Response(JSON.stringify({ error: 'No tasks provided' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const taskSummary = tasks
    .map(
      (t: { text: string; completed: boolean; priority: string }, i: number) =>
        `${i + 1}. [${t.completed ? 'Done' : t.priority.toUpperCase()}] ${t.text}`
    )
    .join('\n')

  const result = streamText({
    model: 'openai/gpt-4o-mini',
    system: `You are a concise productivity assistant that analyzes todo lists.
Always respond in structured sections using markdown-style headers (##).
Be direct, practical, and brief. Maximum 300 words total.
Sections to include:
## Overview
## Key Insights
## Suggestions
## Priority Focus`,
    messages: [
      {
        role: 'user',
        content: `Analyze my todo list and give me actionable insights:\n\n${taskSummary}`,
      },
    ],
    maxOutputTokens: 400,
  })

  return result.toUIMessageStreamResponse()
}
