import ResourcePage from '../ResourcePage';
import { adminApi } from '../../services';
import { monthYear } from '../../utils/format';
export default function Experience() {
  return <ResourcePage title="Experience" singular="position" api={adminApi.experience}
    fields={[
      { k: 'job_title', label: 'Job title', required: true }, { k: 'company', label: 'Company', required: true },
      { k: 'start_date', label: 'Start date', type: 'date', required: true }, { k: 'end_date', label: 'End date', type: 'date' },
      { k: 'is_current', label: 'Current position', type: 'check', checkLabel: 'I currently work here' },
      { k: 'description', label: 'Description', type: 'textarea' }, { k: 'responsibilities', label: 'Responsibilities', type: 'list' },
      { k: 'display_order', label: 'Display order', type: 'number', default: 0 }]}
    columns={[{ k: 'job_title', label: 'Title' }, { k: 'company', label: 'Company' },
      { label: 'Period', render: (r) => `${monthYear(r.start_date)} – ${r.is_current ? 'Present' : monthYear(r.end_date)}` }]} />;
}
