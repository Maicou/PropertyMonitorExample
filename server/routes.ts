import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingItems = await storage.getProperties();
  if (existingItems.length === 0) {
    await storage.createProperty({
      type: "Mehrfamilienhaus",
      buildYear: 1985,
      heatingAgeYears: 20,
      windowsRenovationYear: 1995,
      energyClass: "E",
      purchasePrice: 1200000,
      currentLoan: 800000,
      heatingInstallYear: 2005,
      heatingNextServiceYear: 2029,
      windowsInstallYear: 1995,
      windowsNextServiceYear: 2025,
      roofInstallYear: 1990,
      roofNextServiceYear: 2030,
      facadeInstallYear: 2000,
      facadeNextServiceYear: 2035,
    });
    await storage.createProperty({
      type: "Wohnung",
      buildYear: 2010,
      heatingAgeYears: 10,
      windowsRenovationYear: 2010,
      energyClass: "B",
      purchasePrice: 350000,
      currentLoan: 200000,
      heatingInstallYear: 2010,
      heatingNextServiceYear: 2035,
      windowsInstallYear: 2010,
      windowsNextServiceYear: 2040,
      roofInstallYear: 2010,
      roofNextServiceYear: 2040,
      facadeInstallYear: 2010,
      facadeNextServiceYear: 2045,
    });
    await storage.createProperty({
      type: "Haus",
      buildYear: 1960,
      heatingAgeYears: 5,
      windowsRenovationYear: 2018,
      energyClass: "D",
      purchasePrice: 650000,
      currentLoan: 150000,
      heatingInstallYear: 2020,
      heatingNextServiceYear: 2045,
      windowsInstallYear: 2018,
      windowsNextServiceYear: 2048,
      roofInstallYear: 1975,
      roofNextServiceYear: 2025,
      facadeInstallYear: 2005,
      facadeNextServiceYear: 2035,
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  seedDatabase().catch(console.error);

  // Properties
  app.get(api.properties.list.path, async (req, res) => {
    const props = await storage.getProperties();
    res.json(props);
  });

  app.get(api.properties.get.path, async (req, res) => {
    const prop = await storage.getProperty(Number(req.params.id));
    if (!prop) {
      return res.status(404).json({ message: 'Property not found' });
    }
    res.json(prop);
  });

  app.post(api.properties.create.path, async (req, res) => {
    try {
      const inputSchema = api.properties.create.input.extend({
        buildYear: z.coerce.number(),
        heatingAgeYears: z.coerce.number(),
        windowsRenovationYear: z.coerce.number(),
        purchasePrice: z.coerce.number(),
        currentLoan: z.coerce.number(),
        heatingInstallYear: z.coerce.number().optional(),
        heatingNextServiceYear: z.coerce.number().optional(),
        windowsInstallYear: z.coerce.number().optional(),
        windowsNextServiceYear: z.coerce.number().optional(),
        roofInstallYear: z.coerce.number().optional(),
        roofNextServiceYear: z.coerce.number().optional(),
        facadeInstallYear: z.coerce.number().optional(),
        facadeNextServiceYear: z.coerce.number().optional(),
      });
      const input = inputSchema.parse(req.body);
      const prop = await storage.createProperty(input);
      res.status(201).json(prop);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.properties.update.path, async (req, res) => {
    try {
      const inputSchema = api.properties.update.input.extend({
        buildYear: z.coerce.number().optional(),
        heatingAgeYears: z.coerce.number().optional(),
        windowsRenovationYear: z.coerce.number().optional(),
        purchasePrice: z.coerce.number().optional(),
        currentLoan: z.coerce.number().optional(),
        heatingInstallYear: z.coerce.number().optional(),
        heatingNextServiceYear: z.coerce.number().optional(),
        windowsInstallYear: z.coerce.number().optional(),
        windowsNextServiceYear: z.coerce.number().optional(),
        roofInstallYear: z.coerce.number().optional(),
        roofNextServiceYear: z.coerce.number().optional(),
        facadeInstallYear: z.coerce.number().optional(),
        facadeNextServiceYear: z.coerce.number().optional(),
      });
      const input = inputSchema.parse(req.body);
      const prop = await storage.updateProperty(Number(req.params.id), input);
      res.json(prop);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.properties.delete.path, async (req, res) => {
    await storage.deleteProperty(Number(req.params.id));
    res.status(204).send();
  });

  // Documents
  app.get(api.documents.list.path, async (req, res) => {
    const propertyId = Number(req.params.propertyId);
    const prop = await storage.getProperty(propertyId);
    if (!prop) {
      return res.status(404).json({ message: 'Property not found' });
    }
    const docs = await storage.getDocuments(propertyId);
    res.json(docs);
  });

  app.post(api.documents.create.path, async (req, res) => {
    try {
      const propertyId = Number(req.params.propertyId);
      const prop = await storage.getProperty(propertyId);
      if (!prop) {
        return res.status(404).json({ message: 'Property not found' });
      }

      const inputSchema = api.documents.create.input.extend({
        fileSize: z.coerce.number(),
      });
      const input = inputSchema.parse({
        ...req.body,
        propertyId,
      });
      const doc = await storage.createDocument(input);
      res.status(201).json(doc);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.documents.delete.path, async (req, res) => {
    const propertyId = Number(req.params.propertyId);
    const prop = await storage.getProperty(propertyId);
    if (!prop) {
      return res.status(404).json({ message: 'Property not found' });
    }
    await storage.deleteDocument(Number(req.params.docId));
    res.status(204).send();
  });

  return httpServer;
}
