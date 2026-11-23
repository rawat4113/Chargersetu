import { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useNavigate } from 'react-router-dom';
import { Download, Filter, Plus, Search, Send, Upload, Users } from 'lucide-react';
import { apiFetch, dataMode } from '../../core/api/client';
import { Badge, EmptyState, Field, Modal, PageHeading, Panel, TableView, downloadCsv } from '../../core/ui/controls';
import { seedChargers, seedSessions, seedStations, seedTemplates, seedWallets } from '../../data/fallbackSeed';
import type { Row } from '../../data/types';

const status = (value: unknown) => {
  const text=String(value??''); const low=text.toLowerCase();
  const tone=low.includes('online')||low==='active'||low==='completed'||low==='approved'||low==='resolved'?'green':low.includes('offline')||low.includes('failed')||low==='high'?'red':low.includes('pending')||low.includes('review')||low==='open'?'amber':low.includes('charging')||low.includes('wallet')?'blue':'neutral';
  return <Badge tone={tone}>{text}</Badge>;
};
const formatRupees=(n:number)=>`₹${n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const defaultTicket:Row[]=[];
const formFields: Record<string,{name:string;label:string;placeholder?:string;type?:string;hint?:string}[]>={
  '/partners':[
    {name:'organisation_name',label:'Organisation name',placeholder:'e.g. Green Volt Energy'}, {name:'email',label:'Email',placeholder:'partner@company.com',type:'email'}, {name:'mobile',label:'Mobile',placeholder:'Mobile number'}, {name:'whatsapp_numbers',label:'WhatsApp alert numbers (optional)',placeholder:'+91 98765 43210, +91 99049 40009',hint:'Fault alerts and session notifications will be sent to these numbers.'},
    {name:'partner_type',label:'Type',placeholder:'Company / Individual / Franchise'}, {name:'revenue_share',label:'Revenue Share %',placeholder:'30 (partner keeps this % of profit)',type:'number'}, {name:'beneficiary_name',label:'Beneficiary name'}, {name:'account_number',label:'Account number'}, {name:'ifsc',label:'IFSC',placeholder:'HDFC0001234'}, {name:'pan',label:'PAN',placeholder:'ABCDE1234F'}, {name:'gstin',label:'GSTIN',placeholder:'15-digit GSTIN'},
  ],
  '/stations':[{name:'name',label:'Station name'},{name:'address',label:'Address'},{name:'city',label:'City'},{name:'latitude',label:'Latitude',type:'number'},{name:'longitude',label:'Longitude',type:'number'},{name:'onsite_contact',label:'On-site contact'},{name:'emergency_contact',label:'Emergency contact'}],
  '/chargers':[{name:'charger_id',label:'Charger ID'},{name:'station_id',label:'Station ID',placeholder:'1'},{name:'power_kw',label:'Power (kW)',type:'number'},{name:'connector_count',label:'Connectors',type:'number'},{name:'model',label:'Model'}],
  '/upi/tariffs':[{name:'name',label:'Tariff name'},{name:'selling_price',label:'Selling price incl. GST (₹/kWh)',type:'number'},{name:'base_rate',label:'Base rate',type:'number'},{name:'electricity_rate',label:'Electricity rate',type:'number'},{name:'charger_count',label:'Chargers',type:'number'}],
  '/rfid':[{name:'name',label:'Name'},{name:'tag',label:'RFID tag'},{name:'type',label:'Type',placeholder:'Individual / Fleet'},{name:'phone',label:'Phone'},{name:'company',label:'Company'}],
  '/tickets':[{name:'title',label:'Ticket title'},{name:'charger',label:'Charger',placeholder:'Optional charger ID'},{name:'priority',label:'Priority',placeholder:'Low / Medium / High'},{name:'description',label:'Description'}],
  '/team':[{name:'name',label:'Full name'},{name:'email',label:'Email',type:'email'},{name:'mobile',label:'Mobile'}],
};
const titles:Record<string,{title:string;subtitle:string;add?:string}>={
  '/partners':{title:'Partners',subtitle:'Manage your revenue-sharing partners and access.',add:'Add Partner'},
  '/stations':{title:'Stations',subtitle:'Sites, charging locations, and operational status.',add:'Add New Station'},
  '/chargers':{title:'Chargers',subtitle:'Monitor hardware, health, and charger configuration.',add:'Add New Charger'},
  '/upi/sessions':{title:'Charging Sessions',subtitle:'Direct and OCPI roaming transactions across your network.'},
  '/upi/tariffs':{title:'Tariffs',subtitle:'Pricing plans applied to chargers.',add:'Add Tariff'},
  '/rfid':{title:'RFID Users',subtitle:'Manage network access cards and usage.',add:'Add RFID User'},
  '/tickets':{title:'Tickets',subtitle:'Maintenance work and charger faults.',add:'New ticket'},
  '/whatsapp/templates':{title:'WhatsApp Templates',subtitle:'Meta templates, approval status, and message previews.'},
  '/whatsapp/send':{title:'Send Message',subtitle:'Compose a message to one or more mobile numbers.'},
  '/wallets':{title:'Driver Wallets',subtitle:'Prepaid balances and driver ledger.'},
  '/team':{title:'Team & Roles',subtitle:'Manage team access and reusable permissions.'},
  '/upi/schedules':{title:'Tariff Schedules',subtitle:'Plan time-based charging prices.'},
};

export default function ResourcePage({ path, extras = [], onAdd, onToast }: { path:string; extras?:Row[]; onAdd:(path:string,values:Row)=>void; onToast:(msg:string)=>void }) {
  const navigate=useNavigate();const [query,setQuery]=useState('');const [filter,setFilter]=useState('All Status');const [modal,setModal]=useState(false);const [busy,setBusy]=useState(false);const [form,setForm]=useState<Record<string,string>>({});const [mode,setMode]=useState('Direct');const [teamTab,setTeamTab]=useState('Members');const [ticketTab,setTicketTab]=useState('Tickets');const [message,setMessage]=useState('');const [numbers,setNumbers]=useState('');const [stickerOpen,setStickerOpen]=useState(false);const [roles,setRoles]=useState<Row[]>(()=>readStore('csms.roles',[]));const [editingRole,setEditingRole]=useState<Row|null>(null);
  const info=titles[path]||{title:'Network records',subtitle:'Manage network data.'};
  const fields=path==='/team'&&teamTab==='Roles'?[{name:'name',label:'Role name',placeholder:'e.g. Operations Manager'},{name:'permissions',label:'Permission count',type:'number',placeholder:'3'}]:formFields[path]||[];
  const rows=useMemo(()=>path==='/team'&&teamTab==='Roles'?roles:makeRows(path,extras),[path,extras,teamTab,roles]);
  const filtered=useMemo(()=>rows.filter(row=>Object.values(row).some(v=>String(v??'').toLowerCase().includes(query.toLowerCase())) && (filter==='All Status'||String(row.status??'')===filter)),[rows,query,filter]);
  const columns=columnsFor(path);
  const create=async()=>{
    if(path==='/partners'&&(!form.organisation_name||!form.email)){onToast('Organisation name and email are required.');return;}
    if(path==='/whatsapp/send'){
      if(!numbers.trim()||!message.trim()){onToast('Enter at least one mobile number and a message.');return;}
      setBusy(true);try{if(dataMode!=='mock')await apiFetch<{status:string}>('/whatsapp/send',{method:'POST',body:JSON.stringify({mobile_numbers:numbers,message})});onToast(`Message queued for ${numbers.split(/[\n,]/).filter(Boolean).length} recipient(s) · demo mode`);setMessage('');setNumbers('');}catch{onToast('API unavailable · message saved as a local demo action.');}finally{setBusy(false);}return;
    }
    const values:Row={...form};
    if(path==='/team'&&teamTab==='Roles'){const role:Row={id:editingRole?.id??`role-${Date.now()}`,name:form.name||'New role',permissions:Number(form.permissions||3),members:editingRole?.members??0};const next=editingRole?roles.map(r=>r.id===editingRole.id?role:r):[...roles,role];setRoles(next);localStorage.setItem('csms.roles',JSON.stringify(next));setEditingRole(null);setModal(false);setForm({});onToast(editingRole?'Role updated.':'Role created.');return;}
    if(path==='/partners'){
      values.type=values.partner_type??'Company';values.whatsapp_numbers=String(values.whatsapp_numbers||'').split(',').map(x=>x.trim()).filter(Boolean) as unknown as string;values.revenue_share=Number(values.revenue_share||30);
    }
    if(path==='/stations'){
      values.id=`station-${Date.now()}`;values.chargers=0;values.energy=0;values.status='Pending setup';values.location=String(values.city||'—');values.revenue=0;values.lat=Number(values.latitude||0);values.lng=Number(values.longitude||0);
    }
    if(path==='/chargers'){
      values.id=String(values.charger_id||`chargerset-${Date.now()}`);values.station=String(values.station_id||'—');values.status='Offline';values.connectors=Number(values.connector_count||0);values.power=`${values.power_kw||0} kW`;values.lastSeen='—';values.energy=0;values.state='Not commissioned';
    }
    setBusy(true);
    try{
      const apiPath=path==='/upi/tariffs'?'/tariffs':path==='/team'?'/team/members':path;
      if(dataMode==='api'&&['/partners','/stations','/chargers','/rfid','/tickets','/upi/tariffs','/team'].includes(path)){const created=await apiFetch<Row>(apiPath,{method:'POST',body:JSON.stringify(values)});Object.assign(values,created);}
      onAdd(path,values);setModal(false);setForm({});onToast(`${info.title.replace(/s$/,'')} created successfully.`);
    }catch(error){onAdd(path,values);setModal(false);setForm({});onToast(`Saved in local demo mode · ${error instanceof Error?error.message:'API unavailable'}`);}
    finally{setBusy(false);}
  };
  if(path==='/upi/schedules')return <div className="page-stack"><PageHeading title="Tariff Schedules" subtitle="Time-based pricing is not enabled for this account."/><div className="locked-screen"><div className="lock-mark">⌑</div><Badge tone="amber">LOCKED MODULE</Badge><h2>Advanced tariff schedules</h2><p>Upgrade your account to create time-of-day, weekend, or demand-based schedules.</p><button className="button button-primary" onClick={()=>onToast('Tariff Schedules are locked for this partner account.')}>Learn about access</button></div></div>;
  if(path==='/whatsapp/send')return <div className="page-stack"><PageHeading title={info.title} subtitle={info.subtitle}/><div className="send-layout"><section className="panel send-composer"><div className="panel-head"><div><h3>Compose message</h3><p>Delivery is simulated unless a WhatsApp provider is configured.</p></div><Badge tone="blue">DEMO SAFE</Badge></div><label className="field"><span>Mobile Numbers</span><textarea rows={5} placeholder="+91 99049 40009, +91 90017 36823" value={numbers} onChange={e=>setNumbers(e.target.value)}/><small>Enter comma-separated or one number per line, including country code.</small></label><label className="field"><span>Message</span><textarea rows={8} placeholder="Write your message..." value={message} onChange={e=>setMessage(e.target.value)}/><small>{message.length} characters</small></label><div className="composer-actions"><button className="button button-quiet" onClick={()=>{setNumbers('');setMessage('');}}>Clear</button><button className="button button-primary" disabled={busy} onClick={create}><Send size={15}/>{busy?'Sending…':'Send Message'}</button></div></section><aside className="panel side-note"><span className="note-icon"><Upload size={18}/></span><h3>Message delivery</h3><p>This workspace is in demo mode. Messages are logged locally and no paid Meta WhatsApp request is sent.</p><div className="note-row"><span>Provider</span><b>Not configured</b></div><div className="note-row"><span>Recipients</span><b>{numbers.split(/[\n,]/).filter(Boolean).length}</b></div></aside></div></div>;
  const activeRows=path==='/tickets'?(ticketTab==='Tickets'?rows:rows.filter(r=>String(r.title).toLowerCase().includes('fault'))):rows;
  const displayed=filtered.filter(r=>activeRows.includes(r));
  return <div className="page-stack">
    <PageHeading title={info.title} subtitle={info.subtitle} actions={<>{info.add&&<button className="button button-primary" onClick={()=>setModal(true)}><Plus size={16}/>{info.add}</button>}{['/stations','/chargers','/tickets','/upi/tariffs'].includes(path)&&<button className="button button-quiet" onClick={()=>path==='/chargers'?setStickerOpen(true):onToast('Filter controls are active.')}><Filter size={15}/>{path==='/chargers'?'Download stickers':'Filters'}</button>}</>}/>
    {(path==='/team'||path==='/tickets')&&<div className="page-tabs">{(path==='/team'?['Members','Roles']:['Tickets','Faults']).map(t=><button key={t} className={(path==='/team'?teamTab:ticketTab)===t?'active':''} onClick={()=>path==='/team'?setTeamTab(t):setTicketTab(t)}>{t}</button>)}</div>}
    {path==='/upi/sessions'&&<div className="toggle-pills"><button className={mode==='Direct'?'active':''} onClick={()=>setMode('Direct')}>Direct</button><button className={mode==='OCPI Roaming'?'active':''} onClick={()=>setMode('OCPI Roaming')}>OCPI Roaming</button><span className="spacer"/><select className="control-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All Status</option><option>Completed</option><option>Remote Start Failed</option></select><select className="control-select"><option>All Types</option><option>UPI</option><option>Wallet</option></select></div>}
    {path!=='/upi/sessions'&&<div className="directory-toolbar"><label className="search-control"><Search size={16}/><input placeholder={`Filter ${info.title.toLowerCase()}...`} value={query} onChange={e=>setQuery(e.target.value)}/><kbd>/</kbd></label>{!['/partners','/rfid','/team','/whatsapp/templates'].includes(path)&&<select className="control-select" value={filter} onChange={e=>setFilter(e.target.value)}><option>All Status</option>{['Active','Online','Offline','Completed','Resolved','Open','Approved','Pending review','Failed'].map(x=><option key={x}>{x}</option>)}</select>}<span className="toolbar-spacer"/><span className="rows-select">20 rows <span>▾</span></span><button className="button button-quiet" onClick={()=>downloadCsv(displayed,`${info.title.toLowerCase().replaceAll(' ','-')}.csv`)}><Download size={15}/>Export CSV</button>{path==='/chargers'&&<button className="button button-quiet" onClick={()=>setStickerOpen(true)}>Print QR</button>}</div>}
    {path==='/partners'&&rows.length===0?<Panel><EmptyState icon={<Users size={22}/>} title="No partners yet" description="Onboard your first partner to start sharing revenue and delegating access." action={<button className="button button-primary" onClick={()=>setModal(true)}><Plus size={15}/>Add Partner</button>}/></Panel>:path==='/rfid'&&rows.length===0?<Panel><EmptyState title="No RFID users found. Try adjusting your filters or adding new items." action={<button className="button button-primary" onClick={()=>setModal(true)}><Plus size={15}/>Add RFID User</button>}/></Panel>:path==='/team'&&teamTab==='Members'&&displayed.length===0?<Panel><EmptyState icon={<Users size={22}/>} title="No team members yet" description="Invite colleagues and assign a role to delegate operations." action={<button className="button button-primary" onClick={()=>setModal(true)}><Plus size={15}/>Add member</button>}/></Panel>:path==='/team'&&teamTab==='Roles'?<div className="role-grid">{displayed.map(r=><div className="role-card" key={String(r.id)}><div className="role-card-top"><div className="role-icon"><Users size={16}/></div><button className="icon-button" onClick={()=>onToast('Role actions are ready in this demo.')}>•••</button></div><h3>{String(r.name)}</h3><p>{r.permissions} permissions · 0 members</p><div className="role-actions"><button className="button button-quiet" onClick={()=>{setEditingRole(r);setForm({name:String(r.name),permissions:String(r.permissions)});setModal(true);}}>Edit</button><button className="button button-danger-quiet" onClick={()=>{const next=roles.filter(x=>x.id!==r.id);setRoles(next);localStorage.setItem('csms.roles',JSON.stringify(next));onToast('Role deleted.');}}>Delete</button></div></div>)}<button className="role-card role-add" onClick={()=>{setEditingRole(null);setForm({});setModal(true);}}><Plus size={20}/><span>New role</span></button></div>:path==='/tickets'&&<div className="ticket-filter-pills">{['All 0','Open 0','Assigned 0','In progress 0','On hold 0','Waiting for parts 0','Resolved 0','Closed 0','Cancelled 0'].map((x,i)=><button key={x} className={i===0?'active':''} onClick={()=>setFilter(i===0?'All Status':x.split(' ')[0])}>{x}</button>)}</div>}
    {!((path==='/partners'&&rows.length===0)||(path==='/rfid'&&rows.length===0)||(path==='/team'&&teamTab==='Members'&&displayed.length===0)||(path==='/team'&&teamTab==='Roles'))&&<Panel className="data-panel">{path==='/tickets'&&<div className="ticket-filters"><select className="control-select"><option>Any priority</option><option>High</option></select><select className="control-select"><option>Anyone assigned</option></select><select className="control-select"><option>Any charger</option></select><select className="control-select"><option>Any site visit</option></select></div>}<TableView columns={columns} rows={displayed} empty="No records found. Try adjusting your filters or adding new items." pageSize={20} onRowClick={path==='/stations'?r=>navigate(`/stations/${r.id}`):path==='/chargers'?r=>navigate(`/chargers/${r.charger_id}`):undefined}/></Panel>}
    {modal&&<Modal title={path==='/partners'?'Add a partner':path==='/team'&&teamTab==='Roles'?(editingRole?'Edit role':'New role'):info.add||'Create'} subtitle={path==='/partners'?'Revenue-sharing sub-partner access':'Add a record to the network'} onClose={()=>setModal(false)} footer={<><span className="modal-foot-note">{path==='/partners'?'A password is generated automatically and emailed to the partner.':'Changes are saved to the active data mode.'}</span><button className="button button-quiet" onClick={()=>setModal(false)}>Cancel</button><button className="button button-primary" disabled={busy} onClick={create}>{busy?'Saving…':'Create'}</button></>}>{path==='/partners'&&<div className="form-note">Commercial model <b>Revenue sharing</b><small>Your account is restricted to Revenue sharing sub-partners.</small></div>}<div className="form-grid">{fields.map(field=><Field key={field.name} label={field.label} hint={field.hint}><input type={field.type||'text'} placeholder={field.placeholder} value={form[field.name]||''} onChange={e=>setForm({...form,[field.name]:e.target.value})}/></Field>)}</div></Modal>}
    {stickerOpen&&<Modal title="Printable charger stickers" subtitle="Scan to open the charger session page" onClose={()=>setStickerOpen(false)} footer={<><button className="button button-quiet" onClick={()=>setStickerOpen(false)}>Close</button><button className="button button-primary" onClick={()=>window.print()}>Print stickers</button></>}><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:16}}>{displayed.map((r,i)=>{const id=String(r.charger_id||r.id||`charger-${i+1}`);return <div key={id} className="qr-preview"><QRCodeSVG value={`https://csms.chargeresetu.com/qr/${id}`} size={132} bgColor="#ffffff" fgColor="#0b111a" level="H" includeMargin/><b>{id}</b><span>{String(r.station||'ChargerSetu network')}</span></div>;})}</div></Modal>}
  </div>;
}

function readStore<T>(key:string,fallback:T):T{try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw) as T:fallback;}catch{return fallback;}}
function makeRows(path:string,extras:Row[]):Row[]{
  if(path==='/partners')return extras;
  if(path==='/stations')return [...seedStations.map(s=>({id:s.id,name:s.name,chargers:s.chargers,energy:`${s.energy.toLocaleString('en-IN')} kWh`,status:s.status,location:s.location,revenue:formatRupees(s.revenue)})),...extras];
  if(path==='/chargers')return [...seedChargers.map(c=>({id:c.id,charger_id:c.id,status:c.status,station:c.station,power:c.power,connectors:c.connectors,last_seen:c.lastSeen,energy:`${c.energy.toLocaleString('en-IN',{maximumFractionDigits:1})} kWh`,state:c.state})),...extras];
  if(path==='/upi/sessions')return seedSessions.map(s=>({id:s.id,session_id:s.id,date_time:s.date,mobile:s.mobile,charger_id:s.charger,energy:`${s.energy.toFixed(1)} kWh`,type:s.type,amount:formatRupees(s.amount),end_reason:s.endReason,status:s.status}));
  if(path==='/upi/tariffs')return extras;
  if(path==='/rfid')return extras;
  if(path==='/tickets')return [...defaultTicket,...extras];
  if(path==='/whatsapp/templates')return seedTemplates.map(t=>({name:t.name,category:t.category,status:t.status,body_preview:t.body,note:t.note}));
  if(path==='/wallets')return seedWallets.map(w=>({name:w.name,company:w.company,added:formatRupees(w.added),spent:formatRupees(w.spent),balance:formatRupees(w.balance),sessions:w.sessions}));
  if(path==='/team/roles')return extras;
  if(path==='/team')return extras;
  return [];
}
function columnsFor(path:string){
  const badge=(key:string)=>({key,label:key.replaceAll('_',' ').toUpperCase(),render:(v:unknown)=>(key==='status'||key==='priority'?status(v):String(v??'—'))});
  if(path==='/partners')return [{key:'organisation_name',label:'ORGANISATION'}, {key:'email',label:'EMAIL'}, {key:'mobile',label:'MOBILE'}, {key:'type',label:'TYPE'}, {key:'revenue_share',label:'REVENUE SHARE',render:(v:unknown)=>`${v}%`},badge('status')];
  if(path==='/stations')return [{key:'name',label:'STATION'},badge('chargers'),{key:'energy',label:'ENERGY'},badge('status'),{key:'location',label:'LOCATION'},{key:'revenue',label:'REVENUE',align:'right' as const}];
  if(path==='/chargers')return [{key:'charger_id',label:'CHARGER'},badge('status'),{key:'station',label:'STATION'},{key:'power',label:'POWER'},{key:'connectors',label:'CONNECTORS'},{key:'last_seen',label:'LAST SEEN'},{key:'energy',label:'ENERGY'},badge('state')];
  if(path==='/upi/sessions')return [{key:'session_id',label:'SESSION ID'},{key:'date_time',label:'DATE & TIME'},{key:'mobile',label:'MOBILE'},{key:'charger_id',label:'CHARGER ID'},{key:'energy',label:'ENERGY'},{key:'type',label:'TYPE'}, {key:'amount',label:'AMOUNT',align:'right' as const},{key:'end_reason',label:'END REASON'},badge('status')];
  if(path==='/upi/tariffs')return [{key:'name',label:'TARIFF'},{key:'selling_price',label:'SELLING PRICE'},{key:'base_rate',label:'BASE RATE'},{key:'electricity_rate',label:'ELECTRICITY RATE'},badge('chargers'),{key:'schedules',label:'SCHEDULES'}];
  if(path==='/rfid')return [{key:'name',label:'NAME'},{key:'tag',label:'RFID TAG'},{key:'type',label:'TYPE'},{key:'phone',label:'PHONE'},{key:'company',label:'COMPANY'},badge('status'),{key:'outstanding',label:'OUTSTANDING'},{key:'sessions',label:'SESSIONS'}];
  if(path==='/tickets')return [{key:'id',label:'#'},{key:'title',label:'TICKET / FAULT'},{key:'charger',label:'CHARGER'},badge('priority'),badge('status'),{key:'assignee',label:'ASSIGNEE'},{key:'updated',label:'UPDATED'}];
  if(path==='/whatsapp/templates')return [{key:'name',label:'TEMPLATE'},badge('category'),badge('status'),{key:'body_preview',label:'BODY PREVIEW'},{key:'note',label:'META NOTE'}];
  if(path==='/wallets')return [{key:'name',label:'DRIVER'},{key:'company',label:'COMPANY'},{key:'added',label:'ADDED'},{key:'spent',label:'SPENT'},{key:'balance',label:'BALANCE'},{key:'sessions',label:'SESSIONS'}];
  if(path==='/team/roles')return [{key:'name',label:'ROLE'},{key:'permissions',label:'PERMISSIONS'},{key:'members',label:'MEMBERS'}];
  return [{key:'name',label:'NAME'},{key:'email',label:'EMAIL'},{key:'status',label:'STATUS'}];
}
