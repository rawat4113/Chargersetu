import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiFetch,dataMode } from '../../core/api/client';
import { appConfig } from '../../config/app.config';
import { Badge,Field,PageHeading,Panel } from '../../core/ui/controls';

const initialRecipients=['9904940009','9001736823','9898151677'];
const initialAlerts={'Charger offline':true,'Charger back online':true,'Charger fault detected':true,'Charger fault resolved':true,'Charging session started':false,'Charging session ended':true};
type AlertMap=Record<string,boolean>;
type SettingsResponse={recipients?:string[];alerts?:AlertMap;receipt?:{support_email?:string;show_address?:boolean;show_phone?:boolean;terms_url?:string;privacy_url?:string;refund_url?:string}};
export default function SettingsPage({onToast}:{onToast:(text:string)=>void}){
  const [tab,setTab]=useState('Notifications');
  const [recipients,setRecipients]=useState<string[]>(()=>read('csms.recipients',initialRecipients));
  const [newNumber,setNewNumber]=useState('');
  const [alerts,setAlerts]=useState<AlertMap>(()=>read('csms.alerts',initialAlerts));
  const [email,setEmail]=useState(()=>read('csms.receipt.email','info@chargersetu.com'));
  const [showAddress,setShowAddress]=useState(()=>read('csms.receipt.address',true));
  const [showPhone,setShowPhone]=useState(()=>read('csms.receipt.phone',true));
  const [links,setLinks]=useState(()=>read('csms.receipt.links',{terms:'',privacy:'',refund:''}));
  useEffect(()=>{if(dataMode!=='api')return;void apiFetch<SettingsResponse>('/settings').then(value=>{if(value.recipients){setRecipients(value.recipients);localStorage.setItem('csms.recipients',JSON.stringify(value.recipients));}if(value.alerts){setAlerts(value.alerts);localStorage.setItem('csms.alerts',JSON.stringify(value.alerts));}if(value.receipt){const r=value.receipt;if(r.support_email!==undefined){setEmail(r.support_email);localStorage.setItem('csms.receipt.email',JSON.stringify(r.support_email));}if(r.show_address!==undefined){setShowAddress(r.show_address);localStorage.setItem('csms.receipt.address',JSON.stringify(r.show_address));}if(r.show_phone!==undefined){setShowPhone(r.show_phone);localStorage.setItem('csms.receipt.phone',JSON.stringify(r.show_phone));}const next={terms:r.terms_url||'',privacy:r.privacy_url||'',refund:r.refund_url||''};setLinks(next);localStorage.setItem('csms.receipt.links',JSON.stringify(next));}}).catch(()=>{});},[]);
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const previewAddress=showAddress?'-, -, Gandhinagar, Gujarat - -':'Address hidden on receipt';
  const previewPhone=showPhone?appConfig.partner.phone:'Phone hidden on receipt';
  const save=async()=>{
    if(tab==='Receipts'&&!validEmail){onToast('Enter a valid support email before saving receipts.');return;}
    try{
      if(tab==='Notifications'){
        localStorage.setItem('csms.recipients',JSON.stringify(recipients));localStorage.setItem('csms.alerts',JSON.stringify(alerts));
        if(dataMode==='api')await apiFetch('/settings',{method:'PUT',body:JSON.stringify({recipients,alerts})});
      }else{
        localStorage.setItem('csms.receipt.email',JSON.stringify(email));localStorage.setItem('csms.receipt.address',JSON.stringify(showAddress));localStorage.setItem('csms.receipt.phone',JSON.stringify(showPhone));localStorage.setItem('csms.receipt.links',JSON.stringify(links));
        if(dataMode==='api')await apiFetch('/settings',{method:'PUT',body:JSON.stringify({receipt:{support_email:email,show_address:showAddress,show_phone:showPhone,terms_url:links.terms,privacy_url:links.privacy,refund_url:links.refund}})});
      }
      onToast(`${tab} settings saved.`);
    }catch{onToast('Saved locally. Backend is currently unavailable.');}
  };
  const addNumber=()=>{const clean=newNumber.replace(/\D/g,'');if(clean.length<8){onToast('Enter a valid mobile number.');return;}setRecipients([...recipients,clean]);setNewNumber('');};
  return <div className="page-stack"><PageHeading title="Settings" subtitle="Manage network notifications and customer receipts." actions={<button className="button button-primary" onClick={save}><Save size={15}/>Save</button>}/><div className="page-tabs settings-tabs">{['Notifications','Receipts'].map(t=><button className={tab===t?'active':''} key={t} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {tab==='Notifications'?<div className="settings-grid"><Panel title="Alert recipient numbers" subtitle="Numbers that receive operational alerts"><div className="recipient-list">{recipients.map((number,i)=><div className="recipient-row" key={`${number}-${i}`}><span className="country-code">IN <b>+91</b></span><input value={number} onChange={e=>setRecipients(recipients.map((n,j)=>j===i?e.target.value:n))}/><button className="icon-button remove-number" aria-label="Remove number" onClick={()=>setRecipients(recipients.filter((_,j)=>j!==i))}><Trash2 size={15}/></button></div>)}</div><div className="add-recipient"><span className="country-code">IN <b>+91</b></span><input placeholder="Mobile number" value={newNumber} onChange={e=>setNewNumber(e.target.value)} onKeyDown={e=>e.key==='Enter'&&(e.preventDefault(),addNumber())}/><button className="button button-quiet" onClick={addNumber}><Plus size={14}/>Add number</button></div><button className="button button-primary save-number" onClick={save}><Save size={14}/>Save numbers</button></Panel><Panel title="WhatsApp alerts" subtitle="Choose which events trigger a message"><div className="alert-switches">{Object.entries(alerts).map(([name,enabled])=><div className="switch-row" key={name}><div><b>{name}</b>{name==='Charging session started'&&<small className="warning-copy">Fires on every charging session — billed per WhatsApp message.</small>}</div><button role="switch" aria-checked={enabled} className={`switch ${enabled?'on':''}`} onClick={()=>setAlerts({...alerts,[name]:!enabled})}><i/></button></div>)}</div></Panel></div>:<div className="settings-grid receipts-grid"><div className="receipt-fields"><Panel title="Receipt details" subtitle="Information shown to drivers on payment receipts"><Field label="Support email"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="support@company.com" className={email&&!validEmail?'invalid':''}/>{email&&!validEmail&&<small className="field-error">Enter a valid email address.</small>}</Field><div className="switch-row"><b>Show address on receipts</b><button role="switch" aria-checked={showAddress} className={`switch ${showAddress?'on':''}`} onClick={()=>setShowAddress(!showAddress)}><i/></button></div><div className="switch-row"><b>Show phone number on receipts</b><button role="switch" aria-checked={showPhone} className={`switch ${showPhone?'on':''}`} onClick={()=>setShowPhone(!showPhone)}><i/></button></div><div className="pay-links"><h4>Pay page links</h4>{(['terms','privacy','refund'] as const).map((key,i)=><Field key={key} label={['Terms & conditions link','Privacy policy link','Refund policy link'][i]}><input type="url" value={links[key]} onChange={e=>setLinks({...links,[key]:e.target.value})} placeholder="https://example.com/policy"/></Field>)}</div></Panel></div><Panel title="Receipt preview" subtitle="Live preview · FROM block"><div className="receipt-paper"><div className="receipt-logo"><span className="plug-mark small"><i/></span><b>CHARGERSETU</b></div><div className="receipt-divider"/><div className="receipt-label">FROM</div><h3>{appConfig.partner.name}</h3><p>{previewAddress}</p><p>{email||'support@company.com'}</p><p>{previewPhone}</p><p>GSTIN: {appConfig.partner.gstin}</p><div className="receipt-divider"/><div className="receipt-pay-links"><span>Terms</span><span>Privacy</span><span>Refunds</span></div></div><div className="receipt-footnote"><Badge tone={validEmail?'green':'red'}>{validEmail?'READY TO SAVE':'EMAIL REQUIRED'}</Badge><span>Changes update this preview instantly.</span></div></Panel></div>}
  </div>;
}
function read<T>(key:string,fallback:T):T{try{const raw=localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw) as T;}catch{return fallback;}}
