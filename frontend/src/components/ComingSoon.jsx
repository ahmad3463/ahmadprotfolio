import Seo from './Seo';
export default function ComingSoon({ title, admin }) {
  return (
    <section className={admin ? '' : 'container-page py-24'}>
      <Seo title={title} noindex={admin} />
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-3 text-muted">This screen is built in a later phase.</p>
    </section>
  );
}
