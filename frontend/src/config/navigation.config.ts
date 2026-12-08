import type { LucideIcon } from 'lucide-react';
import { Activity, BadgeIndianRupee, BatteryCharging, Bot, BriefcaseBusiness, ContactRound, Gauge, Radio, Settings, Shield, Users, Wallet, Wrench, MessageCircle } from 'lucide-react';

export type NavLink = { label: string; path: string; icon?: LucideIcon; locked?: boolean; children?: NavLink[] };
export const navigation: NavLink[] = [
  { label: 'Analytics', path: '/analytics', icon: Gauge },
  { label: 'Partners', path: '/partners', icon: BriefcaseBusiness },
  { label: 'Stations', path: '/stations', icon: Activity },
  { label: 'Chargers', path: '/chargers', icon: BatteryCharging },
  { label: 'UPI', path: '/upi/sessions', icon: BadgeIndianRupee, children: [
    { label: 'Charging Sessions', path: '/upi/sessions' },
    { label: 'Tariffs', path: '/upi/tariffs' },
    { label: 'Tariff Schedules', path: '/upi/schedules', locked: true },
  ] },
  { label: 'RFID Users', path: '/rfid', icon: ContactRound },
  { label: 'OCPP 1.6 Ops', path: '/ocpp', icon: Radio },
  { label: 'Tickets', path: '/tickets', icon: Wrench },
  { label: 'WhatsApp', path: '/whatsapp/templates', icon: MessageCircle, children: [
    { label: 'Templates', path: '/whatsapp/templates' },
    { label: 'Send Message', path: '/whatsapp/send' },
  ] },
  { label: 'Wallets', path: '/wallets', icon: Wallet },
  { label: 'Customers', path: '/customers', icon: Users, locked: true },
  { label: 'Team & Roles', path: '/team', icon: Shield },
  { label: 'Settings', path: '/settings', icon: Settings },
  { label: 'AI Assistant', path: '/assistant', icon: Bot },
];
