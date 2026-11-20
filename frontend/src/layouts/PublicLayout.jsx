import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Github, Linkedin, Menu, Moon, Sun, X, Briefcase } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useSettings } from '../context/SettingsContext';
import { assetUrl } from '../services/api';

const NAV = [['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/projects', 'Projects'], ['/experience', 'Experience'], ['/skills', 'Skills'], ['/contact', 'Contact']];
const link = ({ isActive }) => `rounded-md px-3 py-2 text-sm transition ${isActive ? 'text-fg' : 'text-muted hover:text-fg'}`;

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { settings: s } = useSettings();
  const socials = [[s.github_url, Github, 'GitHub'], [s.linkedin_url, Linkedin, 'LinkedIn'], [s.upwork_url, Briefcase, 'Upwork']].filter(([u]) => u);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg">Skip to content</a>
      <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
            {s.logo ? <img src={assetUrl(s.logo)} alt={s.owner_name || 'Home'} className="h-7" /> : (s.owner_name || 'Muhammad Ahmad')}
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={link}>{label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggle} aria-label="Toggle theme" className="btn-ghost !px-2.5">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <Link to="/contact" className="btn-primary hidden sm:inline-flex">Hire me</Link>
            <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="btn-ghost !px-2.5 lg:hidden">{open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</button>
          </div>
        </div>
        {open && (
          <nav aria-label="Mobile" className="container-page flex flex-col border-t border-line py-2 lg:hidden">
            {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={link} onClick={() => setOpen(false)}>{label}</NavLink>)}
          </nav>
        )}
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="border-t border-line py-10">
        <div className="container-page flex flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {s.owner_name || 'Muhammad Ahmad'}. {s.location}</p>
          <div className="flex items-center gap-4">
            {socials.map(([u, Icon, name]) => <a key={name} href={u} target="_blank" rel="noopener noreferrer" aria-label={name} className="hover:text-fg"><Icon className="h-5 w-5" /></a>)}
          </div>
        </div>
      </footer>
    </div>
  );
}
