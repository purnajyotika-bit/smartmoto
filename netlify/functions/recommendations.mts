import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { products, categories } from "../../db/schema.js";
import { eq, desc, and, ne } from "drizzle-orm";

export default async (req: Request) => {
  const url = new URL(req.url);
  const productId = parseInt(url.searchParams.get("productId") || "0");
  const categoryId = parseInt(url.searchParams.get("categoryId") || "0");
  const limit = parseInt(url.searchParams.get("limit") || "8");

  const conditions = [eq(products.isActive, true)];
  if (productId) conditions.push(ne(products.id, productId));
  if (categoryId) conditions.push(eq(products.categoryId, categoryId));

  const rows = await db
    .select()
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(desc(products.rating), desc(products.reviewCount))
    .limit(limit);

  return Response.json(rows);
};

export const config: Config = { path: "/api/recommendations" };
