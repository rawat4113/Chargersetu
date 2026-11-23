import { useState } from 'react';
import { Play, Search, Terminal } from 'lucide-react';
import { apiFetch, dataMode } from '../../core/api/client';
import { ocppCommands } from '../../config/ocpp.config';
import { Badge, Field } from '../../core/ui/controls';

const initialCharger='';
type Result={status:string;response?:unknown;detail?:string;live?:boolean;simulated?:boolean};
export default function OcppConsole({chargerId=initialCharger, onChargerChange, showSelector=true}:{chargerId?:string;onChargerChange?:(id:string)=>void;showSelector?:boolean}){
  const [selected,setSelected]=useState(chargerId);const [command,setCommand]=useState<string>(ocppCommands[0].action);const [payload,setPayload]=useState<Record<string,string>>({});const [result,setResult]=useState<Result|null>(null);const [busy,setBusy]=useState(false);const [search,setSearch]=useState('');
  const current=ocppCommands.find(c=>c.action===command)||ocppCommands[0];
  const execute=async()=>{
    if(!selected){setResult({status:'NoChargerSelected',detail:'Add a charger before sending OCPP commands.'});return;}
    setBusy(true);setResult(null);
    const body:Record<string,unknown>={};
    for(const field of current.fields){const v=payload[field];if(v!==undefined&&v!=='')body[field]=field.toLowerCase().includes('id')||field.toLowerCase().includes('connector')?Number.isNaN(Number(v))?v:Number(v):v;}
    try{
      if(dataMode==='mock')setResult({status:'NotConnected',simulated:true,detail:'Mock mode: no physical charger command was sent.'});
      else setResult(await apiFetch<Result>('/ocpp/execute',{method:'POST',body:JSON.stringify({charger_id:selected,action:current.action,payload:body})}));
    }catch(e){setResult({status:'NotConnected',simulated:true,detail:e instanceof Error?e.message:'API unavailable; no physical command was sent.'});}
    finally{setBusy(false);}
  };
  const commands=ocppCommands.filter(c=>c.label.toLowerCase().includes(search.toLowerCase())||c.action.toLowerCase().includes(search.toLowerCase()));
  return <div className="ocpp-console">
    <div className="ocpp-left"><div className="console-section-title"><span>CORE OPERATIONS</span><Badge tone="blue">OCPP 1.6J</Badge></div><label className="search-control"><Search size={14}/><input placeholder="Search operations..." value={search} onChange={e=>setSearch(e.target.value)}/></label><div className="command-list">{commands.map(c=><button key={c.action} className={command===c.action?'active':''} onClick={()=>{setCommand(c.action);setResult(null);}}><Terminal size={14}/><span>{c.label}</span><small>{c.action}</small></button>)}</div></div>
    <div className="ocpp-right"><div className="ocpp-toolbar">{showSelector?<label className="inline-label"><span>Select Charger</span><select value={selected} onChange={e=>{setSelected(e.target.value);onChargerChange?.(e.target.value);}}><option value="">No chargers yet</option></select></label>:<div><small>SELECTED CHARGER</small><strong>{selected}</strong></div>}<Badge tone={result?.status==='Accepted'?'green':result?'amber':'neutral'}>{result?.status||'READY'}</Badge></div>
      <div className="request-grid"><div className="request-panel"><div className="console-panel-head"><span>REQUEST · {current.action}</span><span className="mono-sub">CALL</span></div><div className="request-form">{current.fields.length?current.fields.map(f=><Field key={f} label={f.replaceAll(/([A-Z])/g,' $1').replace(/^./,x=>x.toUpperCase())}><input value={payload[f]||''} onChange={e=>setPayload({...payload,[f]:e.target.value})} placeholder={f}/></Field>):<div className="no-fields">This command has no payload parameters.</div>}</div><pre className="json-code">{JSON.stringify([2,'demo-call-id',current.action,Object.fromEntries(current.fields.filter(f=>payload[f]).map(f=>[f,payload[f]]))],null,2)}</pre></div><div className="response-panel"><div className="console-panel-head"><span>RESPONSE</span><span className="mono-sub">CALLRESULT</span></div>{result?<><pre className="json-code response-json">{JSON.stringify(result,null,2)}</pre><div className="response-explain"><i className={result.status==='Accepted'?'good':'warn'}/>{result.detail|| (result.status==='Accepted'?'Charger returned Accepted.':`Charger status: ${result.status}.`)}</div></>:<div className="response-placeholder"><Terminal size={22}/><span>Execute a command to inspect the OCPP response.</span></div>}</div></div>
      <div className="execute-row"><span>Commands are dispatched only to a connected charger.</span><button className="button button-primary" disabled={busy||!selected} onClick={execute}><Play size={14}/>{busy?'Executing…':'Execute command'}</button></div>
    </div>
  </div>;
}
