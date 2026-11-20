import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, Tags, Cpu, Briefcase, Layers, Inbox, Settings, LogOut, Menu, X, Sun, Moon, ExternalLink, ListChecks } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['projects', 'Projects', FolderKanban], ['categories', 'Categories', Tags],
  ['technologies', 'Technologies', Cpu], ['skills', 'Skills', ListChecks], ['experience', 'Experience', Briefcase],
  ['services', 'Services', Layers], ['messages', 'Messages', Inbox], ['settings', 'Settings & About', Settings],
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { admin, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const nav = useNavigate();
  const item = ({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-fg/5 hover:text-fg'}`;

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5 font-display text-lg font-semibold">Admin</div>
      <nav aria-label="Admin" className="flex-1 space-y-1 px-3">
        {NAV.map(([to, label, Icon]) => (
          <NavLink key={to} to={`/admin/${to}`} className={item} onClick={() => setOpen(false)}><Icon className="h-4 w-4" />{label}</NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-line p-3">
        <a href="/" target="_blank" rel="noreferrer" className={item({ isActive: false })}><ExternalLink className="h-4 w-4" />View site</a>
        <button onClick={toggle} className={`${item({ isActive: false })} w-full`}>{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}Theme</button>
        <button onClick={async () => { await logout(); nav('/admin/login'); }} className={`${item({ isActive: false })} w-full`}><LogOut className="h-4 w-4" />Log out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-surface lg:block">{Sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-surface">{Sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/80 px-4 backdrop-blur lg:px-8">
        <button className="btn-ghost !px-2.5 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}</button>
        <p className="ml-auto text-sm text-muted">{admin?.name}</p>
      </header>
      <main className="p-4 lg:p-8"><Outlet /></main>
    </div>
  );
}
