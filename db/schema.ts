import { pgTable, serial, text, timestamp, integer, real, boolean, jsonb } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial().primaryKey(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  icon: text(),
  description: text(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: serial().primaryKey(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  categoryId: integer("category_id").references(() => categories.id),
  brand: text().notNull(),
  partNumber: text("part_number"),
  price: real().notNull(),
  originalPrice: real("original_price"),
  stock: integer().notNull().default(0),
  rating: real().default(0),
  reviewCount: integer("review_count").default(0),
  image: text(),
  images: jsonb().default([]),
  description: text(),
  shortDescription: text("short_description"),
  specifications: jsonb().default({}),
  compatibleVehicles: jsonb("compatible_vehicles").default([]),
  tags: jsonb().default([]),
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vehicles = pgTable("vehicles", {
  id: serial().primaryKey(),
  make: text().notNull(),
  model: text().notNull(),
  variant: text(),
  year: integer().notNull(),
  fuelType: text("fuel_type"),
  bodyType: text("body_type"),
  engineSize: text("engine_size"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vinLookups = pgTable("vin_lookups", {
  id: serial().primaryKey(),
  vin: text().notNull(),
  vehicleData: jsonb("vehicle_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cartItems = pgTable("cart_items", {
  id: serial().primaryKey(),
  sessionId: text("session_id").notNull(),
  productId: integer("product_id").references(() => products.id),
  quantity: integer().notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wishlistItems = pgTable("wishlist_items", {
  id: serial().primaryKey(),
  sessionId: text("session_id").notNull(),
  productId: integer("product_id").references(() => products.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial().primaryKey(),
  sessionId: text("session_id").notNull(),
  status: text().notNull().default("pending"),
  totalAmount: real("total_amount").notNull(),
  items: jsonb().default([]),
  shippingAddress: jsonb("shipping_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiAnalysisResults = pgTable("ai_analysis_results", {
  id: serial().primaryKey(),
  type: text().notNull(),
  inputData: jsonb("input_data"),
  result: jsonb().notNull(),
  sessionId: text("session_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial().primaryKey(),
  sessionId: text("session_id").notNull(),
  role: text().notNull(),
  content: text().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial().primaryKey(),
  productId: integer("product_id").references(() => products.id),
  sessionId: text("session_id"),
  rating: integer().notNull(),
  title: text(),
  content: text(),
  isVerified: boolean("is_verified").default(false),
  sentiment: text(),
  createdAt: timestamp("created_at").defaultNow(),
});
