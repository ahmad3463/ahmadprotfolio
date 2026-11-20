import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Github, X } from 'lucide-react';
import Seo from '../components/Seo';
import { Chip, CtaBanner, ErrorBox } from '../components/ui';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services';
import { assetUrl } from '../services/api';

const Block = ({ title, text }) => text ? (
  <section className="mt-10"><h2 className="text-xl font-semibold">{title}</h2><p className="mt-3 whitespace-pre-line text-muted">{text}</p></section>
) : null;

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: p, loading, error, reload } = useFetch(() => publicApi.project(slug), [slug]);
  const [lb, setLb] = useState(null);
  useEffect(() => { if (lb === null) return; const k = (e) => e.key === 'Escape' && setLb(null); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [lb]);

  if (loading) return <div className="container-page py-16"><div className="skeleton h-10 w-1/2" /><div className="skeleton mt-6 aspect-video" /></div>;
  if (error) return <div className="container-page py-16"><ErrorBox message={error === 'Project not found' ? 'This project doesn’t exist or isn’t published.' : error} onRetry={reload} /></div>;
  return (
    <>
      <Seo title={p.meta_title || p.title} description={p.meta_description || p.short_description} image={p.thumbnail} />
      <article className="container-page max-w-4xl py-12">
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft className="h-4 w-4" />All projects</Link>
        {p.category_name && <p className="mt-6 text-sm text-accent">{p.category_name}</p>}
        <h1 className="mt-1 text-4xl font-semibold sm:text-5xl">{p.title}</h1>
        <p className="mt-4 text-lg text-muted">{p.short_description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {p.live_url && <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary"><ExternalLink className="h-4 w-4" />Live demo</a>}
          {p.github_url && <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Github className="h-4 w-4" />Source code</a>}
        </div>
        {p.thumbnail && <img src={assetUrl(p.thumbnail)} alt={p.title} className="card mt-10 w-full" />}
        {p.technologies.length > 0 && <div className="mt-8 flex flex-wrap gap-2">{p.technologies.map((t) => <Chip key={t.id}>{t.name}</Chip>)}</div>}
        <Block title="Overview" text={p.full_description} />
        <Block title="Challenges" text={p.challenges} />
        <Block title="My contribution" text={p.contribution} />
        <Block title="Technical implementation" text={p.technical_implementation} />
        <Block title="Results" text={p.results} />
        {p.images.length > 0 && (
          <section className="mt-10"><h2 className="text-xl font-semibold">Screenshots</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {p.images.map((im, i) => (
                <button key={im.id} onClick={() => setLb(i)} className="card overflow-hidden" aria-label={`Open screenshot ${i + 1}`}>
                  <img src={assetUrl(im.path)} alt={im.alt_text || `${p.title} screenshot ${i + 1}`} loading="lazy" className="aspect-video w-full object-cover" />
                </button>))}
            </div>
          </section>
        )}
      </article>
      {lb !== null && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/85 p-4" onClick={() => setLb(null)} role="dialog" aria-modal="true">
          <button className="absolute right-4 top-4 text-white" aria-label="Close"><X className="h-6 w-6" /></button>
          <img src={assetUrl(p.images[lb].path)} alt={p.images[lb].alt_text || ''} className="max-h-full max-w-full rounded-lg" />
        </div>
      )}
      <CtaBanner title="Want something like this built?" />
    </>
  );
}
