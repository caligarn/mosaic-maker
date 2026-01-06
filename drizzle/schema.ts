import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Mosaic pieces table - stores individual images that make up the collaborative mosaic
 */
export const mosaicPieces = mysqlTable("mosaic_pieces", {
  id: int("id").autoincrement().primaryKey(),
  /** S3 URL for the generated image */
  imageUrl: text("imageUrl").notNull(),
  /** S3 key for the image file */
  imageKey: varchar("imageKey", { length: 512 }).notNull(),
  /** Grid position X coordinate */
  positionX: int("positionX").notNull(),
  /** Grid position Y coordinate */
  positionY: int("positionY").notNull(),
  /** User prompt that generated this image */
  prompt: text("prompt").notNull(),
  /** Art style used for generation */
  artStyle: varchar("artStyle", { length: 255 }),
  /** Color palette constraint used */
  colorPalette: text("colorPalette"),
  /** Creator name (optional, for public access without auth) */
  creatorName: varchar("creatorName", { length: 255 }),
  /** User ID if authenticated (optional) */
  userId: int("userId"),
  /** River pattern ID used for this tile */
  riverPatternId: varchar("riverPatternId", { length: 64 }),
  /** Whether river exits from top edge */
  riverTop: int("riverTop").default(0).notNull(),
  /** Whether river exits from right edge */
  riverRight: int("riverRight").default(0).notNull(),
  /** Whether river exits from bottom edge */
  riverBottom: int("riverBottom").default(0).notNull(),
  /** Whether river exits from left edge */
  riverLeft: int("riverLeft").default(0).notNull(),
  /** Timestamp when piece was created */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MosaicPiece = typeof mosaicPieces.$inferSelect;
export type InsertMosaicPiece = typeof mosaicPieces.$inferInsert;
