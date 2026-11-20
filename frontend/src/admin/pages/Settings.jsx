import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { adminApi } from '../../services';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../components/Toast';
import Seo from '../../components/Seo';
import { F, ImageUpload } from '../forms';

const GROUPS = [
  ['General', [['site_title', 'Website title'], ['site_description', 'Website description (SEO default)', 'area'], ['owner_name', 'Your name'], ['professional_title', 'Professional title'], ['website_url', 'Website URL'], ['default_theme', 'Default theme', 'select', [['dark', 'Dark'], ['light', 'Light']]]]],
  ['Home page', [['hero_intro', 'Hero introduction', 'area']]],
  ['About page', [['about_intro', 'Introduction', 'area'], ['about_bio', 'Biography', 'area'], ['about_summary', 'Professional summary', 'area'], ['about_approach', 'My approach', 'area'], ['about_interests', 'Professional interests', 'area']]],
  ['Availability', [['availability_status', 'Status', 'select', [['available', 'Available'], ['limited', 'Limited availability'], ['unavailable', 'Unavailable']]], ['availability_text', 'Badge text (optional)']]],
  ['Contact & social links', [['contact_email', 'Email address'], ['phone', 'Phone (optional)'], ['location', 'Location'], ['github_url', 'GitHub URL'], ['linkedin_url', 'LinkedIn URL'], ['upwork_url', 'Upwork URL']]],
];
const MEDIA = [['profile_image', 'Profile image', 'image'], ['logo', 'Logo', 'image'], ['favicon', 'Favicon', 'image'], ['cv_file', 'CV / resume (PDF)', 'document']];

export default function Settings() {
  const { settings, loaded, refresh } = useSettings();
  const toast = useToast();
  const [f, setF] = useState({});
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
 useEffect(() => {
  if (loaded) {
    setF(settings || {});
  }
}, [loaded, settings]); // eslint-disable-line
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErrs({});
    try { await adminApi.updateSettings(f); await refresh(); toast.success('Settings saved'); }
    catch (x) { setErrs(x.fieldErrors || {}); toast.error(x.apiMessage); } finally { setBusy(false); }
  };
  if (!loaded) return <div className="skeleton h-96" />;
  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-6" noValidate>
      <Seo title="Settings" noindex />
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Settings & About</h1>
        <button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save settings</button></div>
      {GROUPS.map(([title, fields]) => (
        <section key={title} className="card space-y-4 p-5"><h2 className="font-semibold">{title}</h2>
          {fields.map(([k, label, type, opts]) => (
            <F key={k} label={label} htmlFor={k} error={errs[k]}>
              {type === 'area' ? <textarea id={k} rows={4} className="input" value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)} />
                : type === 'select' ? <select id={k} className="input" value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                : <input id={k} className="input" value={f[k] ?? ''} onChange={(e) => set(k, e.target.value)} />}
            </F>))}
        </section>))}
      <section className="card space-y-6 p-5"><h2 className="font-semibold">Images & files</h2>
        {MEDIA.map(([k, label, kind]) => <div key={k}><ImageUpload label={label} kind={kind} value={f[k]} onChange={(v) => set(k, v)} />{errs[k] && <p className="field-error">{errs[k]}</p>}</div>)}
      </section>
      <div className="flex justify-end"><button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save settings</button></div>
    </form>
  );
}
