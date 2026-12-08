import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, BatteryCharging, Bolt, Building2, CalendarDays, CircleDollarSign, Clock3, Gauge, Radio, Signal, Zap } from 'lucide-react';
import { Badge, MetricCard, PageHeading, Panel, TableView, TimeTabs } from '../../core/ui/controls';
import type { Row } from '../../data/types';
import NetworkMap from './NetworkMap';

const heat = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));

export default function AnalyticsPage({ partnerCount = 0, stations = [], chargers = [] }: { partnerCount?: number; stations?: Row[]; chargers?: Row[] }) {
  const navigate = useNavigate();
  const [range, setRange] = useState('6M');
  const [full, setFull] = useState(false);
  const [topTab, setTopTab] = useState('Revenue');
  const stationBars = useMemo(() => [], []);
  const clickTo = (path: string) => () => navigate(path);
  const rows: Row[] = [];

  return <div className="page-stack analytics-page">
    <PageHeading eyebrow="NETWORK OVERVIEW" title="Good Evening, Mahed Corporation Pvt Ltd" subtitle="Your new network starts here. Add records to see activity and performance." actions={<><TimeTabs values={['7D', '30D', '90D', '6M', '1Y', 'Custom']} selected={range} onChange={setRange} /><button className="button button-quiet"><CalendarDays size={15} /> {range === 'Custom' ? 'Select dates' : 'Nov 2026'}</button></>} />
    <div className="kpi-groups">
      <div className="kpi-row kpi-row-first">
        <div className="kpi-group"><div className="group-label"><span className="group-dot live-dot" />LIVE NOW</div><div className="kpi-grid two"><MetricCard label="LIVE CHARGING" value="0" meta="Active sessions" icon={<Zap size={16} />} onClick={clickTo('/upi/sessions')} /><MetricCard label="UPTIME" value="0%" meta="No charger data yet" icon={<Activity size={16} />} tone="blue" onClick={clickTo('/chargers')} /></div></div>
        <div className="kpi-group"><div className="group-label"><span className="group-dot violet" />PERFORMANCE</div><div className="kpi-grid three"><MetricCard label="UTILIZATION" value="0%" meta="Network average" icon={<Gauge size={16} />} tone="violet" /><MetricCard label="AVG DURATION" value="0 min" meta="Per session" icon={<Clock3 size={16} />} tone="amber" /><MetricCard label="ENERGY" value="0 kWh" meta="All time" icon={<Bolt size={16} />} tone="blue" /></div></div>
      </div>
      <div className="kpi-row kpi-row-second">
        <div className="kpi-group"><div className="group-label"><span className="group-dot amber" />BUSINESS</div><div className="kpi-grid two"><MetricCard label="REVENUE" value="₹0.00" meta="All time" icon={<CircleDollarSign size={16} />} tone="mint" onClick={clickTo('/upi/sessions')} /><MetricCard label="SESSIONS" value="0" meta="Across the network" icon={<Radio size={16} />} tone="amber" onClick={clickTo('/upi/sessions')} /></div></div>
        <div className="kpi-group"><div className="group-label"><span className="group-dot blue" />NETWORK</div><div className="kpi-grid three"><MetricCard label="STATIONS" value="0" meta="Sites active" icon={<Building2 size={16} />} tone="blue" onClick={clickTo('/stations')} /><MetricCard label="CHARGERS" value="0" meta="No chargers yet" icon={<BatteryCharging size={16} />} tone="mint" onClick={clickTo('/chargers')} /><MetricCard label="PARTNERS" value={String(partnerCount)} meta="Sharing network" icon={<Signal size={16} />} tone="violet" onClick={clickTo('/partners')} /></div></div>
      </div>
    </div>

    <div className="analytics-main-grid">
      <Panel title="Network map" subtitle="Explore the map and add stations or chargers to populate it." className={`map-panel ${full ? 'map-expanded' : ''}`}>
        <NetworkMap full={full} onToggleFull={() => setFull(value => !value)} stations={stations} chargers={chargers} />
      </Panel>
      <div className="analytics-right-stack">
        <Panel title="Revenue & Chargers" subtitle="No activity recorded yet" action={<span className="live-indicator"><i /> No data yet</span>}>
          <div className="chart-area chart-tall"><div className="muted-empty">Revenue, charger growth, and energy history will appear here after records are added.</div></div>
        </Panel>
        <Panel title="Charger status summary" subtitle="Current connector availability">
          <div className="donut-wrap"><div className="donut-center"><strong>0</strong><span>CONNECTORS</span></div><div className="donut-legend"><div><i className="legend-green" /><span>Available</span><b>0</b></div><div><i className="legend-red" /><span>Offline</span><b>0</b></div></div></div>
        </Panel>
      </div>
    </div>

    <div className="analytics-bottom-grid">
      <Panel title="Peak hours" subtitle="Session activity by day and hour"><div className="heatmap"><div className="heat-days"><span />{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <span key={day}>{day}</span>)}</div><div className="heat-body"><div className="heat-hours">{Array.from({ length: 24 }, (_, i) => <span key={i}>{i % 3 === 0 ? (i === 0 ? '12a' : i < 12 ? `${i}a` : `${i - 12 || 12}p`) : ''}</span>)}</div>{heat.map((row, day) => <div className="heat-row" key={day}>{row.map((value, hour) => <span key={hour} className="heat-cell heat-0" title={`${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]} · ${hour}:00 · ${value} sessions`} />)}</div>)}</div></div><div className="heat-scale"><span>No activity yet</span></div></Panel>
      <Panel title="Top stations" subtitle="Performance leaders"><div className="tab-strip">{['Revenue', 'Energy', 'Sessions'].map(tab => <button key={tab} className={topTab === tab ? 'active' : ''} onClick={() => setTopTab(tab)}>{tab}</button>)}</div>{stationBars.length === 0 ? <div className="muted-empty">No station performance data yet.</div> : null}</Panel>
      <Panel title="Maintenance tickets summary" subtitle="Current service workload" action={<button className="text-link" onClick={() => navigate('/tickets')}>View tickets →</button>}><div className="ticket-kpis"><div><b>0</b><span>Total</span></div><div><b>0</b><span>Open</span></div><div><b>0</b><span>Overdue</span></div><div><b>0</b><span>Days avg. resolution</span></div><div><b>0</b><span>Resolved / 30 d</span></div></div><div className="ticket-summary-foot"><div><span>Open by status</span><b className="success-note">No tickets yet</b></div><div><span>Top problem chargers</span><b>No charger-linked tickets yet.</b></div></div></Panel>
    </div>
    <Panel title="Recent transactions" subtitle="Latest activity across your network" action={<button className="text-link" onClick={() => navigate('/upi/sessions')}>View all →</button>}><TableView columns={[{ key: 'transactionId', label: 'TRANSACTION ID' }, { key: 'datetime', label: 'DATE & TIME' }, { key: 'charger', label: 'CHARGER' }, { key: 'energy', label: 'ENERGY' }, { key: 'amount', label: 'AMOUNT', align: 'right' }, { key: 'status', label: 'STATUS', render: value => <Badge tone="neutral">{String(value)}</Badge> }]} rows={rows} pageSize={3} empty="No transactions yet." /></Panel>
  </div>;
}
