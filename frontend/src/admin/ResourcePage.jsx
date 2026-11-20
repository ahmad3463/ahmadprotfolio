import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { useToast } from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import Seo from '../components/Seo';
import { ErrorBox } from '../components/ui';
import { F, ImageUpload } from './forms';
import { ICONS } from '../utils/icons';

export default function ResourcePage({ title, singular, api, fields, columns, lookups = {}, onChange, intro, bare }) {
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => api.list(), []);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(null);

  const open = (row) => {
    const f = {};
    fields.forEach((fl) => {
      const v = row ? row[fl.k] : fl.default;
      f[fl.k] = fl.type === 'list' ? (Array.isArray(v) ? v.join('\n') : '') : fl.type === 'multi' ? v || [] : fl.type === 'check' ? !!v : v ?? '';
    });
    setForm(f); setErrs({}); setEditing(row || {});
  };
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErrs({});
    const payload = { ...form };
    fields.forEach((fl) => { if (fl.type === 'list') payload[fl.k] = form[fl.k].split('\n').map((s) => s.trim()).filter(Boolean); });
    try {
      const r = editing.id ? await api.update(editing.id, payload) : await api.create(payload);
      toast.success(r.message); setEditing(null); reload(); onChange?.();
    } catch (x) { setErrs(x.fieldErrors || {}); toast.error(x.apiMessage); } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true);
    try { const r = await api.remove(del.id); toast.success(r.message); setDel(null); reload(); onChange?.(); }
    catch (x) { toast.error(x.apiMessage); setDel(null); } finally { setBusy(false); }
  };

  const input = (fl) => {
    const common = { id: fl.k, className: 'input', value: form[fl.k], onChange: (e) => set(fl.k, e.target.value) };
    const opts = fl.options || lookups[fl.lookup] || [];
    switch (fl.type) {
      case 'textarea': return <textarea rows={fl.rows || 4} {...common} />;
      case 'list': return <textarea rows={6} placeholder="One item per line" {...common} />;
      case 'number': return <input type="number" {...common} />;
      case 'date': return <input type="date" {...common} />;
      case 'select': return <select {...common}><option value="">{fl.required ? 'Select…' : 'None'}</option>{opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
      case 'icon': return <select {...common}><option value="">Default</option>{Object.keys(ICONS).map((n) => <option key={n}>{n}</option>)}</select>;
      case 'check': return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form[fl.k]} onChange={(e) => set(fl.k, e.target.checked)} />{fl.checkLabel || 'Yes'}</label>;
      case 'multi': return (
        <div className="flex flex-wrap gap-2">{opts.map((o) => { const on = form[fl.k].includes(o.value); return (
          <button type="button" key={o.value} aria-pressed={on} onClick={() => set(fl.k, on ? form[fl.k].filter((x) => x !== o.value) : [...form[fl.k], o.value])}
            className={`rounded-full border px-3 py-1 text-xs ${on ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}>{o.label}</button>); })}
          {!opts.length && <p className="text-xs text-muted">Nothing to choose from yet.</p>}</div>);
      case 'image': return <ImageUpload value={form[fl.k]} onChange={(v) => set(fl.k, v)} />;
      default: return <input type="text" {...common} />;
    }
  };

  return (
    <div className={bare ? '' : 'space-y-6'}>
      {!bare && <Seo title={title} noindex />}
      <div className="flex items-center justify-between gap-4">
        <div><h1 className={bare ? 'text-lg font-semibold' : 'text-2xl font-semibold'}>{title}</h1>{intro && <p className="mt-1 text-sm text-muted">{intro}</p>}</div>
        <button className="btn-primary" onClick={() => open(null)}><Plus className="h-4 w-4" />Add {singular}</button>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted"><tr>{columns.map((c) => <th key={c.label} className="px-4 py-3 font-medium">{c.label}</th>)}<th className="w-24 px-4 py-3" /></tr></thead>
            <tbody className="divide-y divide-line">
              {loading ? <tr><td className="p-4" colSpan={columns.length + 1}><div className="skeleton h-6" /></td></tr>
                : !data?.length ? <tr><td className="p-8 text-center text-muted" colSpan={columns.length + 1}>No {title.toLowerCase()} yet. Click “Add {singular}”.</td></tr>
                : data.map((r) => (
                  <tr key={r.id}>
                    {columns.map((c) => <td key={c.label} className="px-4 py-3">{c.render ? c.render(r) : r[c.k] ?? '—'}</td>)}
                    <td className="px-4 py-3"><div className="flex justify-end gap-1">
                      <button className="btn-ghost !p-2" aria-label="Edit" onClick={() => open(r)}><Pencil className="h-4 w-4" /></button>
                      <button className="btn-ghost !p-2 text-red-500" aria-label="Delete" onClick={() => setDel(r)}><Trash2 className="h-4 w-4" /></button>
                    </div></td>
                  </tr>))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/60 p-4" onClick={() => setEditing(null)}>
          <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="card my-8 w-full max-w-xl space-y-4 p-6" noValidate>
            <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editing.id ? 'Edit' : 'Add'} {singular}</h2>
              <button type="button" aria-label="Close" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button></div>
            {fields.map((fl) => <F key={fl.k} label={fl.label + (fl.required ? ' *' : '')} htmlFor={fl.k} error={errs[fl.k]} help={fl.help}>{input(fl)}</F>)}
            <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
          </form>
        </div>
      )}
      <ConfirmDialog open={!!del} title={`Delete ${singular}?`} message="This cannot be undone." busy={busy} onConfirm={remove} onCancel={() => setDel(null)} />
    </div>
  );
}
export const PROF = [{ value: 'learning', label: 'Learning' }, { value: 'working', label: 'Working knowledge' }, { value: 'proficient', label: 'Proficient' }, { value: 'advanced', label: 'Advanced' }];
