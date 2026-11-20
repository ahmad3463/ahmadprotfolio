import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, AlertCircle, Inbox, ImageOff, Star } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { assetUrl } from '../services/api';

export function Reveal({ children, delay = 0, className }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.45, delay }}>
      {children}
    </motion.div>
  );
}
export const Section = ({ eyebrow, title, intro, children, className = '' }) => (
  <section className={`container-page py-16 sm:py-20 ${className}`}>
    {(title || eyebrow) && (
      <Reveal className="mb-10 max-w-2xl">
        {eyebrow && <p className="mb-2 text-sm font-medium text-accent">{eyebrow}</p>}
        {title && <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>}
        {intro && <p className="mt-3 text-muted">{intro}</p>}
      </Reveal>
    )}
    {children}
  </section>
);
export const PageHeader = ({ title, intro }) => (
  <div className="container-page pb-4 pt-16 sm:pt-20">
    <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
    {intro && <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
  </div>
);
export const Chip = ({ children }) => <span className="rounded-md border border-line px-2 py-0.5 text-xs text-muted">{children}</span>;

export function Availability() {
  const { settings: s } = useSettings();
  const st = s.availability_status || 'available';
  const color = { available: 'bg-emerald-500', limited: 'bg-amber-500', unavailable: 'bg-zinc-500' }[st] || 'bg-zinc-500';
  const text = s.availability_text || { available: 'Available for freelance projects', limited: 'Limited availability', unavailable: 'Not taking new projects' }[st];
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-muted">
      <span className={`h-2 w-2 rounded-full ${color}`} aria-hidden="true" />{text}
    </span>
  );
}
export function CtaBanner({ title = 'Have a project in mind?', text = 'Let’s build something useful together.' }) {
  const { settings: s } = useSettings();
  return (
    <section className="container-page pb-20">
      <Reveal className="card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
        <div><h2 className="text-2xl font-semibold">{title}</h2><p className="mt-1 text-muted">{text}</p></div>
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-primary">Contact me <ArrowRight className="h-4 w-4" /></Link>
          {s.upwork_url && <a href={s.upwork_url} target="_blank" rel="noopener noreferrer" className="btn-ghost">Hire on Upwork</a>}
        </div>
      </Reveal>
    </section>
  );
}
export const Empty = ({ text = 'Nothing here yet.' }) => (
  <div className="card flex flex-col items-center gap-3 p-12 text-center text-muted"><Inbox className="h-8 w-8" /><p>{text}</p></div>
);
export const ErrorBox = ({ message, onRetry }) => (
  <div role="alert" className="card flex flex-col items-center gap-3 p-12 text-center"><AlertCircle className="h-8 w-8 text-red-500" /><p className="text-muted">{message}</p>{onRetry && <button className="btn-ghost" onClick={onRetry}>Try again</button>}</div>
);
export const CardSkeletons = ({ n = 6 }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: n }).map((_, i) => <div key={i} className="card p-4"><div className="skeleton aspect-video" /><div className="skeleton mt-4 h-5 w-2/3" /><div className="skeleton mt-2 h-4 w-full" /></div>)}</div>
);
export function ProjectCard({ p }) {
  return (
    <Link to={`/projects/${p.slug}`} className="card group block overflow-hidden transition hover:border-accent/50">
      <div className="relative aspect-video bg-fg/5">
        {p.thumbnail ? <img src={assetUrl(p.thumbnail)} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
          : <div className="grid h-full place-items-center text-muted"><ImageOff className="h-8 w-8" /></div>}
        {p.is_featured && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg"><Star className="h-3 w-3" />Featured</span>}
      </div>
      <div className="p-5">
        {p.category_name && <p className="text-xs text-accent">{p.category_name}</p>}
        <h3 className="mt-1 text-lg font-semibold">{p.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">{p.short_description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{p.technologies?.slice(0, 4).map((t) => <Chip key={t.id}>{t.name}</Chip>)}</div>
      </div>
    </Link>
  );
}
