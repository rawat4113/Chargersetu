import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { Badge, PageHeading, Panel, TableView } from '../../core/ui/controls';
import OcppConsole from './OcppConsole';
import type { Row } from '../../data/types';

type LogRow = { id: number; time: string; level: string; action: string; direction: string; message: string };
type ChargerOption = { id: string; label: string };

export default function OcppPage({ onToast, chargers = [] }: { onToast: (msg: string) => void; chargers?: Row[] }) {
  const [charger, setCharger] = useState('');
  const [tab, setTab] = useState('Charger Logs');
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [uploaded, setUploaded] = useState<string[]>([]);
  const options: ChargerOption[] = chargers.map(row => ({ id: String(row.charger_id || row.id || ''), label: String(row.charger_id || row.id || '') })).filter(option => option.id.length > 0);
  const firstChargerId = options[0]?.id || '';

  useEffect(() => {
    if (!charger && firstChargerId) setCharger(firstChargerId);
  }, [charger, firstChargerId]);

  const logs: LogRow[] = [];
  const transactions: Row[] = [];

  return <div className="page-stack">
    <PageHeading title="OCPP 1.6 Ops" subtitle="Protocol operations and charger event history." actions={<label className="inline-label"><span>Select Charger</span><select value={charger} onChange={event => setCharger(event.target.value)}><option value="">{options.length ? 'Select a charger' : 'No chargers yet'}</option>{options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select></label>} />
    <div className="page-tabs">{['Charger Logs', 'OCPP Operations', 'Transaction Logs', 'Firmware & Diagnostics'].map(value => <button key={value} className={tab === value ? 'active' : ''} onClick={() => setTab(value)}>{value}</button>)}</div>
    {tab === 'Charger Logs' && <Panel title="Charger logs" subtitle={`${charger || 'No charger selected'} · Event history`}>
      <div className="log-stream-state">No charger events recorded yet.</div>
      <TableView columns={[{ key: 'time', label: 'TIME' }, { key: 'level', label: 'LEVEL', render: value => <Badge tone="blue">{String(value)}</Badge> }, { key: 'action', label: 'ACTION' }, { key: 'direction', label: 'DIRECTION' }, { key: 'message', label: 'MESSAGE', render: value => <code className="json-inline">{String(value)}</code> }]} rows={logs as unknown as Row[]} pageSize={10} empty="No charger events recorded yet." />
    </Panel>}
    {tab === 'OCPP Operations' && <Panel title="OCPP operations" subtitle={charger ? 'Commands require a connected charger.' : 'Add a charger before sending OCPP commands.'}><OcppConsole chargerId={charger} onChargerChange={setCharger} showSelector={false} /></Panel>}
    {tab === 'Transaction Logs' && <Panel title="Transaction logs" subtitle={`${charger || 'No charger selected'} · Charging transactions`} action={<button className="button button-quiet" onClick={() => onToast('There are no transactions to export yet.')}>Export CSV</button>}>
      <TableView columns={[{ key: 'transaction_id', label: 'TRANSACTION ID' }, { key: 'date_time', label: 'DATE & TIME' }, { key: 'charger_id', label: 'CHARGER' }, { key: 'energy', label: 'ENERGY' }, { key: 'amount', label: 'AMOUNT' }, { key: 'status', label: 'STATUS', render: value => <Badge tone="neutral">{String(value)}</Badge> }]} rows={transactions} empty="No transactions yet." />
    </Panel>}
    {tab === 'Firmware & Diagnostics' && <div className="firmware-grid">
      <Panel title="Upload firmware" subtitle="Add a firmware package when a charger is available.">
        <label className="field"><span>Choose File</span><input type="file" onChange={event => setFile(event.target.files?.[0] || null)} /></label>
        <label className="field"><span>Notes (optional)</span><textarea rows={3} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Release notes or deployment instructions" /></label>
        <button className="button button-primary" disabled={!file} onClick={() => { if (file) { setUploaded([file.name, ...uploaded]); setFile(null); setNotes(''); onToast('Firmware file added to the local queue.'); } }}><Upload size={15} />Upload</button>
      </Panel>
      <Panel title="Firmware files" subtitle="Charger firmware library">{uploaded.length === 0 ? <div className="muted-empty">No firmware files have been uploaded.</div> : uploaded.map((name, index) => <div key={`${name}-${index}`} className="firmware-row"><div><b>{name}</b><small>{notes || 'Uploaded'} · just now</small></div><Badge tone="blue">Uploaded</Badge></div>)}</Panel>
      <Panel title="Firmware update progress" subtitle="Deployment status"><div className="progress-empty"><div className="progress-ring">—</div><div><b>No update in progress</b><small>Add a charger and firmware package to begin.</small></div></div></Panel>
    </div>}
  </div>;
}
