import ResourcePage from '../ResourcePage';
import useFetch from '../../hooks/useFetch';
import { adminApi } from '../../services';
export default function Services() {
  const tech = useFetch(() => adminApi.technologies.list(), []);
  const lookups = { tech: (tech.data || []).map((t) => ({ value: t.id, label: t.name })) };
  return <ResourcePage title="Services" singular="service" api={adminApi.services} lookups={lookups}
    fields={[
      { k: 'title', label: 'Title', required: true }, { k: 'description', label: 'Description', type: 'textarea', required: true },
      { k: 'icon', label: 'Icon', type: 'icon' }, { k: 'technology_ids', label: 'Technologies', type: 'multi', lookup: 'tech' },
      { k: 'starting_price', label: 'Starting price', help: 'Leave empty to hide the price (e.g. “$25/hr”).' },
      { k: 'is_active', label: 'Status', type: 'check', checkLabel: 'Active (visible on site)', default: true },
      { k: 'display_order', label: 'Display order', type: 'number', default: 0 }]}
    columns={[{ k: 'title', label: 'Title' }, { k: 'starting_price', label: 'Price' }, { label: 'Status', render: (r) => (r.is_active ? 'Active' : 'Hidden') }, { k: 'display_order', label: 'Order' }]} />;
}
