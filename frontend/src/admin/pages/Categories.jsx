import ResourcePage from '../ResourcePage';
import { adminApi } from '../../services';
export default function Categories() {
  return <ResourcePage title="Categories" singular="category" api={adminApi.categories} intro="Used to filter projects on the public site."
    fields={[{ k: 'name', label: 'Name', required: true }, { k: 'display_order', label: 'Display order', type: 'number', default: 0 }]}
    columns={[{ k: 'name', label: 'Name' }, { k: 'slug', label: 'Slug' }, { k: 'display_order', label: 'Order' }]} />;
}
