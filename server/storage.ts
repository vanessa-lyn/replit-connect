import { 
  type User, 
  type InsertUser,
  type Space,
  type InsertSpace,
  type Tool,
  type InsertTool,
  type CheckIn,
  type InsertCheckIn,
  type Reservation,
  type InsertReservation,
  type ToolWithSpace,
  type ReservationWithTool,
  type CheckInWithSpace
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Spaces
  getSpaces(): Promise<Space[]>;
  getSpace(id: string): Promise<Space | undefined>;
  getSpaceByQrCode(qrCode: string): Promise<Space | undefined>;
  createSpace(space: InsertSpace): Promise<Space>;

  // Tools
  getTools(): Promise<ToolWithSpace[]>;
  getToolsBySpace(spaceId: string): Promise<ToolWithSpace[]>;
  getTool(id: string): Promise<ToolWithSpace | undefined>;
  createTool(tool: InsertTool): Promise<Tool>;

  // Check-ins
  getActiveCheckIn(userId: string): Promise<CheckInWithSpace | undefined>;
  createCheckIn(checkIn: InsertCheckIn): Promise<CheckIn>;
  checkOut(userId: string): Promise<void>;
  getUserCheckInHistory(userId: string): Promise<CheckInWithSpace[]>;

  // Reservations
  getUserReservations(userId: string): Promise<ReservationWithTool[]>;
  getToolReservations(toolId: string, startTime: Date, endTime: Date): Promise<Reservation[]>;
  createReservation(reservation: InsertReservation): Promise<Reservation>;
  updateReservationStatus(id: string, status: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private spaces: Map<string, Space> = new Map();
  private tools: Map<string, Tool> = new Map();
  private checkIns: Map<string, CheckIn> = new Map();
  private reservations: Map<string, Reservation> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create sample user
    const userId = randomUUID();
    const user: User = {
      id: userId,
      username: "john.doe",
      email: "john.doe@example.com",
      firstName: "John",
      lastName: "Doe",
      password: "hashedpassword",
      isActive: true,
      createdAt: new Date(),
    };
    this.users.set(userId, user);

    // Create spaces
    const spaces = [
      {
        id: randomUUID(),
        name: "Electronics Lab",
        description: "Electronic prototyping and testing",
        location: "Building A, Room 101",
        icon: "memory",
        qrCode: "ELEC_LAB_001",
        latitude: "35.642178", // MakeSantaFe - 2879 All Trades Rd, Santa Fe, NM 87507
        longitude: "-105.973147",
        geofenceRadius: 75,
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "Workshop",
        description: "General workshop with hand tools",
        location: "Building A, Room 102",
        icon: "handyman",
        qrCode: "WORKSHOP_001",
        latitude: "35.642200",
        longitude: "-105.973200",
        geofenceRadius: 75,
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "3D Printing Lab",
        description: "3D printers and related equipment",
        location: "Building B, Room 201",
        icon: "print",
        qrCode: "3D_LAB_001",
        latitude: "35.642250",
        longitude: "-105.973250",
        geofenceRadius: 75,
        isActive: true,
      },
      {
        id: randomUUID(),
        name: "Laser Lab",
        description: "Laser cutting and engraving",
        location: "Building B, Room 202",
        icon: "cut",
        qrCode: "LASER_LAB_001",
        latitude: "35.642300",
        longitude: "-105.973300",
        geofenceRadius: 75,
        isActive: true,
      },
    ];

    spaces.forEach(space => this.spaces.set(space.id, space));

    // Create tools
    const spaceIds = Array.from(this.spaces.keys());
    const tools = [
      {
        id: randomUUID(),
        name: "Prusa i3 MK3S+",
        description: "High-quality 3D printer",
        spaceId: spaceIds[2], // 3D Printing Lab
        category: "3D Printer",
        icon: "precision_manufacturing",
        isAvailable: true,
        requiresReservation: true,
      },
      {
        id: randomUUID(),
        name: "Glowforge Basic",
        description: "CO2 laser cutter",
        spaceId: spaceIds[3], // Laser Lab
        category: "Laser Cutter",
        icon: "cut",
        isAvailable: false,
        requiresReservation: true,
      },
      {
        id: randomUUID(),
        name: "Oscilloscope - Rigol DS1054Z",
        description: "Digital storage oscilloscope",
        spaceId: spaceIds[0], // Electronics Lab
        category: "Test Equipment",
        icon: "memory",
        isAvailable: true,
        requiresReservation: true,
      },
    ];

    tools.forEach(tool => this.tools.set(tool.id, tool));

    // Create sample reservations
    const toolIds = Array.from(this.tools.keys());
    const reservations = [
      {
        id: randomUUID(),
        userId,
        toolId: toolIds[0],
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        endTime: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
        status: "active",
        notes: "3D printing project",
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        userId,
        toolId: toolIds[1],
        startTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        endTime: new Date(Date.now() + 26 * 60 * 60 * 1000), // Tomorrow + 2 hours
        status: "active",
        notes: "Laser cutting acrylic",
        createdAt: new Date(),
      },
    ];

    reservations.forEach(reservation => this.reservations.set(reservation.id, reservation));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      isActive: insertUser.isActive ?? true,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getSpaces(): Promise<Space[]> {
    return Array.from(this.spaces.values()).filter(space => space.isActive);
  }

  async getSpace(id: string): Promise<Space | undefined> {
    return this.spaces.get(id);
  }

  async getSpaceByQrCode(qrCode: string): Promise<Space | undefined> {
    return Array.from(this.spaces.values()).find(space => space.qrCode === qrCode);
  }

  async createSpace(insertSpace: InsertSpace): Promise<Space> {
    const id = randomUUID();
    const space: Space = { 
      ...insertSpace, 
      id,
      description: insertSpace.description ?? null,
      qrCode: insertSpace.qrCode ?? null,
      latitude: insertSpace.latitude ?? null,
      longitude: insertSpace.longitude ?? null,
      geofenceRadius: insertSpace.geofenceRadius ?? 50,
      isActive: insertSpace.isActive ?? true,
    };
    this.spaces.set(id, space);
    return space;
  }

  async getTools(): Promise<ToolWithSpace[]> {
    return Array.from(this.tools.values()).map(tool => ({
      ...tool,
      space: this.spaces.get(tool.spaceId)!,
    }));
  }

  async getToolsBySpace(spaceId: string): Promise<ToolWithSpace[]> {
    return Array.from(this.tools.values())
      .filter(tool => tool.spaceId === spaceId)
      .map(tool => ({
        ...tool,
        space: this.spaces.get(tool.spaceId)!,
      }));
  }

  async getTool(id: string): Promise<ToolWithSpace | undefined> {
    const tool = this.tools.get(id);
    if (!tool) return undefined;
    return {
      ...tool,
      space: this.spaces.get(tool.spaceId)!,
    };
  }

  async createTool(insertTool: InsertTool): Promise<Tool> {
    const id = randomUUID();
    const tool: Tool = { 
      ...insertTool, 
      id,
      description: insertTool.description ?? null,
      isAvailable: insertTool.isAvailable ?? true,
      requiresReservation: insertTool.requiresReservation ?? true,
    };
    this.tools.set(id, tool);
    return tool;
  }

  async getActiveCheckIn(userId: string): Promise<CheckInWithSpace | undefined> {
    const activeCheckIn = Array.from(this.checkIns.values()).find(
      checkIn => checkIn.userId === userId && checkIn.isActive && !checkIn.checkOutTime
    );
    
    if (!activeCheckIn) return undefined;
    
    return {
      ...activeCheckIn,
      space: this.spaces.get(activeCheckIn.spaceId)!,
    };
  }

  async createCheckIn(insertCheckIn: InsertCheckIn): Promise<CheckIn> {
    // Check out any existing active check-in
    await this.checkOut(insertCheckIn.userId);
    
    const id = randomUUID();
    const checkIn: CheckIn = {
      ...insertCheckIn,
      id,
      checkInTime: new Date(),
      isActive: insertCheckIn.isActive ?? true,
      checkOutTime: insertCheckIn.checkOutTime ?? null,
    };
    this.checkIns.set(id, checkIn);
    return checkIn;
  }

  async checkOut(userId: string): Promise<void> {
    for (const [id, checkIn] of Array.from(this.checkIns.entries())) {
      if (checkIn.userId === userId && checkIn.isActive && !checkIn.checkOutTime) {
        this.checkIns.set(id, {
          ...checkIn,
          checkOutTime: new Date(),
          isActive: false,
        });
      }
    }
  }

  async getUserCheckInHistory(userId: string): Promise<CheckInWithSpace[]> {
    return Array.from(this.checkIns.values())
      .filter(checkIn => checkIn.userId === userId)
      .map(checkIn => ({
        ...checkIn,
        space: this.spaces.get(checkIn.spaceId)!,
      }))
      .sort((a, b) => (b.checkInTime?.getTime() ?? 0) - (a.checkInTime?.getTime() ?? 0));
  }

  async getUserReservations(userId: string): Promise<ReservationWithTool[]> {
    return Array.from(this.reservations.values())
      .filter(reservation => reservation.userId === userId && reservation.status === "active")
      .map(reservation => {
        const tool = this.tools.get(reservation.toolId)!;
        return {
          ...reservation,
          tool: {
            ...tool,
            space: this.spaces.get(tool.spaceId)!,
          },
        };
      })
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  async getToolReservations(toolId: string, startTime: Date, endTime: Date): Promise<Reservation[]> {
    return Array.from(this.reservations.values()).filter(
      reservation =>
        reservation.toolId === toolId &&
        reservation.status === "active" &&
        ((reservation.startTime >= startTime && reservation.startTime < endTime) ||
         (reservation.endTime > startTime && reservation.endTime <= endTime) ||
         (reservation.startTime <= startTime && reservation.endTime >= endTime))
    );
  }

  async createReservation(insertReservation: InsertReservation): Promise<Reservation> {
    const id = randomUUID();
    const reservation: Reservation = {
      ...insertReservation,
      id,
      status: insertReservation.status || "active",
      notes: insertReservation.notes ?? null,
      createdAt: new Date(),
    };
    this.reservations.set(id, reservation);
    return reservation;
  }

  async updateReservationStatus(id: string, status: string): Promise<void> {
    const reservation = this.reservations.get(id);
    if (reservation) {
      this.reservations.set(id, { ...reservation, status });
    }
  }
}

export const storage = new MemStorage();
