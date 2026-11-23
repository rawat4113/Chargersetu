const RESET_KEY = 'csms.empty-network-reset';
const RESET_VERSION = '1';

/** Remove legacy network records from this browser once; leave preferences and account/access settings intact. */
export function resetLegacyNetworkRecords(): void {
  try {
    if (localStorage.getItem(RESET_KEY) === RESET_VERSION) return;

    localStorage.removeItem('csms.extras');
    const recordKeys: string[] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith('csms.station.') || key?.startsWith('csms.charger.')) recordKeys.push(key);
    }
    recordKeys.forEach(key => localStorage.removeItem(key));
    localStorage.setItem(RESET_KEY, RESET_VERSION);
  } catch {
    // Storage may be unavailable in private or restricted browser contexts; empty source defaults still apply.
  }
}
