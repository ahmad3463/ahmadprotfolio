import ResourcePage, { PROF } from '../ResourcePage';
import useFetch from '../../hooks/useFetch';
import { adminApi } from '../../services';
export default function Technologies() {
  const cats = useFetch(() => adminApi.skillCategories.list(), []);
  const lookups = { cats: (cats.data || []).map((c) => ({ value: c.id, label: c.name })) };
  return <ResourcePage title="Technologies" singular="technology" api={adminApi.technologies} lookups={lookups}
    intro="Shown in the tech stack, skills page, services and projects."
    fields={[
      { k: 'name', label: 'Name', required: true },
      { k: 'skill_category_id', label: 'Category', type: 'select', lookup: 'cats' },
      { k: 'proficiency', label: 'Proficiency', type: 'select', options: PROF, help: 'Leave empty to hide the label.' },
      { k: 'icon', label: 'Logo / icon', type: 'image' },
      { k: 'show_in_stack', label: 'Home page stack', type: 'check', checkLabel: 'Show on home page', default: true },
      { k: 'display_order', label: 'Display order', type: 'number', default: 0 }]}
    columns={[{ k: 'name', label: 'Name' }, { k: 'category_name', label: 'Category' }, { label: 'Level', render: (r) => PROF.find((p) => p.value === r.proficiency)?.label || '—' }, { k: 'display_order', label: 'Order' }]} />;
}
