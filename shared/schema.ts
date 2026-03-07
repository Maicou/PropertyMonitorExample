import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'Wohnung', 'Grundstück', 'Mehrfamilienhaus', 'Haus'
  buildYear: integer("build_year").notNull(),
  heatingAgeYears: integer("heating_age_years").notNull(),
  windowsRenovationYear: integer("windows_renovation_year").notNull(),
  energyClass: text("energy_class").notNull(), // e.g. 'A', 'B', 'C'
  purchasePrice: integer("purchase_price").notNull(),
  currentLoan: integer("current_loan").notNull(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({ id: true });

export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;

// API Contract Types
export type CreatePropertyRequest = InsertProperty;
export type UpdatePropertyRequest = Partial<InsertProperty>;
export type PropertyResponse = Property;
export type PropertiesListResponse = Property[];
