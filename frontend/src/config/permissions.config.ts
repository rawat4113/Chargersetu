export const permissionKeys = {
  analyticsRead: 'analytics.read', partnersManage: 'partners.manage', stationsManage: 'stations.manage',
  chargersManage: 'chargers.manage', ocppOperate: 'ocpp.operate', sessionsRead: 'sessions.read',
  tariffsManage: 'tariffs.manage', ticketsManage: 'tickets.manage', whatsappSend: 'whatsapp.send',
  walletsRead: 'wallets.read', teamManage: 'team.manage', settingsManage: 'settings.manage',
} as const;

export type PermissionKey = typeof permissionKeys[keyof typeof permissionKeys];

export const accessOptions: { key: PermissionKey; label: string; description: string }[] = [
  { key: 'analytics.read', label: 'Analytics', description: 'View network metrics and performance.' },
  { key: 'partners.manage', label: 'Partners', description: 'Manage partner accounts and access.' },
  { key: 'stations.manage', label: 'Stations', description: 'Manage charging locations.' },
  { key: 'chargers.manage', label: 'Chargers', description: 'Manage charger hardware and details.' },
  { key: 'sessions.read', label: 'UPI sessions', description: 'View charging sessions and transactions.' },
  { key: 'tariffs.manage', label: 'Tariffs', description: 'Manage charging prices.' },
  { key: 'ocpp.operate', label: 'OCPP operations', description: 'Monitor chargers and send device commands.' },
  { key: 'tickets.manage', label: 'Tickets', description: 'Manage maintenance tickets and faults.' },
  { key: 'whatsapp.send', label: 'WhatsApp', description: 'View templates and send messages.' },
  { key: 'wallets.read', label: 'Wallets', description: 'View driver wallet records.' },
  { key: 'settings.manage', label: 'Settings', description: 'Manage workspace settings.' },
  { key: 'team.manage', label: 'Team & Roles', description: 'Create and manage workspace accounts.' },
];

export const defaultRolePermissions: Record<string, PermissionKey[]> = {
  Admin: Object.values(permissionKeys),
  'Service Engg': ['chargers.manage', 'ocpp.operate', 'tickets.manage'],
};

export function hasPermission(role: string, permissions: string[] | undefined, permission: PermissionKey): boolean {
  return role === 'admin' || Boolean(permissions?.includes(permission));
}

export const routePermissions: Record<string, PermissionKey> = {
  '/analytics': 'analytics.read', '/partners': 'partners.manage', '/stations': 'stations.manage',
  '/chargers': 'chargers.manage', '/upi/sessions': 'sessions.read', '/upi/tariffs': 'tariffs.manage',
  '/rfid': 'sessions.read', '/ocpp': 'ocpp.operate', '/tickets': 'tickets.manage',
  '/whatsapp/templates': 'whatsapp.send', '/whatsapp/send': 'whatsapp.send', '/wallets': 'wallets.read',
  '/team': 'team.manage', '/settings': 'settings.manage',
};
