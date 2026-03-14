import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { companiesTable } from "./companies";

export const swotItemsTable = pgTable("swot_items", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull().references(() => companiesTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // strength, weakness, opportunity, threat
  description: text("description").notNull(),
  impact: text("impact").notNull(), // high, medium, low
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSwotItemSchema = createInsertSchema(swotItemsTable).omit({ id: true, createdAt: true });
export type InsertSwotItem = z.infer<typeof insertSwotItemSchema>;
export type SwotItem = typeof swotItemsTable.$inferSelect;
