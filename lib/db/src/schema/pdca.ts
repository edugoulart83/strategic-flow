import { pgTable, text, serial, timestamp, integer, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { companiesTable } from "./companies";

export const pdcaTable = pgTable("pdca_cycles", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companiesTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  plan: text("plan").notNull(),
  do: text("do"),
  check: text("check"),
  act: text("act"),
  currentPhase: text("current_phase").notNull().default("plan"), // plan, do, check, act
  status: text("status").notNull().default("active"), // active, completed, cancelled
  startDate: date("start_date"),
  endDate: date("end_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPdcaSchema = createInsertSchema(pdcaTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPdca = z.infer<typeof insertPdcaSchema>;
export type PdcaCycle = typeof pdcaTable.$inferSelect;
