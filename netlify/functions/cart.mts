import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { cartItems, products } from "../../db/schema.js";
import { eq, and } from "drizzle-orm";

export default async (req: Request) => {
  const url = new URL(req.url);
  const sessionId = req.headers.get("x-session-id") || url.searchParams.get("sessionId") || "anonymous";

  if (req.method === "GET") {
    const items = await db
      .select()
      .from(cartItems)
      .leftJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.sessionId, sessionId));
    return Response.json(items);
  }

  if (req.method === "POST") {
    const { productId, quantity = 1 } = await req.json();
    const existing = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.sessionId, sessionId), eq(cartItems.productId, productId)));
    if (existing.length > 0) {
      await db
        .update(cartItems)
        .set({ quantity: existing[0].quantity! + quantity })
        .where(eq(cartItems.id, existing[0].id));
    } else {
      await db.insert(cartItems).values({ sessionId, productId, quantity });
    }
    return Response.json({ success: true });
  }

  if (req.method === "DELETE") {
    const { itemId } = await req.json();
    await db.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.sessionId, sessionId)));
    return Response.json({ success: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = { path: "/api/cart" };
