import type { Charger, Session, Station } from './types';

// Start with no fabricated business records; metrics should be derived from data added by the user.
export const seedStations: Station[] = [];
export const seedChargers: Charger[] = [];
export const seedSessions: Session[] = [];
export const seedTransactions: { transactionId: string; datetime: string; charger: string; energy: string; amount: string; status: string }[] = [];
export const templateNames: string[] = [];
export const seedTemplates: { name: string; category: string; status: string; body: string; note: string }[] = [];
export const seedWallets: { name: string; company: string; added: number; spent: number; balance: number; sessions: number }[] = [];
export const seedAnalytics = { liveCharging: 0, uptime: 0, utilization: 0, duration: 0, energy: 0, revenue: 0, sessions: 0, stations: 0, chargers: 0 };
