import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, X } from 'lucide-react';
import jsPDF from 'jspdf';
import type { Row } from '../../data/types';

export function PageHeading({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{actions && <div className="heading-actions">{actions}</div>}</div>;
}
export function Panel({ title, subtitle, action, children, className = '' }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{(title || action) && <header className="panel-head"><div>{title && <h3>{title}</h3>}{subtitle && <p>{subtitle}</p>}</div>{action}</header>}{children}</section>;
}
export function MetricCard({ label, value, meta, icon, tone = 'mint', onClick }: { label: string; value: string; meta?: string; icon?: ReactNode; tone?: string; onClick?: () => void }) {
  return <button className={`metric-card metric-${tone}`} onClick={onClick} type="button"><div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div><strong>{value}</strong>{meta && <small>{meta}</small>}</button>;
}
export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: string }) { return <span className={`badge badge-${tone}`}>{children}</span>; }
export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3>{title}</h3>{description && <p>{description}</p>}{action}</div>;
}
export function Modal({ title, subtitle, onClose, children, footer, className = '' }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode; footer?: ReactNode; className?: string }) {
  return <div className="modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section className={`modal-card ${className}`.trim()} role="dialog" aria-modal="true"><header className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></header><div className="modal-body">{children}</div>{footer && <footer className="modal-foot">{footer}</footer>}</section></div>;
}
export function TableView({ columns, rows, empty = 'No records found.', onRowClick, pageSize = 10, rowKey }: { columns: { key: string; label: string; render?: (value: Row[string], row: Row) => ReactNode; align?: 'left' | 'right' }[]; rows: Row[]; empty?: string; onRowClick?: (row: Row) => void; pageSize?: number; rowKey?: string }) {
  const [sort, setSort] = useState<{ key: string; asc: boolean } | null>(null);
  const [page, setPage] = useState(1);
  const ordered = useMemo(() => {
    if (!sort) return rows;
    return [...rows].sort((a,b) => String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, { numeric:true }) * (sort.asc ? 1 : -1));
  }, [rows, sort]);
  const maxPage = Math.max(1, Math.ceil(ordered.length / pageSize));
  const visible = ordered.slice((page - 1) * pageSize, page * pageSize);
  return <><div className="table-wrap"><table><thead><tr>{columns.map(col => <th key={col.key} className={col.align === 'right' ? 'align-right' : ''}><button className="sort-head" onClick={() => { setSort(s => ({ key:col.key, asc:s?.key === col.key ? !s.asc : true })); setPage(1); }}>{col.label}{sort?.key === col.key && (sort.asc ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</button></th>)}</tr></thead><tbody>{visible.map((row,i) => <tr key={String(row[rowKey || 'id'] ?? i)} onClick={() => onRowClick?.(row)} className={onRowClick ? 'clickable-row' : ''}>{columns.map(col => <td key={col.key} className={col.align === 'right' ? 'align-right' : ''}>{col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '—')}</td>)}</tr>)}</tbody></table>{rows.length === 0 && <div className="table-empty">{empty}</div>}</div>{rows.length > 0 && <div className="table-footer"><span>Showing {Math.min((page-1)*pageSize+1, rows.length)}–{Math.min(page*pageSize, rows.length)} of {rows.length}</span><div className="pagination"><button className="icon-button" disabled={page<=1} onClick={() => setPage(p=>Math.max(1,p-1))}><ChevronLeft size={15}/></button><span>{page} / {maxPage}</span><button className="icon-button" disabled={page>=maxPage} onClick={() => setPage(p=>Math.min(maxPage,p+1))}><ChevronRight size={15}/></button></div></div>}</>;
}
export function downloadCsv(rows: Row[], filename: string) {
  const headers = Array.from(new Set(rows.flatMap(row => Object.keys(row))));
  const quote = (value: unknown) => `"${String(value ?? '').replaceAll('"','""')}"`;
  const content = [headers.map(quote).join(','), ...rows.map(row => headers.map(h => quote(row[h])).join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([content], { type:'text/csv;charset=utf-8' }));
  const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
}
export function downloadPdf(rows: Row[], filename: string) {
  const doc = new jsPDF({ orientation:'landscape' });
  doc.setFontSize(16);doc.text('ChargerSetu · Network Export', 14, 16);doc.setFontSize(8);
  const headers=Array.from(new Set(rows.flatMap(row=>Object.keys(row))));
  const maxRows=36; const colW=265/Math.max(1,headers.length);
  headers.forEach((h,i)=>doc.text(h.slice(0,24),14+i*colW,25));
  rows.slice(0,maxRows).forEach((r,ri)=>headers.forEach((h,i)=>doc.text(String(r[h]??'—').slice(0,28),14+i*colW,32+ri*6)));
  doc.save(filename);
}
export function TimeTabs({ values, selected, onChange }: { values: string[]; selected: string; onChange: (v:string)=>void }) { return <div className="time-tabs">{values.map(v=><button key={v} className={selected===v?'selected':''} onClick={()=>onChange(v)}>{v}</button>)}</div>; }
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) { return <label className="field"><span>{label}</span>{children}{hint&&<small>{hint}</small>}</label>; }
