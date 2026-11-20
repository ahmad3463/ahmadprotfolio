import Seo from '../components/Seo';
import { CtaBanner, Empty, ErrorBox, PageHeader, Reveal } from '../components/ui';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services';
import { LEVELS } from '../utils/format';

export default function Skills() {
  const cats = useFetch(() => publicApi.list('skill-categories'), []);
  const tech = useFetch(() => publicApi.list('technologies'), []);
  const skills = useFetch(() => publicApi.list('skills'), []);
  const loading = cats.loading || tech.loading || skills.loading;
  const error = cats.error || tech.error || skills.error;
  const groups = (cats.data || []).map((c) => ({
    ...c,
    items: [...(tech.data || []).filter((t) => t.skill_category_id === c.id), ...(skills.data || []).filter((s) => s.skill_category_id === c.id)],
  })).filter((g) => g.items.length);
  return (
    <>
      <Seo title="Skills" description="Technical skills across frontend, backend, databases and tools." />
      <PageHeader title="Skills" intro="Technologies and areas I work with." />
      <section className="container-page py-10">
        {error ? <ErrorBox message={error} /> : loading ? <div className="skeleton h-48" /> : !groups.length ? <Empty text="No skills added yet." /> : (
          <div className="grid gap-6 md:grid-cols-2">
            {groups.map((g, i) => (
              <Reveal key={g.id} delay={(i % 2) * 0.05} className="card p-6">
                <h2 className="text-lg font-semibold">{g.name}</h2>
                <ul className="mt-4 space-y-2.5">
                  {g.items.map((it) => (
                    <li key={`${it.slug ? 't' : 's'}${it.id}`} className="flex items-center justify-between gap-3 text-sm">
                      <span>{it.name}</span>
                      {it.proficiency && <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{LEVELS[it.proficiency]}</span>}
                    </li>))}
                </ul>
              </Reveal>))}
          </div>
        )}
      </section>
      <CtaBanner />
    </>
  );
}
