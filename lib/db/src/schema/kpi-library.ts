import { pgTable, text, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kpiLibraryTable = pgTable("kpi_library", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sector: text("sector").notNull(),
  area: text("area").notNull(),
  unit: text("unit").notNull(),
  description: text("description").notNull(),
  exampleTarget: text("example_target"),
});

export const insertKpiLibrarySchema = createInsertSchema(kpiLibraryTable).omit({ id: true });
export type InsertKpiLibrary = z.infer<typeof insertKpiLibrarySchema>;
export type KpiLibraryItem = typeof kpiLibraryTable.$inferSelect;
