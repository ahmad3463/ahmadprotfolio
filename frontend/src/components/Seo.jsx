
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { assetUrl } from '../services/api';

const upsert = (sel, attrs) => {
  let el = document.head.querySelector(sel);

  if (!el) {
    el = document.createElement(
      sel.startsWith('link') ? 'link' : 'meta'
    );
    document.head.appendChild(el);
  }

  Object.entries(attrs).forEach(([k, v]) => {
    el.setAttribute(k, v);
  });
};

/** Per-page SEO: title, description, Open Graph, canonical. */
export default function Seo({ title, description, image, noindex }) {
  const { settings } = useSettings();
  const { pathname } = useLocation();

  useEffect(() => {
    // Safe fallback while settings are loading
    const safeSettings = settings || {};

    const site =
      safeSettings.site_title ||
      'Muhammad Ahmad | Full-Stack Web Developer';

    const full = title
      ? `${title} | ${safeSettings.owner_name || 'Muhammad Ahmad'}`
      : site;

    const desc =
      description || safeSettings.site_description || '';

    const base = (
      safeSettings.website_url ||
      import.meta.env.VITE_SITE_URL ||
      window.location.origin
    ).replace(/\/$/, '');

    const img = image
      ? assetUrl(image)
      : safeSettings.profile_image
        ? assetUrl(safeSettings.profile_image)
        : '';

    document.title = full;

    if (safeSettings.favicon) {
      upsert('link[rel="icon"]', {
        rel: 'icon',
        href: assetUrl(safeSettings.favicon),
      });
    }

    upsert('meta[name="description"]', {
      name: 'description',
      content: desc,
    });

    upsert('meta[name="robots"]', {
      name: 'robots',
      content: noindex ? 'noindex,nofollow' : 'index,follow',
    });

    upsert('link[rel="canonical"]', {
      rel: 'canonical',
      href: base + pathname,
    });

    [
      ['og:title', full],
      ['og:description', desc],
      ['og:type', 'website'],
      ['og:url', base + pathname],
      ...(img ? [['og:image', base + img]] : []),
    ].forEach(([p, c]) => {
      upsert(`meta[property="${p}"]`, {
        property: p,
        content: c,
      });
    });
  }, [title, description, image, noindex, settings, pathname]);

  return null;
}
