import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
export default function NotFound() {
  return (
    <section className="container-page py-32 text-center">
      <Seo title="Page not found" noindex />
      <p className="font-display text-6xl font-semibold">404</p>
      <p className="mt-3 text-muted">That page doesn’t exist.</p>
      <Link to="/" className="btn-primary mt-8">Back home</Link>
    </section>
  );
}
