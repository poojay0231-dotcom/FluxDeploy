import { NavLink, Route, Routes } from 'react-router-dom';
import { Activity, Boxes, ChevronDown, ClipboardList, FileClock, FileText, LayoutDashboard, LogOut, Menu, Rocket, Settings, Shield, Users, Workflow, X } from 'lucide-react';
import { useState } from 'react';
import DashboardPage from '../pages/DashboardPage';
import ProjectsPage from '../pages/ProjectsPage';
import EnvironmentsPage from '../pages/EnvironmentsPage';
import ReleasesPage from '../pages/ReleasesPage';
import DeploymentsPage from '../pages/DeploymentsPage';
import ApprovalsPage from '../pages/ApprovalsPage';
import ProcessesPage from '../pages/ProcessesPage';
import PlaceholderPage from '../pages/PlaceholderPage';
import { useAuth } from '../context/AuthContext';

const sections = [
  ['OVERVIEW', [['Dashboard', '/dashboard', LayoutDashboard], ['Activity', '/activity', Activity]]],
  ['PROJECTS', [['All Projects', '/projects', Boxes], ['Project Groups', '/project-groups', Boxes], ['Project Templates', '/project-templates', Workflow]]],
  ['RELEASE MANAGEMENT', [['Releases', '/releases', Rocket], ['Deployments', '/deployments', Activity], ['Environments', '/environments', Boxes], ['Deployment Processes', '/processes', Workflow], ['Approvals', '/approvals', Shield]]],
  ['OPERATIONS', [['Tasks', '/tasks', ClipboardList], ['Runbooks', '/runbooks', FileText], ['Deployment Targets', '/targets', Boxes], ['Infrastructure', '/infrastructure', Boxes]]],
  ['CONFIGURATION', [['Variables', '/variables', Settings], ['Library', '/library', Boxes], ['Tenants', '/tenants', Users], ['Policies', '/policies', Shield]]],
  ['ADMINISTRATION', [['Users', '/users', Users], ['Teams', '/teams', Users], ['Permissions', '/permissions', Shield], ['Audit Logs', '/audit', FileClock], ['Settings', '/settings', Settings]]]
];

export default function AppShell() {
  const { user, organization, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="app-shell">
      {mobileNavOpen && <button className="app-nav-backdrop" aria-label="Close application navigation" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand"><div className="brand-mark"><Rocket size={20} /></div><strong>ReleasePilot</strong></div>
        <nav>
          {sections.map(([title, links]) => (
            <div className="nav-section" key={title}>
              <div className="nav-title">{title}</div>
              {links.map(([label, path, Icon]) => (
                <NavLink key={path} to={path} onClick={() => setMobileNavOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <Icon size={17} /><span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button className="sidebar-profile" onClick={logout}>
          <span className="avatar">{user?.name?.charAt(0) || 'U'}</span>
          <span className="profile-copy"><strong>{user?.name}</strong><small>{user?.role}</small></span>
          <LogOut size={15} />
        </button>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button className="mobile-nav-toggle" aria-label={mobileNavOpen ? 'Close application navigation' : 'Open application navigation'} onClick={() => setMobileNavOpen(!mobileNavOpen)}>
            {mobileNavOpen ? <X size={19}/> : <Menu size={19}/>}
          </button>
          <div className="org-switcher">{organization?.name || 'Organization'} <ChevronDown size={14} /></div>
          <div className="top-actions"><span className="environment-pill">SIMULATION</span></div>
        </header>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/activity" element={<PlaceholderPage title="Activity" />} />
          <Route path="/projects/*" element={<ProjectsPage />} />
          <Route path="/project-groups" element={<PlaceholderPage title="Project Groups" />} />
          <Route path="/project-templates" element={<PlaceholderPage title="Project Templates" />} />
          <Route path="/releases" element={<ReleasesPage />} />
          <Route path="/deployments" element={<DeploymentsPage />} />
          <Route path="/environments" element={<EnvironmentsPage />} />
          <Route path="/processes" element={<ProcessesPage />} />
          <Route path="/approvals" element={<ApprovalsPage />} />
          <Route path="/users" element={<PlaceholderPage title="Users" />} />
          <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
          <Route path="/tasks" element={<PlaceholderPage title="Tasks" />} />
          <Route path="/tasks/:id" element={<PlaceholderPage title="Task details" />} />
          <Route path="/runbooks" element={<PlaceholderPage title="Runbooks" />} />
          <Route path="/targets" element={<PlaceholderPage title="Deployment Targets" />} />
          <Route path="/infrastructure" element={<PlaceholderPage title="Infrastructure" />} />
          <Route path="/variables" element={<PlaceholderPage title="Variables" />} />
          <Route path="/library" element={<PlaceholderPage title="Library" />} />
          <Route path="/tenants" element={<PlaceholderPage title="Tenants" />} />
          <Route path="/policies" element={<PlaceholderPage title="Policies" />} />
          <Route path="/teams" element={<PlaceholderPage title="Teams" />} />
          <Route path="/permissions" element={<PlaceholderPage title="Permissions" />} />
          <Route path="/audit" element={<PlaceholderPage title="Audit Logs" />} />
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Routes>
      </div>
    </div>
  );
}
