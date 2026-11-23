export const ocppCommands = [
  { action: 'RemoteStartTransaction', label: 'Remote Start', fields: ['idTag', 'connectorId'] },
  { action: 'RemoteStopTransaction', label: 'Remote Stop', fields: ['transactionId'] },
  { action: 'Reset', label: 'Reset', fields: ['type'] },
  { action: 'UnlockConnector', label: 'Unlock Connector', fields: ['connectorId'] },
  { action: 'ClearCache', label: 'Clear Cache', fields: [] },
  { action: 'ChangeAvailability', label: 'Change Availability', fields: ['connectorId', 'type'] },
  { action: 'GetConfiguration', label: 'Get Configuration', fields: ['key'] },
  { action: 'ChangeConfiguration', label: 'Set Configuration', fields: ['key', 'value'] },
  { action: 'UpdateFirmware', label: 'Update Firmware', fields: ['location', 'retrieveDate'] },
] as const;
