import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { adminApi } from '../../services';
import { assetUrl } from '../../services/api';
import { useToast } from '../../components/Toast';
import Seo from '../../components/Seo';
import { ErrorBox } from '../../components/ui';
import { F, ImageUpload } from '../forms';

const EMPTY = { title: '', slug: '', short_description: '', full_description: '', category_id: '', technology_ids: [], live_url: '', github_url: '', challenges: '', contribution: '',
  technical_implementation: '', results: '', thumbnail: '', is_featured: false, status: 'draft', display_order: 0, meta_title: '', meta_description: '' };
const slugify = (s) => s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
const Box = ({ title, children }) => <section className="card space-y-4 p-5"><h2 className="font-semibold">{title}</h2>{children}</section>;

export default function ProjectForm() {
  const { id } = useParams();
  const isNew = id === 'new';
  const nav = useNavigate();
  const toast = useToast();
  const cats = useFetch(() => adminApi.categories.list(), []);
  const techs = useFetch(() => adminApi.technologies.list(), []);
  const proj = useFetch(() => (isNew ? Promise.resolve({ data: null }) : adminApi.projects.get(id)), [id]);
  const [f, setF] = useState(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [images, setImages] = useState([]);
  const [queue, setQueue] = useState([]);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [upBusy, setUpBusy] = useState(false);

  useEffect(() => {
    const p = proj.data;
    if (!p) return;
    setF({ ...EMPTY, ...Object.fromEntries(Object.entries(p).filter(([k]) => k in EMPTY).map(([k, v]) => [k, v ?? ''])), technology_ids: p.technologies.map((t) => t.id), category_id: p.category_id ?? '' });
    setImages(p.images); setSlugTouched(true);
  }, [proj.data]);

  const set = (k, v) => setF((x) => ({ ...x, [k]: v, ...(k === 'title' && isNew && !slugTouched ? { slug: slugify(v) } : {}) }));
  const txt = (k, o = {}) => ({ id: k, className: 'input', value: f[k], onChange: (e) => set(k, e.target.value), ...o });

  const addImages = async (e) => {
    const files = [...(e.target.files || [])]; e.target.value = '';
    if (isNew) { setQueue((q) => [...q, ...files.map((file) => ({ file, url: URL.createObjectURL(file) }))]); return; }
    setUpBusy(true);
    for (const file of files) {
      try { const r = await adminApi.upload(file, { projectId: id }); setImages((im) => [...im, { id: r.data.id, path: r.data.path }]); }
      catch (x) { toast.error(`${file.name}: ${x.apiMessage}`); }
    }
    setUpBusy(false);
  };
  const delImage = async (im) => { try { await adminApi.deleteImage(im.id); setImages((a) => a.filter((x) => x.id !== im.id)); } catch (x) { toast.error(x.apiMessage); } };

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErrs({});
    try {
      const r = isNew ? await adminApi.projects.create(f) : await adminApi.projects.update(id, f);
      const pid = r.data.id;
      for (const q of queue) { try { await adminApi.upload(q.file, { projectId: pid }); } catch (x) { toast.error(`${q.file.name}: ${x.apiMessage}`); } }
      toast.success(r.message);
      if (isNew) nav(`/admin/projects/${pid}`, { replace: true }); else { setF((x) => ({ ...x, slug: r.data.slug })); }
    } catch (x) { setErrs(x.fieldErrors || {}); toast.error(x.apiMessage); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setBusy(false); }
  };

  if (!isNew && proj.error) return <ErrorBox message={proj.error} onRetry={proj.reload} />;
  if (!isNew && proj.loading) return <div className="skeleton h-96" />;
  const catOpts = cats.data || [];
  return (
    <form onSubmit={save} className="mx-auto max-w-4xl space-y-6" noValidate>
      <Seo title={isNew ? 'New project' : 'Edit project'} noindex />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><Link to="/admin/projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" />Projects</Link>
          <h1 className="mt-1 text-2xl font-semibold">{isNew ? 'New project' : 'Edit project'}</h1></div>
        <button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{isNew ? 'Create project' : 'Save changes'}</button>
      </div>
      {Object.keys(errs).length > 0 && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-500">Please fix the highlighted fields.</p>}

      <Box title="Basics">
        <F label="Project title *" htmlFor="title" error={errs.title}><input {...txt('title')} /></F>
        <F label="Slug" htmlFor="slug" error={errs.slug} help="Auto-generated from the title; edit if you want."><input {...txt('slug', { onChange: (e) => { setSlugTouched(true); set('slug', e.target.value); } })} /></F>
        <F label="Short description *" htmlFor="short_description" error={errs.short_description}><textarea rows={2} {...txt('short_description')} /></F>
        <F label="Full description" htmlFor="full_description" error={errs.full_description}><textarea rows={6} {...txt('full_description')} /></F>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Category" htmlFor="category_id" error={errs.category_id}><select {...txt('category_id')}><option value="">None</option>{catOpts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></F>
          <F label="Display order" htmlFor="display_order" error={errs.display_order} help="Lower numbers appear first."><input type="number" {...txt('display_order')} /></F>
        </div>
        <F label="Technologies">
          <div className="flex flex-wrap gap-2">{(techs.data || []).map((t) => { const on = f.technology_ids.includes(t.id); return (
            <button type="button" key={t.id} aria-pressed={on} onClick={() => set('technology_ids', on ? f.technology_ids.filter((x) => x !== t.id) : [...f.technology_ids, t.id])}
              className={`rounded-full border px-3 py-1 text-xs ${on ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}>{t.name}</button>); })}
            {!techs.data?.length && <p className="text-xs text-muted">Add technologies first in the Technologies section.</p>}</div>
        </F>
      </Box>

      <Box title="Links">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Live demo URL" htmlFor="live_url" error={errs.live_url}><input type="url" placeholder="https://" {...txt('live_url')} /></F>
          <F label="GitHub repository URL" htmlFor="github_url" error={errs.github_url}><input type="url" placeholder="https://github.com/…" {...txt('github_url')} /></F>
        </div>
      </Box>

      <Box title="Images">
        <ImageUpload label="Thumbnail" value={f.thumbnail} onChange={(v) => set('thumbnail', v)} />
        <div>
          <p className="label">Screenshots</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((im) => (
              <div key={im.id} className="group relative overflow-hidden rounded-lg border border-line"><img src={assetUrl(im.path)} alt="" className="aspect-video w-full object-cover" />
                <button type="button" aria-label="Delete image" onClick={() => delImage(im)} className="absolute right-1 top-1 rounded bg-black/70 p-1.5 text-white"><Trash2 className="h-3.5 w-3.5" /></button></div>))}
            {queue.map((q, i) => (
              <div key={i} className="relative overflow-hidden rounded-lg border border-dashed border-accent"><img src={q.url} alt="" className="aspect-video w-full object-cover opacity-70" />
                <button type="button" aria-label="Remove" onClick={() => setQueue((a) => a.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded bg-black/70 p-1.5 text-white"><Trash2 className="h-3.5 w-3.5" /></button></div>))}
            <label className="grid aspect-video cursor-pointer place-items-center rounded-lg border border-dashed border-line text-muted hover:text-fg">
              {upBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <span className="flex flex-col items-center text-xs"><ImagePlus className="h-5 w-5" />Add images</span>}
              <input type="file" multiple className="sr-only" accept="image/jpeg,image/png,image/webp,image/gif" onChange={addImages} />
            </label>
          </div>
          {isNew && queue.length > 0 && <p className="mt-2 text-xs text-muted">Dashed images upload when you create the project.</p>}
        </div>
      </Box>

      <Box title="Case study details">
        <F label="Challenges" htmlFor="challenges"><textarea rows={4} {...txt('challenges')} /></F>
        <F label="My contribution" htmlFor="contribution"><textarea rows={4} {...txt('contribution')} /></F>
        <F label="Technical implementation" htmlFor="technical_implementation"><textarea rows={4} {...txt('technical_implementation')} /></F>
        <F label="Results" htmlFor="results" help="Only add results you can verify."><textarea rows={3} {...txt('results')} /></F>
      </Box>

      <Box title="Publishing & SEO">
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Status" htmlFor="status"><select {...txt('status')}><option value="draft">Draft</option><option value="published">Published</option></select></F>
          <F label="Featured"><label className="flex h-[42px] items-center gap-2 text-sm"><input type="checkbox" checked={f.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />Show on home page</label></F>
        </div>
        <F label="Meta title" htmlFor="meta_title" error={errs.meta_title}><input {...txt('meta_title')} /></F>
        <F label="Meta description" htmlFor="meta_description" error={errs.meta_description}><textarea rows={2} {...txt('meta_description')} /></F>
      </Box>
      <div className="flex justify-end"><button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{isNew ? 'Create project' : 'Save changes'}</button></div>
    </form>
  );
}
