import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Seo from '../components/Seo';
import { CardSkeletons, CtaBanner, Empty, ErrorBox, PageHeader, ProjectCard } from '../components/ui';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services';

export default function Projects() {
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setDq(q.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const cats = useFetch(() => publicApi.list('categories'), []);
  const params = { page, per_page: 9, ...(cat && { category: cat }), ...(dq && { q: dq }) };
  const res = useFetch(() => publicApi.projects(params), [JSON.stringify(params)]);
  const pill = (active) => `rounded-full border px-3.5 py-1.5 text-sm transition ${active ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:text-fg'}`;

  return (
    <>
      <Seo title="Projects" description="Selected web applications, APIs and management systems." />
      <PageHeader title="Projects" intro="A selection of things I’ve built." />
      <section className="container-page py-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button className={pill(!cat)} onClick={() => { setCat(''); setPage(1); }}>All Projects</button>
            {cats.data?.map((c) => <button key={c.id} className={pill(cat === c.slug)} onClick={() => { setCat(c.slug); setPage(1); }}>{c.name}</button>)}
          </div>
          <div className="relative w-full lg:w-64">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input className="input pl-9" type="search" placeholder="Search projects" aria-label="Search projects" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        {res.error ? <ErrorBox message={res.error} onRetry={res.reload} /> : res.loading ? <CardSkeletons /> : !res.data?.length ? <Empty text="No projects found." /> : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{res.data.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
            {res.meta?.total_pages > 1 && (
              <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
                <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span className="text-sm text-muted">Page {res.meta.page} of {res.meta.total_pages}</span>
                <button className="btn-ghost" disabled={page >= res.meta.total_pages} onClick={() => setPage(page + 1)}>Next</button>
              </nav>
            )}
          </>
        )}
      </section>
      <CtaBanner />
    </>
  );
}
