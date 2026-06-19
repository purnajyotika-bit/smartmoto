import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "../../db/index.js";
import { aiAnalysisResults } from "../../db/schema.js";

const anthropic = new Anthropic();

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const { vehicleAge, mileage, vehicleType, make, model, fuelType, lastServiceDate, issues } = await req.json();

  const prompt = `You are an AI predictive maintenance expert for automotive vehicles. Analyze this vehicle's data and predict maintenance needs.

Vehicle Data:
- Type: ${vehicleType || "Car"}
- Make: ${make || "Unknown"}
- Model: ${model || "Unknown"}
- Age: ${vehicleAge} years
- Mileage: ${mileage} km
- Fuel Type: ${fuelType || "Petrol"}
- Last Service Date: ${lastServiceDate || "Unknown"}
- Reported Issues: ${issues || "None"}

Provide a comprehensive predictive maintenance report in JSON:
{
  "riskLevel": "Low/Medium/High/Critical",
  "overallHealthScore": 75,
  "predictedMaintenance": [
    {
      "component": "",
      "urgency": "Immediate/Soon/Scheduled",
      "estimatedCostINR": { "min": 0, "max": 0 },
      "dueInKm": 0,
      "dueInDays": 0,
      "description": ""
    }
  ],
  "partsToReplace": [
    {
      "partName": "",
      "category": "",
      "urgency": "",
      "lifespan": ""
    }
  ],
  "maintenanceTips": [],
  "estimatedAnnualCostINR": 0,
  "summary": ""
}`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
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

  await db.insert(aiAnalysisResults).values({
    type: "predictive_maintenance",
    inputData: { vehicleAge, mileage, make, model, fuelType },
    result,
    sessionId: "anonymous",
  });

  return Response.json(result);
};

export const config: Config = { path: "/api/ai/maintenance" };
