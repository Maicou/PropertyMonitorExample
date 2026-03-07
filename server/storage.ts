import { db } from "./db";
import { properties, documents, type Property, type InsertProperty, type CreatePropertyRequest, type UpdatePropertyRequest, type Document, type InsertDocument } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getProperties(): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  createProperty(property: CreatePropertyRequest): Promise<Property>;
  updateProperty(id: number, updates: UpdatePropertyRequest): Promise<Property>;
  deleteProperty(id: number): Promise<void>;
  
  // Documents
  getDocuments(propertyId: number): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(docId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getProperties(): Promise<Property[]> {
    return await db.select().from(properties);
  }

  async getProperty(id: number): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property;
  }

  async createProperty(property: CreatePropertyRequest): Promise<Property> {
    const [newProperty] = await db.insert(properties).values(property).returning();
    return newProperty;
  }

  async updateProperty(id: number, updates: UpdatePropertyRequest): Promise<Property> {
    const [updated] = await db.update(properties)
      .set(updates)
      .where(eq(properties.id, id))
      .returning();
    return updated;
  }

  async deleteProperty(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.propertyId, id));
    await db.delete(properties).where(eq(properties.id, id));
  }

  async getDocuments(propertyId: number): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.propertyId, propertyId));
  }

  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDoc] = await db.insert(documents).values(document).returning();
    return newDoc;
  }

  async deleteDocument(docId: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, docId));
  }
}

export const storage = new DatabaseStorage();
