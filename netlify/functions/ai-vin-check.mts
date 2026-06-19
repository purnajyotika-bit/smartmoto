import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "../../db/index.js";
import { vinLookups } from "../../db/schema.js";

const anthropic = new Anthropic();

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const { vin, partId, partName } = await req.json();

  if (!vin || vin.length !== 17) {
    return Response.json({ error: "Invalid VIN. Must be 17 characters." }, { status: 400 });
  }

  const prompt = `You are an automotive VIN decoder expert. Analyze this VIN: ${vin}

Decode the VIN and provide vehicle information. Then assess compatibility with the part: "${partName || partId || 'General compatibility check'}"

VIN Structure Analysis:
- Position 1-3: World Manufacturer Identifier (WMI)
- Position 4-8: Vehicle Descriptor Section (VDS)
- Position 9: Check digit
- Position 10: Model year
- Position 11: Plant code
- Position 12-17: Sequential number

Respond in JSON:
{
  "vin": "${vin}",
  "vehicle": {
    "make": "",
    "model": "",
    "year": 0,
    "country": "",
    "manufacturer": "",
    "bodyType": "",
    "engineType": "",
    "fuelType": "",
    "transmission": ""
  },
  "compatibility": {
    "isCompatible": true,
    "confidenceScore": 85,
    "compatibilityNotes": "",
    "warnings": [],
    "alternativeParts": []
  },
  "maintenanceSchedule": {
    "nextServiceDue": "",
    "recommendedServices": [],
    "criticalAlerts": []
  },
  "summary": ""
}`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  let result;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : { summary: text };
  } catch {
    result = { summary: text };
  }

  await db.insert(vinLookups).values({ vin, vehicleData: result });

  return Response.json(result);
};

export const config: Config = { path: "/api/ai/vin-check" };
