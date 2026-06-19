import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { products, categories } from "../../db/schema.js";
import { eq, ilike, desc, and } from "drizzle-orm";

export default async (req: Request) => {
  const url = new URL(req.url);
  const search = url.searchParams.get("search") || "";
  const category = url.searchParams.get("category") || "";
  const featured = url.searchParams.get("featured") === "true";
  const limit = parseInt(url.searchParams.get("limit") || "20");
  const offset = parseInt(url.searchParams.get("offset") || "0");

  const conditions = [eq(products.isActive, true)];
  if (search) conditions.push(ilike(products.name, `%${search}%`));
  if (featured) conditions.push(eq(products.isFeatured, true));

  const rows = await db
    .select()
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(desc(products.isFeatured), desc(products.rating))
    .limit(limit)
    .offset(offset);

  return Response.json(rows);
};

export const config: Config = { path: "/api/products" };
