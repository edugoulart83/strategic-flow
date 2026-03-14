import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { companiesTable } from "./companies";

export const kpisTable = pgTable("kpis", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companiesTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  area: text("area").notNull(), // marketing, operations, logistics, hr, finance
  unit: text("unit").notNull(),
  currentValue: real("current_value").notNull().default(0),
  targetValue: real("target_value").notNull(),
  baselineValue: real("baseline_value"),
  frequency: text("frequency").notNull().default("monthly"), // daily, weekly, monthly, quarterly, yearly
  status: text("status").notNull().default("on_track"), // on_track, at_risk, off_track, achieved
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertKpiSchema = createInsertSchema(kpisTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertKpi = z.infer<typeof insertKpiSchema>;
export type Kpi = typeof kpisTable.$inferSelect;
