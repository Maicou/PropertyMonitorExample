import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  buildYear: integer("build_year").notNull(),
  heatingAgeYears: integer("heating_age_years").notNull(),
  windowsRenovationYear: integer("windows_renovation_year").notNull(),
  energyClass: text("energy_class").notNull(),
  purchasePrice: integer("purchase_price").notNull(),
  currentLoan: integer("current_loan").notNull(),
  
  // Component tracking
  heatingInstallYear: integer("heating_install_year"),
  heatingNextServiceYear: integer("heating_next_service_year"),
  windowsInstallYear: integer("windows_install_year"),
  windowsNextServiceYear: integer("windows_next_service_year"),
  roofInstallYear: integer("roof_install_year"),
  roofNextServiceYear: integer("roof_next_service_year"),
  facadeInstallYear: integer("facade_install_year"),
  facadeNextServiceYear: integer("facade_next_service_year"),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull(),
  filename: text("filename").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: text("mime_type"),
  category: text("category"), // 'protokoll', 'rechnung', 'verwaltung', 'sonstiges'
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  storagePath: text("storage_path").notNull(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({ id: true });
export const insertDocumentSchema = createInsertSchema(documents).omit({ id: true, uploadedAt: true });

export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

export type CreatePropertyRequest = InsertProperty;
export type UpdatePropertyRequest = Partial<InsertProperty>;
export type PropertyResponse = Property;
export type PropertiesListResponse = Property[];
export type DocumentResponse = Document;
export type DocumentsListResponse = Document[];
