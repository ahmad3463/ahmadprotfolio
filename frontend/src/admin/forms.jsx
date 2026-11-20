import { useState } from 'react';
import { FileText, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { adminApi } from '../services';
import { assetUrl } from '../services/api';
import { useToast } from '../components/Toast';

export const F = ({ label, error, help, htmlFor, children }) => (
  <div>
    <label className="label" htmlFor={htmlFor}>{label}</label>
    {children}
    {help && <p className="mt-1 text-xs text-muted">{help}</p>}
    {error && <p className="field-error">{error}</p>}
  </div>
);

export function ImageUpload({ value, onChange, kind = 'image', label }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [local, setLocal] = useState('');
  const pick = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (kind === 'image') setLocal(URL.createObjectURL(file)); // instant preview
    setBusy(true);
    try { const r = await adminApi.upload(file, { kind }); onChange(r.data.path); }
    catch (x) { toast.error(x.apiMessage); setLocal(''); } finally { setBusy(false); }
  };
  const src = value ? (local || assetUrl(value)) : '';
  return (
    <div>
      {label && <p className="label">{label}</p>}
      <div className="flex items-center gap-4">
        <div className="grid h-20 w-32 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-fg/5 text-muted">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : kind === 'image' ? (src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-6 w-6" />)
            : <div className="p-2 text-center text-xs"><FileText className="mx-auto h-6 w-6" />{value ? value.split('/').pop().slice(0, 14) : 'No file'}</div>}
        </div>
        <div className="flex flex-col gap-2">
          <label className="btn-ghost cursor-pointer">{value ? 'Replace' : 'Choose file'}
            <input type="file" className="sr-only" accept={kind === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf'} onChange={pick} />
          </label>
          {value && <button type="button" className="btn-ghost text-red-500" onClick={() => { onChange(''); setLocal(''); }}><Trash2 className="h-4 w-4" />Remove</button>}
        </div>
      </div>
    </div>
  );
}

export const Pager = ({ meta, page, setPage }) => meta?.total_pages > 1 && (
  <div className="mt-4 flex items-center justify-between text-sm text-muted">
    <span>{meta.total} total</span>
    <div className="flex items-center gap-2">
      <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>{meta.page} / {meta.total_pages}</span>
      <button className="btn-ghost" disabled={page >= meta.total_pages} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  </div>
);
