import { Layers, Server, Code2, Plug, Database, LayoutDashboard, Briefcase, Wrench, Globe, Cpu, Shield, Smartphone } from 'lucide-react';
// Icon names an admin can pick for a service (stored as text in the database).
export const ICONS = { Layers, Server, Code2, Plug, Database, LayoutDashboard, Briefcase, Wrench, Globe, Cpu, Shield, Smartphone };
export const iconFor = (name) => ICONS[name] || Code2;
