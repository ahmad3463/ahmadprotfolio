import { useState } from 'react';
import { CheckCircle2, Github, Linkedin, Briefcase, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import Seo from '../components/Seo';
import { Availability, PageHeader } from '../components/ui';
import { publicApi } from '../services';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../components/Toast';

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };
export default function Contact() {
  const { settings: s } = useSettings();
  const toast = useToast();
  const [f, setF] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErrs({}); setBusy(true);
    try { await publicApi.contact(f); setSent(true); setF(EMPTY); }
    catch (x) { setErrs(x.fieldErrors || {}); toast.error(x.apiMessage); } finally { setBusy(false); }
  };
  const Field = ({ k, label, type = 'text', area }) => (
    <div>
      <label htmlFor={k} className="label">{label}</label>
      {area ? <textarea id={k} rows={6} className="input" value={f[k]} onChange={set(k)} aria-invalid={!!errs[k]} />
        : <input id={k} type={type} className="input" value={f[k]} onChange={set(k)} aria-invalid={!!errs[k]} />}
      {errs[k] && <p className="field-error">{errs[k]}</p>}
    </div>
  );
  const links = [[s.github_url, Github, 'GitHub'], [s.linkedin_url, Linkedin, 'LinkedIn'], [s.upwork_url, Briefcase, 'Upwork']].filter(([u]) => u);

  return (
    <>
      <Seo title="Contact" description="Get in touch about a project or freelance work." />
      <PageHeader title="Let’s talk" intro="Have a project in mind? Send a message and I’ll get back to you." />
      <section className="container-page grid gap-8 py-10 lg:grid-cols-[1.5fr_1fr]">
        {sent ? (
          <div className="card flex flex-col items-center justify-center gap-3 p-12 text-center" role="status">
            <CheckCircle2 className="h-10 w-10 text-accent" /><h2 className="text-xl font-semibold">Message sent</h2>
            <p className="text-muted">Thanks for reaching out. I’ll reply as soon as I can.</p>
            <button className="btn-ghost mt-2" onClick={() => setSent(false)}>Send another</button>
          </div>
        ) : (
          <form onSubmit={submit} className="card space-y-4 p-6" noValidate>
            <div className="grid gap-4 sm:grid-cols-2"><Field k="name" label="Name" /><Field k="email" label="Email" type="email" /></div>
            <Field k="subject" label="Subject" />
            <Field k="message" label="Message" area />
            <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
            <button className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Send message</button>
          </form>
        )}
        <aside className="card h-fit space-y-4 p-6 text-sm">
          <Availability />
          {s.contact_email && <p className="flex items-center gap-3"><Mail className="h-4 w-4 text-accent" /><a href={`mailto:${s.contact_email}`} className="hover:underline">{s.contact_email}</a></p>}
          {s.phone && <p className="flex items-center gap-3"><Phone className="h-4 w-4 text-accent" />{s.phone}</p>}
          {s.location && <p className="flex items-center gap-3"><MapPin className="h-4 w-4 text-accent" />{s.location}</p>}
          {links.map(([u, Icon, n]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:underline"><Icon className="h-4 w-4 text-accent" />{n}</a>)}
        </aside>
      </section>
    </>
  );
}
