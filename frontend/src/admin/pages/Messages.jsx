import { useEffect, useState } from 'react';
import { Mail, MailOpen, Search, Trash2 } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { adminApi } from '../../services';
import { useToast } from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import Seo from '../../components/Seo';
import { ErrorBox } from '../../components/ui';
import { Pager } from '../forms';

export default function Messages() {
  const toast = useToast();
  const [q, setQ] = useState(''); const [dq, setDq] = useState(''); const [unread, setUnread] = useState(false); const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null); const [del, setDel] = useState(null);
  useEffect(() => { const t = setTimeout(() => { setDq(q.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const params = { page, per_page: 15, ...(dq && { q: dq }), ...(unread && { unread: 1 }) };
  const { data, meta, loading, error, reload } = useFetch(() => adminApi.messages.list(params), [JSON.stringify(params)]);
  const mark = async (m, read) => { try { await adminApi.updateMessage(m.id, read); reload(); } catch (x) { toast.error(x.apiMessage); } };
  const toggle = (m) => { setOpen(open === m.id ? null : m.id); if (!m.is_read) mark(m, true); };
  const remove = async () => { try { await adminApi.messages.remove(del.id); toast.success('Message deleted'); reload(); } catch (x) { toast.error(x.apiMessage); } setDel(null); };
  const fmt = (d) => new Date(d.replace(' ', 'T')).toLocaleString();

  return (
    <div className="space-y-6">
      <Seo title="Messages" noindex />
      <h1 className="text-2xl font-semibold">Messages</h1>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" /><input className="input pl-9" placeholder="Search messages" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={unread} onChange={(e) => { setUnread(e.target.checked); setPage(1); }} />Unread only</label>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <div className="skeleton h-40" /> : !data?.length ? <div className="card p-10 text-center text-muted">No messages.</div> : (
        <ul className="card divide-y divide-line">
          {data.map((m) => (
            <li key={m.id}>
              <button onClick={() => toggle(m)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-fg/5">
                {m.is_read ? <MailOpen className="h-4 w-4 shrink-0 text-muted" /> : <Mail className="h-4 w-4 shrink-0 text-accent" />}
                <span className={`w-40 shrink-0 truncate text-sm ${m.is_read ? '' : 'font-semibold'}`}>{m.name}</span>
                <span className={`flex-1 truncate text-sm ${m.is_read ? 'text-muted' : ''}`}>{m.subject}</span>
                <time className="hidden shrink-0 text-xs text-muted sm:block">{fmt(m.created_at)}</time>
              </button>
              {open === m.id && (
                <div className="space-y-4 border-t border-line bg-fg/[0.03] px-4 py-4 text-sm">
                  <p><span className="text-muted">From:</span> {m.name} &lt;<a className="text-accent hover:underline" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}>{m.email}</a>&gt;</p>
                  <p><span className="text-muted">Received:</span> {fmt(m.created_at)}</p>
                  <p className="whitespace-pre-line">{m.message}</p>
                  <div className="flex gap-2"><button className="btn-ghost" onClick={() => mark(m, false)}>Mark unread</button><button className="btn-ghost text-red-500" onClick={() => setDel(m)}><Trash2 className="h-4 w-4" />Delete</button></div>
                </div>)}
            </li>))}
        </ul>
      )}
      <Pager meta={meta} page={page} setPage={setPage} />
      <ConfirmDialog open={!!del} title="Delete message?" message="This cannot be undone." onConfirm={remove} onCancel={() => setDel(null)} />
    </div>
  );
}
