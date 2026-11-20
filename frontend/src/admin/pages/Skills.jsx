import ResourcePage, { PROF } from '../ResourcePage';
import useFetch from '../../hooks/useFetch';
import { adminApi } from '../../services';
export default function Skills() {
  const cats = useFetch(() => adminApi.skillCategories.list(), []);
  const lookups = { cats: (cats.data || []).map((c) => ({ value: c.id, label: c.name })) };
  return (
    <div className="space-y-12">
      <ResourcePage title="Skills" singular="skill" api={adminApi.skills} lookups={lookups} intro="Extra skills that aren’t a specific technology (e.g. Database Design). Technologies also appear on the Skills page."
        fields={[{ k: 'name', label: 'Name', required: true }, { k: 'skill_category_id', label: 'Category', type: 'select', lookup: 'cats', required: true },
          { k: 'proficiency', label: 'Proficiency', type: 'select', options: PROF, required: true, default: 'working' }, { k: 'display_order', label: 'Display order', type: 'number', default: 0 }]}
        columns={[{ k: 'name', label: 'Skill' }, { k: 'category_name', label: 'Category' }, { label: 'Level', render: (r) => PROF.find((p) => p.value === r.proficiency)?.label }, { k: 'display_order', label: 'Order' }]} />
      <ResourcePage bare title="Skill categories" singular="category" api={adminApi.skillCategories} onChange={cats.reload}
        fields={[{ k: 'name', label: 'Name', required: true }, { k: 'display_order', label: 'Display order', type: 'number', default: 0 }]}
        columns={[{ k: 'name', label: 'Name' }, { k: 'display_order', label: 'Order' }]} />
    </div>
  );
}
