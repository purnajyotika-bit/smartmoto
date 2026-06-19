import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "../../db/index.js";
import { aiAnalysisResults } from "../../db/schema.js";

const anthropic = new Anthropic();

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const body = await req.json();
  const { imageBase64, mimeType = "image/jpeg", sessionId = "anonymous" } = body;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mimeType,
              data: imageBase64,
            },
          },
          {
            type: "text",
            text: `You are an automotive AI expert. Analyze this vehicle/part image and provide:

1. VEHICLE IDENTIFICATION (if full vehicle shown):
   - Make, Model, Variant, Approximate Year
   - Vehicle Type (Car/Bike/Truck/EV/Commercial)
   - Confidence score (0-100)

2. PART IDENTIFICATION (if spare part shown):
   - Part name and category
   - Part number format if visible
   - Compatible vehicle makes/models
   - Condition assessment

3. DAMAGE DETECTION (if damage visible):
   - Damaged components list
   - Severity (Minor/Moderate/Severe)
   - Estimated repair cost range in INR
   - Replacement parts needed

4. RECOMMENDED PARTS:
   - List 3-5 specific parts that may be needed
   - Include part categories for searching

Respond in valid JSON format:
{
  "vehicleId": { "make": "", "model": "", "variant": "", "year": 0, "type": "", "confidence": 0 },
  "partId": { "name": "", "category": "", "compatibleWith": [], "condition": "" },
  "damage": { "components": [], "severity": "", "estimatedCostINR": { "min": 0, "max": 0 }, "partsNeeded": [] },
  "recommendedParts": [{ "name": "", "category": "", "priority": "" }],
  "summary": ""
}`,
          },
        ],
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  let result;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : { summary: text };
  } catch {
    result = { summary: text };
  }

  await db.insert(aiAnalysisResults).values({
    type: "image_analysis",
    inputData: { mimeType },
    result,
    sessionId,
  });

  return Response.json(result);
};

export const config: Config = { path: "/api/ai/analyze-image" };
