import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { companiesTable } from "./companies";

export const missionVisionValuesTable = pgTable("mission_vision_values", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companiesTable.id, { onDelete: "cascade" }),
  mission: text("mission"),
  vision: text("vision"),
  values: text("values"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMissionVisionValuesSchema = createInsertSchema(missionVisionValuesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMissionVisionValues = z.infer<typeof insertMissionVisionValuesSchema>;
export type MissionVisionValues = typeof missionVisionValuesTable.$inferSelect;
