import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { categories } from "../../db/schema.js";

export default async (req: Request) => {
  const rows = await db.select().from(categories);
  return Response.json(rows);
};

export const config: Config = { path: "/api/categories" };
