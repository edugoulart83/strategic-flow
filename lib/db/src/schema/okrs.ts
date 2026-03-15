import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { companiesTable } from "./companies";

export const okrsTable = pgTable("okrs", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companiesTable.id, { onDelete: "cascade" }),
  objective: text("objective").notNull(),
  quarter: text("quarter").notNull(), // Q1, Q2, Q3, Q4
  year: integer("year").notNull(),
  status: text("status").notNull().default("not_started"), // not_started, in_progress, completed, cancelled
  progress: real("progress").notNull().default(0),
  owner: text("owner"),
  alignment: text("alignment"), // top_down, bottom_up
  confidenceLevel: integer("confidence_level"), // 1-10
  obstacles: text("obstacles"),
  retrospectiveNotes: text("retrospective_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const keyResultsTable = pgTable("key_results", {
  id: serial("id").primaryKey(),
  okrId: integer("okr_id").notNull().references(() => okrsTable.id, { onDelete: "cascade" }),
  description: text("description").notNull(),
  currentValue: real("current_value").notNull().default(0),
  targetValue: real("target_value").notNull(),
  unit: text("unit").notNull(),
  progress: real("progress").notNull().default(0),
  confidenceLevel: integer("confidence_level"), // 1-10
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOkrSchema = createInsertSchema(okrsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOkr = z.infer<typeof insertOkrSchema>;
export type Okr = typeof okrsTable.$inferSelect;

export const insertKeyResultSchema = createInsertSchema(keyResultsTable).omit({ id: true, createdAt: true });
export type InsertKeyResult = z.infer<typeof insertKeyResultSchema>;
export type KeyResult = typeof keyResultsTable.$inferSelect;
