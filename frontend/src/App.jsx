import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import { AdminRoot, RequireAuth } from './admin/AdminRoot';

const page = (p) => lazy(() => import(`./pages/${p}.jsx`));
const admin = (p) => lazy(() => import(`./admin/pages/${p}.jsx`));
const [Home, About, Services, Projects, ProjectDetail, Experience, Skills, Contact, NotFound] =
  ['Home', 'About', 'Services', 'Projects', 'ProjectDetail', 'Experience', 'Skills', 'Contact', 'NotFound'].map(page);
const [Login, Dashboard, ProjectForm, AProjects, ACategories, ATechnologies, ASkills, AExperience, AServices, AMessages, ASettings] =
  ['Login', 'Dashboard', 'ProjectForm', 'Projects', 'Categories', 'Technologies', 'Skills', 'Experience', 'Services', 'Messages', 'Settings'].map(admin);

export default function App() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-muted">Loading…</div>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:slug" element={<ProjectDetail />} />
          <Route path="experience" element={<Experience />} />
          <Route path="skills" element={<Skills />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin" element={<AdminRoot />}>
          <Route path="login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="projects" element={<AProjects />} />
              <Route path="projects/:id" element={<ProjectForm />} />
              <Route path="categories" element={<ACategories />} />
              <Route path="technologies" element={<ATechnologies />} />
              <Route path="skills" element={<ASkills />} />
              <Route path="experience" element={<AExperience />} />
              <Route path="services" element={<AServices />} />
              <Route path="messages" element={<AMessages />} />
              <Route path="settings" element={<ASettings />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
