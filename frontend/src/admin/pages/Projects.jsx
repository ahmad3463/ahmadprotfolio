import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageOff, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { adminApi } from '../../services';
import { assetUrl } from '../../services/api';
import { useToast } from '../../components/Toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import Seo from '../../components/Seo';
import { ErrorBox } from '../../components/ui';
import { Pager } from '../forms';

export default function Projects() {
  const toast = useToast();
  const [q, setQ] = useState(''); const [dq, setDq] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const [del, setDel] = useState(null);
  useEffect(() => { const t = setTimeout(() => { setDq(q.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const params = { page, per_page: 10, ...(dq && { q: dq }), ...(status && { status }) };
  const { data, meta, loading, error, reload } = useFetch(() => adminApi.projects.list(params), [JSON.stringify(params)]);
  const patch = async (p, payload) => { try { await adminApi.projects.update(p.id, payload); reload(); } catch (x) { toast.error(x.apiMessage); } };
  const remove = async () => { try { const r = await adminApi.projects.remove(del.id); toast.success(r.message); reload(); } catch (x) { toast.error(x.apiMessage); } setDel(null); };

  return (
    <div className="space-y-6">
      <Seo title="Projects" noindex />
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Projects</h1><Link to="/admin/projects/new" className="btn-primary"><Plus className="h-4 w-4" />Add project</Link></div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" /><input className="input pl-9" placeholder="Search projects" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input sm:w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted"><tr><th className="px-4 py-3">Project</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Featured</th><th className="px-4 py-3">Order</th><th /></tr></thead>
            <tbody className="divide-y divide-line">
              {loading ? <tr><td colSpan={6} className="p-4"><div className="skeleton h-6" /></td></tr>
                : !data?.length ? <tr><td colSpan={6} className="p-8 text-center text-muted">No projects yet. Click “Add project”.</td></tr>
                : data.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3"><div className="flex items-center gap-3">
                      <div className="grid h-10 w-16 shrink-0 place-items-center overflow-hidden rounded bg-fg/5 text-muted">{p.thumbnail ? <img src={assetUrl(p.thumbnail)} alt="" className="h-full w-full object-cover" /> : <ImageOff className="h-4 w-4" />}</div>
                      <div><p className="font-medium">{p.title}</p><p className="text-xs text-muted">/{p.slug}</p></div></div></td>
                    <td className="px-4 py-3">{p.category_name || '—'}</td>
                    <td className="px-4 py-3"><button onClick={() => patch(p, { status: p.status === 'published' ? 'draft' : 'published' })} title="Click to toggle"
                      className={`rounded-full px-2.5 py-1 text-xs ${p.status === 'published' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-fg/10 text-muted'}`}>{p.status === 'published' ? 'Published' : 'Draft'}</button></td>
                    <td className="px-4 py-3"><button aria-label="Toggle featured" onClick={() => patch(p, { is_featured: !p.is_featured })}><Star className={`h-4 w-4 ${p.is_featured ? 'fill-accent text-accent' : 'text-muted'}`} /></button></td>
                    <td className="px-4 py-3">{p.display_order}</td>
                    <td className="px-4 py-3"><div className="flex justify-end gap-1">
                      <Link to={`/admin/projects/${p.id}`} className="btn-ghost !p-2" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                      <button className="btn-ghost !p-2 text-red-500" aria-label="Delete" onClick={() => setDel(p)}><Trash2 className="h-4 w-4" /></button></div></td>
                  </tr>))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} page={page} setPage={setPage} />
      <ConfirmDialog open={!!del} title="Delete project?" message={del && `“${del.title}” and its images will be permanently deleted.`} onConfirm={remove} onCancel={() => setDel(null)} />
    </div>
  );
}
