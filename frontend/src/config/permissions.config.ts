export const permissionKeys = {
  analyticsRead: 'analytics.read', partnersManage: 'partners.manage', stationsManage: 'stations.manage',
  chargersManage: 'chargers.manage', ocppOperate: 'ocpp.operate', sessionsRead: 'sessions.read',
  tariffsManage: 'tariffs.manage', ticketsManage: 'tickets.manage', whatsappSend: 'whatsapp.send',
  walletsRead: 'wallets.read', teamManage: 'team.manage', settingsManage: 'settings.manage',
} as const;
export type PermissionKey = typeof permissionKeys[keyof typeof permissionKeys];
export const defaultRolePermissions: Record<string, PermissionKey[]> = {
  Admin: Object.values(permissionKeys),
  'Service Engg': ['chargers.manage', 'ocpp.operate', 'tickets.manage'],
};
