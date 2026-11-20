import Seo from '../components/Seo';
import { CtaBanner, Empty, ErrorBox, PageHeader, Reveal } from '../components/ui';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services';
import { monthYear } from '../utils/format';

export default function Experience() {
  const { data, loading, error, reload } = useFetch(() => publicApi.list('experience'), []);
  return (
    <>
      <Seo title="Experience" description="Professional experience as a software developer." />
      <PageHeader title="Experience" intro="Where I’ve worked and what I’ve done." />
      <section className="container-page max-w-3xl py-10">
        {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <div className="skeleton h-48" /> : !data?.length ? <Empty text="No experience added yet." /> : (
          <ol className="relative space-y-10 border-l border-line pl-8">
            {data.map((e) => (
              <Reveal key={e.id} className="relative">
                <span className={`absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-bg ${e.is_current ? 'bg-accent' : 'bg-muted'}`} aria-hidden="true" />
                <p className="text-sm text-muted">{monthYear(e.start_date)} – {e.is_current ? 'Present' : monthYear(e.end_date)}</p>
                <h2 className="mt-1 text-xl font-semibold">{e.job_title}</h2>
                <p className="text-accent">{e.company}</p>
                {e.description && <p className="mt-3 text-muted">{e.description}</p>}
                {e.responsibilities?.length > 0 && <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted marker:text-accent">{e.responsibilities.map((r, i) => <li key={i}>{r}</li>)}</ul>}
              </Reveal>))}
          </ol>
        )}
      </section>
      <CtaBanner />
    </>
  );
}
