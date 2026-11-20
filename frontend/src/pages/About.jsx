import { Download } from 'lucide-react';
import Seo from '../components/Seo';
import { CtaBanner, PageHeader, Reveal, Section } from '../components/ui';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services';
import { assetUrl } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { monthYear } from '../utils/format';

const DEFAULTS = {
  about_intro: 'I’m a full-stack web developer based in Peshawar, Pakistan, focused on building web-based management systems, backend APIs and database-driven applications.',
  about_bio: 'I hold a Bachelor of Science in Computer Science and work as an IT / Software Developer, building and maintaining software used in day-to-day organizational operations. My work covers backend development in PHP, relational databases, administrative dashboards and responsive frontends.',
  about_approach: 'I start from the real problem the software needs to solve, keep the data model clean, and build interfaces that are simple to use and easy to maintain.',
};
const Block = ({ title, text }) => text ? (
  <Reveal className="card p-6"><h2 className="text-lg font-semibold">{title}</h2><p className="mt-3 whitespace-pre-line text-muted">{text}</p></Reveal>
) : null;

export default function About() {
  const { settings: s } = useSettings();
  const exp = useFetch(() => publicApi.list('experience'), []);
  const cur = (exp.data || []).find((e) => e.is_current);
  const v = (k) => s[k] || DEFAULTS[k];
  return (
    <>
      <Seo title="About" description="Background, experience and approach of a full-stack web developer." />
      <PageHeader title="About me" intro={v('about_intro')} />
      <section className="container-page grid gap-6 py-10 md:grid-cols-2">
        <Block title="Background" text={v('about_bio')} />
        <Block title="Professional summary" text={s.about_summary} />
        {cur && <Reveal className="card p-6"><h2 className="text-lg font-semibold">Current role</h2>
          <p className="mt-3 font-medium">{cur.job_title}</p><p className="text-sm text-muted">{cur.company} · {monthYear(cur.start_date)} – Present</p>
          {cur.description && <p className="mt-3 text-muted">{cur.description}</p>}</Reveal>}
        <Block title="My approach" text={v('about_approach')} />
        <Block title="Interests" text={s.about_interests} />
      </section>
      <Section>
        {s.cv_file ? <a href={assetUrl(s.cv_file)} download target="_blank" rel="noopener noreferrer" className="btn-primary"><Download className="h-4 w-4" />Download CV</a>
          : <p className="text-sm text-muted">CV available on request.</p>}
      </Section>
      <CtaBanner />
    </>
  );
}
