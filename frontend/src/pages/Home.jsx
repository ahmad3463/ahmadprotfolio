import { Link } from 'react-router-dom';
import { ArrowRight, Github, Linkedin, Briefcase } from 'lucide-react';
import Seo from '../components/Seo';
import { Availability, Chip, CtaBanner, ProjectCard, Reveal, Section } from '../components/ui';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services';
import { assetUrl } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { iconFor } from '../utils/icons';

const INTRO = 'I build modern, scalable web applications and business management systems that solve real-world problems. From backend architecture and APIs to responsive frontend experiences, I turn ideas into functional digital products.';

export default function Home() {
  const { settings: s } = useSettings();
  const tech = useFetch(() => publicApi.list('technologies'), []);
  const feat = useFetch(() => publicApi.projects({ featured: 1, per_page: 3 }), []);
  const svc = useFetch(() => publicApi.list('services'), []);
  const name = s.owner_name || 'Muhammad Ahmad';
  const socials = [[s.github_url, Github, 'GitHub'], [s.linkedin_url, Linkedin, 'LinkedIn'], [s.upwork_url, Briefcase, 'Upwork']].filter(([u]) => u);
  const groups = {};
  (tech.data || []).filter((t) => t.show_in_stack).forEach((t) => { (groups[t.category_name || 'Other'] ||= []).push(t); });

  return (
    <>
      <Seo />
      <section className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <Availability />
          <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-6xl">{name}</h1>
          <p className="mt-3 font-display text-xl text-accent sm:text-2xl">{s.professional_title || 'Full-Stack Web Developer'}</p>
          <p className="mt-6 max-w-xl text-lg text-muted">{s.hero_intro || INTRO}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/projects" className="btn-primary">View my work <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/contact" className="btn-ghost">Hire me</Link>
          </div>
          {socials.length > 0 && (
            <div className="mt-8 flex items-center gap-5 text-muted">
              {socials.map(([u, Icon, n]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm hover:text-fg"><Icon className="h-4 w-4" />{n}</a>)}
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1} className="mx-auto w-full max-w-xs">
          <div className="card aspect-square overflow-hidden p-2">
            {s.profile_image ? <img src={assetUrl(s.profile_image)} alt={name} className="h-full w-full rounded-lg object-cover" />
              : <div className="grid h-full place-items-center rounded-lg bg-accent/10 font-display text-6xl font-semibold text-accent" aria-label={name}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>}
          </div>
        </Reveal>
      </section>

      <Section eyebrow="Technology stack" title="Tools I work with" intro="The technologies I use to build and ship web applications.">
        {tech.loading ? <div className="skeleton h-40" /> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(groups).map(([cat, items], i) => (
              <Reveal key={cat} delay={i * 0.05} className="card p-5">
                <h3 className="mb-3 text-sm font-semibold">{cat}</h3>
                <div className="flex flex-wrap gap-2">{items.map((t) => <Chip key={t.id}>{t.name}</Chip>)}</div>
              </Reveal>
            ))}
          </div>
        )}
      </Section>

      {feat.data?.length > 0 && (
        <Section eyebrow="Selected work" title="Featured projects">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{feat.data.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
          <Link to="/projects" className="btn-ghost mt-8">All projects <ArrowRight className="h-4 w-4" /></Link>
        </Section>
      )}

      {svc.data?.length > 0 && (
        <Section eyebrow="Services" title="How I can help">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {svc.data.slice(0, 4).map((x, i) => { const Icon = iconFor(x.icon); return (
              <Reveal key={x.id} delay={i * 0.05} className="card p-5"><Icon className="h-5 w-5 text-accent" /><h3 className="mt-3 font-semibold">{x.title}</h3></Reveal>); })}
          </div>
          <Link to="/services" className="btn-ghost mt-8">All services <ArrowRight className="h-4 w-4" /></Link>
        </Section>
      )}
      <CtaBanner title="Need a reliable developer?" />
    </>
  );
}
