import { type Guest, type InsertGuest, type Rsvp, type InsertRsvp } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Guest management
  getGuests(): Promise<Guest[]>;
  createGuest(guest: InsertGuest): Promise<Guest>;
  createGuestsFromList(names: string[]): Promise<Guest[]>;
  clearAllData(): Promise<void>;
  
  // RSVP management
  getRsvps(): Promise<Rsvp[]>;
  createRsvp(rsvp: InsertRsvp): Promise<Rsvp>;
  getRsvpStats(): Promise<{
    total: number;
    accepted: number;
    declined: number;
    pending: number;
  }>;
}

export class MemStorage implements IStorage {
  private guests: Map<string, Guest>;
  private rsvps: Map<string, Rsvp>;

  constructor() {
    this.guests = new Map();
    this.rsvps = new Map();
    
    // Add some initial sample guests for demonstration
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    const sampleGuests = [
      "John & Jane Smith",
      "Michael Johnson", 
      "Sarah Williams",
      "Emily Davis",
      "Robert Chen",
      "Lisa Anderson",
      "David Brown",
      "Jennifer Wilson"
    ];

    for (const name of sampleGuests) {
      await this.createGuest({ name, isInvited: true });
    }
  }

  async getGuests(): Promise<Guest[]> {
    return Array.from(this.guests.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createGuest(insertGuest: InsertGuest): Promise<Guest> {
    const id = randomUUID();
    const guest: Guest = { 
      ...insertGuest, 
      id,
      email: insertGuest.email || null,
      isInvited: insertGuest.isInvited ?? true,
      createdAt: new Date()
    };
    this.guests.set(id, guest);
    return guest;
  }

  async createGuestsFromList(names: string[]): Promise<Guest[]> {
    const guests: Guest[] = [];
    for (const name of names) {
      if (name.trim()) {
        const guest = await this.createGuest({ 
          name: name.trim(), 
          isInvited: true 
        });
        guests.push(guest);
      }
    }
    return guests;
  }

  async getRsvps(): Promise<Rsvp[]> {
    return Array.from(this.rsvps.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }

  async createRsvp(insertRsvp: InsertRsvp): Promise<Rsvp> {
    const id = randomUUID();
    const rsvp: Rsvp = { 
      ...insertRsvp, 
      id,
      guestCount: insertRsvp.guestCount || null,
      guestNames: insertRsvp.guestNames || null,
      message: insertRsvp.message || null,
      createdAt: new Date()
    };
    this.rsvps.set(id, rsvp);
    return rsvp;
  }

  async clearAllData(): Promise<void> {
    this.guests.clear();
    this.rsvps.clear();
    // Reinitialize sample data
    this.initializeSampleData();
  }

  async getRsvpStats(): Promise<{
    total: number;
    accepted: number;
    declined: number;
    pending: number;
  }> {
    const rsvps = await this.getRsvps();
    const accepted = rsvps.filter(r => r.attendance === "yes").length;
    const declined = rsvps.filter(r => r.attendance === "no").length;
    const totalGuests = this.guests.size;
    const pending = totalGuests - rsvps.length;

    return {
      total: totalGuests,
      accepted,
      declined,
      pending: Math.max(0, pending)
    };
  }
}

export const storage = new MemStorage();
