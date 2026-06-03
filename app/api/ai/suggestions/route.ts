import { NextResponse } from "next/server";
import type { Goal } from "@/lib/types";

type SuggestionRequest = {
  goals: Goal[];
  schedulePreference?: string;
  startTime?: string;
  mode?: "suggestions" | "plan";
};

export async function POST(request: Request) {
  const body = (await request.json()) as SuggestionRequest;
  const goals = body.goals ?? [];
  const atRisk = goals.find((goal) => goal.streak === 0 || goal.misses.length > 0);
  const highestStreak = [...goals].sort((a, b) => b.streak - a.streak)[0];

  if (body.mode === "plan" && process.env.OPENAI_API_KEY) {
    try {
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
          instructions:
            "You are Ascend, a concise accountability coach. Return a practical daily schedule and task order. Keep it short, warm, and specific.",
          input: JSON.stringify({
            startTime: body.startTime ?? "07:30",
            schedulePreference: body.schedulePreference,
            goals: goals.map((goal) => ({
              title: goal.title,
              streak: goal.streak,
              difficulty: goal.difficulty,
              completedToday: goal.completions
            }))
          }),
          max_output_tokens: 260
        })
      });

      if (response.ok) {
        const data = await response.json();
        const text =
          data.output_text ??
          data.output?.flatMap((item: { content?: { text?: string }[] }) => item.content ?? []).map((item: { text?: string }) => item.text).filter(Boolean).join("\n");

        if (text) {
          return NextResponse.json({
            suggestions: [
              {
                title: "Plan My Day",
                body: text
              }
            ],
            poweredByOpenAI: true
          });
        }
      }
    } catch {
      // Fall through to the deterministic local planner.
    }
  }

  if (body.mode === "plan") {
    const start = body.startTime ?? "07:30";
    const taskOrder = [...goals]
      .sort((a, b) => (b.streak === a.streak ? Number(b.difficulty === "hard") - Number(a.difficulty === "hard") : b.streak - a.streak))
      .map((goal, index) => `${index + 1}. ${goal.title}`)
      .join("\n");

    return NextResponse.json({
      suggestions: [
        {
          title: "Plan My Day",
          body: `${start} - Start with a 10-minute setup.\n${taskOrder || "1. Create one task to anchor your day."}\nEnd the day with a two-minute check-in and post proof if you completed your main task.`
        }
      ],
      poweredByOpenAI: false
    });
  }

  const suggestions = [
    {
      title: "Protect the first promise",
      body: atRisk
        ? `Put "${atRisk.title}" in the next open 25-minute block and make the first step almost too easy.`
        : "Start with the shortest task before checking messages. Momentum beats intensity today."
    },
    {
      title: "Plan around your energy",
      body: body.schedulePreference
        ? `Your preference says: ${body.schedulePreference}. Place demanding goals in that window and leave admin work for later.`
        : "Put deep work early, movement midday, and review tasks in the evening."
    },
    {
      title: "Use social pressure well",
      body: highestStreak
        ? `Post a quick update after "${highestStreak.title}" so your partners see the streak is alive.`
        : "Ask a partner to check in before your usual drop-off time."
    }
  ];

  return NextResponse.json({ suggestions });
}
