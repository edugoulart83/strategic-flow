import { pgTable, text, serial, timestamp, integer, real, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { companiesTable } from "./companies";

export const actionPlansTable = pgTable("action_plans", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companiesTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  what: text("what").notNull(),
  why: text("why").notNull(),
  who: text("who").notNull(),
  where: text("where").notNull(),
  when: text("when").notNull(),
  howMuch: real("how_much"),
  howToDo: text("how_to_do").notNull(),
  status: text("status").notNull().default("not_started"), // not_started, in_progress, completed, cancelled
  priority: text("priority").notNull().default("medium"), // high, medium, low
  area: text("area").notNull(), // marketing, operations, logistics, hr, finance
  dueDate: date("due_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertActionPlanSchema = createInsertSchema(actionPlansTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertActionPlan = z.infer<typeof insertActionPlanSchema>;
export type ActionPlan = typeof actionPlansTable.$inferSelect;
