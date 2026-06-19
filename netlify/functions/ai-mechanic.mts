import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "../../db/index.js";
import { chatMessages } from "../../db/schema.js";
import { eq, asc } from "drizzle-orm";

const anthropic = new Anthropic();

const SYSTEM_PROMPT = `You are AutoMech AI, an expert automotive mechanic assistant for AutoParts Pro marketplace. You help users:
1. Diagnose vehicle problems from descriptions
2. Recommend the right spare parts needed for repairs
3. Provide repair estimates and difficulty levels
4. Explain maintenance schedules and intervals
5. Troubleshoot common vehicle issues

Always be specific about parts needed, provide part names clearly, and suggest checking compatibility with the user's vehicle. When recommending parts, mention common brands. Keep responses concise but thorough. Format your responses clearly with bullet points when listing multiple items.

Vehicle types you support: Cars, Bikes, Trucks, EVs, Commercial vehicles
Languages: English (primary), but understand Hindi, Telugu, Tamil queries`;

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const { message, sessionId = "anonymous" } = await req.json();

  await db.insert(chatMessages).values({ sessionId, role: "user", content: message });

  const history = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.sessionId, sessionId))
    .orderBy(asc(chatMessages.createdAt))
    .limit(20);

  const messages = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages,
  });

  const assistantMessage = response.content[0].type === "text" ? response.content[0].text : "";
  await db.insert(chatMessages).values({ sessionId, role: "assistant", content: assistantMessage });

  return Response.json({ message: assistantMessage });
};

export const config: Config = { path: "/api/ai/mechanic" };
