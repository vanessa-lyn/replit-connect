import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCheckInSchema, insertReservationSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get current user (mock for now)
  app.get("/api/user", async (req, res) => {
    try {
      // In real app, get from session/token
      const users = await storage.getSpaces(); // This gets all users for demo
      const user = await storage.getUserByUsername("john.doe");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Get all spaces
  app.get("/api/spaces", async (req, res) => {
    try {
      const spaces = await storage.getSpaces();
      res.json(spaces);
    } catch (error) {
      res.status(500).json({ message: "Failed to get spaces" });
    }
  });

  // Get space by QR code
  app.get("/api/spaces/qr/:qrCode", async (req, res) => {
    try {
      const { qrCode } = req.params;
      const space = await storage.getSpaceByQrCode(qrCode);
      if (!space) {
        return res.status(404).json({ message: "Space not found" });
      }
      res.json(space);
    } catch (error) {
      res.status(500).json({ message: "Failed to get space" });
    }
  });

  // Get all tools
  app.get("/api/tools", async (req, res) => {
    try {
      const tools = await storage.getTools();
      res.json(tools);
    } catch (error) {
      res.status(500).json({ message: "Failed to get tools" });
    }
  });

  // Get tools by space
  app.get("/api/tools/space/:spaceId", async (req, res) => {
    try {
      const { spaceId } = req.params;
      const tools = await storage.getToolsBySpace(spaceId);
      res.json(tools);
    } catch (error) {
      res.status(500).json({ message: "Failed to get tools" });
    }
  });

  // Get current check-in status
  app.get("/api/checkin/current", async (req, res) => {
    try {
      // Mock user ID - in real app get from session
      const user = await storage.getUserByUsername("john.doe");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const checkIn = await storage.getActiveCheckIn(user.id);
      res.json(checkIn || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to get check-in status" });
    }
  });

  // Check in to space
  app.post("/api/checkin", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("john.doe");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const validatedData = insertCheckInSchema.parse({
        ...req.body,
        userId: user.id,
      });

      const checkIn = await storage.createCheckIn(validatedData);
      const checkInWithSpace = await storage.getActiveCheckIn(user.id);
      res.json(checkInWithSpace);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to check in" });
    }
  });

  // Check out
  app.post("/api/checkout", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("john.doe");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await storage.checkOut(user.id);
      res.json({ message: "Checked out successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to check out" });
    }
  });

  // Get user reservations
  app.get("/api/reservations", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("john.doe");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const reservations = await storage.getUserReservations(user.id);
      res.json(reservations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get reservations" });
    }
  });

  // Create reservation
  app.post("/api/reservations", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("john.doe");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const validatedData = insertReservationSchema.parse({
        ...req.body,
        userId: user.id,
        startTime: new Date(req.body.startTime),
        endTime: new Date(req.body.endTime),
      });

      // Check for conflicts
      const conflicts = await storage.getToolReservations(
        validatedData.toolId,
        validatedData.startTime,
        validatedData.endTime
      );

      if (conflicts.length > 0) {
        return res.status(409).json({ message: "Time slot conflicts with existing reservation" });
      }

      const reservation = await storage.createReservation(validatedData);
      res.json(reservation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create reservation" });
    }
  });

  // Get user check-in history
  app.get("/api/checkin/history", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("john.doe");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const history = await storage.getUserCheckInHistory(user.id);
      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Failed to get check-in history" });
    }
  });

  // Update reservation status
  app.patch("/api/reservations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["active", "cancelled", "completed"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      await storage.updateReservationStatus(id, status);
      res.json({ message: "Reservation updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update reservation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
