import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { emailService } from "./services/email";
import { insertRsvpSchema, insertGuestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // RSVP Routes
  app.post("/api/rsvp", async (req, res) => {
    try {
      const validatedData = insertRsvpSchema.parse(req.body);
      const rsvp = await storage.createRsvp(validatedData);
      
      // Send email notifications
      await Promise.all([
        emailService.sendAdminNotification(rsvp),
        emailService.sendGuestConfirmation(rsvp),
      ]);
      
      res.json({ success: true, rsvp });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          message: "Validation error", 
          errors: error.errors 
        });
      } else {
        console.error("RSVP submission error:", error);
        res.status(500).json({ 
          success: false, 
          message: "Failed to submit RSVP" 
        });
      }
    }
  });

  app.get("/api/rsvps", async (req, res) => {
    try {
      const rsvps = await storage.getRsvps();
      res.json(rsvps);
    } catch (error) {
      console.error("Failed to fetch RSVPs:", error);
      res.status(500).json({ message: "Failed to fetch RSVPs" });
    }
  });

  app.get("/api/rsvp-stats", async (req, res) => {
    try {
      const stats = await storage.getRsvpStats();
      res.json(stats);
    } catch (error) {
      console.error("Failed to fetch RSVP stats:", error);
      res.status(500).json({ message: "Failed to fetch RSVP stats" });
    }
  });

  // Guest Management Routes
  app.get("/api/guests", async (req, res) => {
    try {
      const guests = await storage.getGuests();
      res.json(guests);
    } catch (error) {
      console.error("Failed to fetch guests:", error);
      res.status(500).json({ message: "Failed to fetch guests" });
    }
  });

  app.post("/api/guests", async (req, res) => {
    try {
      const { names } = req.body;
      if (!Array.isArray(names)) {
        return res.status(400).json({ message: "Names must be an array" });
      }
      
      const guests = await storage.createGuestsFromList(names);
      res.json({ success: true, guests });
    } catch (error) {
      console.error("Failed to create guests:", error);
      res.status(500).json({ message: "Failed to create guests" });
    }
  });

  app.delete("/api/guests", async (req, res) => {
    try {
      await storage.clearAllData();
      res.json({ success: true, message: "All data cleared successfully" });
    } catch (error) {
      console.error("Failed to clear data:", error);
      res.status(500).json({ message: "Failed to clear data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
