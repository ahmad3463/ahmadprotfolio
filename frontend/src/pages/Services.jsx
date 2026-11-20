import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Seo from '../components/Seo';
import { Chip, CtaBanner, Empty, ErrorBox, PageHeader, Reveal } from '../components/ui';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services';
import { iconFor } from '../utils/icons';

export default function Services() {
  const svc = useFetch(() => publicApi.list('services'), []);
  const tech = useFetch(() => publicApi.list('technologies'), []);
  const names = Object.fromEntries((tech.data || []).map((t) => [t.id, t.name]));
  return (
    <>
      <Seo title="Services" description="Full-stack web development, PHP backends, React frontends, REST APIs, databases and admin dashboards." />
      <PageHeader title="Services" intro="What I can build for you." />
      <section className="container-page py-10">
        {svc.error ? <ErrorBox message={svc.error} onRetry={svc.reload} /> : svc.loading ? <div className="skeleton h-48" /> : !svc.data?.length ? <Empty text="No services listed yet." /> : (
          <div className="grid gap-6 md:grid-cols-2">
            {svc.data.map((x, i) => { const Icon = iconFor(x.icon); return (
              <Reveal key={x.id} delay={(i % 2) * 0.05} className="card flex flex-col p-6">
                <Icon className="h-6 w-6 text-accent" />
                <h2 className="mt-4 text-xl font-semibold">{x.title}</h2>
                <p className="mt-2 flex-1 text-muted">{x.description}</p>
                {x.technology_ids?.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{x.technology_ids.map((id) => names[id] && <Chip key={id}>{names[id]}</Chip>)}</div>}
                <div className="mt-6 flex items-center justify-between">
                  {x.starting_price ? <p className="text-sm">Starting at <span className="font-semibold">{x.starting_price}</span></p> : <span />}
                  <Link to="/contact" className="btn-ghost">Discuss this <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </Reveal>); })}
          </div>
        )}
      </section>
      <CtaBanner title="Not sure what you need?" text="Tell me about your idea and I’ll suggest a practical approach." />
    </>
  );
}
