export type Row = Record<string, string | number | boolean | null>;
export type Charger = { id: string; station: string; status: 'Online' | 'Offline' | 'Active'; power: string; connectors: number; lastSeen: string; energy: number; state: string };
export type Station = { id: string; name: string; chargers: number; energy: number; status: string; location: string; revenue: number; lat: number; lng: number };
export type Session = { id: string; date: string; mobile: string; charger: string; energy: number; type: string; amount: number; endReason: string; status: string };
