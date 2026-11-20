import { FolderKanban, CheckCircle2, FileEdit, Star, Inbox, MailOpen } from 'lucide-react';
import useFetch from '../../hooks/useFetch';
import { adminApi } from '../../services';
import Seo from '../../components/Seo';

const CARDS = [
  ['projects_total', 'Total projects', FolderKanban], ['projects_published', 'Published', CheckCircle2], ['projects_draft', 'Drafts', FileEdit],
  ['projects_featured', 'Featured', Star], ['messages_total', 'Messages', Inbox], ['messages_unread', 'Unread', MailOpen],
];

export default function Dashboard() {
  const { data, loading, error } = useFetch(() => adminApi.stats(), []);
  return (
    <div className="space-y-8">
      <Seo title="Dashboard" noindex />
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {CARDS.map(([k, label, Icon]) => (
          <div key={k} className="card p-5">
            <Icon className="h-5 w-5 text-accent" />
            {loading ? <div className="skeleton mt-3 h-8 w-12" /> : <p className="mt-3 font-display text-3xl font-semibold">{data?.[k] ?? 0}</p>}
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>
      <section className="card p-5">
        <h2 className="mb-4 font-semibold">Recent activity</h2>
        {loading ? <div className="skeleton h-16" /> : !data?.recent_activity?.length ? <p className="text-sm text-muted">No activity yet.</p> : (
          <ul className="divide-y divide-line text-sm">
            {data.recent_activity.map((a) => (
              <li key={a.id} className="flex justify-between gap-4 py-2">
                <span><span className="capitalize">{a.action}</span> · {a.entity}{a.details ? ` — ${a.details}` : ''}</span>
                <time className="shrink-0 text-muted">{new Date(a.created_at.replace(' ', 'T')).toLocaleString()}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
