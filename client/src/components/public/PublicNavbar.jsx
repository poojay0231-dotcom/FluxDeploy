import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Menu, Rocket, X } from 'lucide-react';

const groups = {
  Platform: [['Overview', '/platform'], ['Release management', '/platform#release-management'], ['Deployment orchestration', '/platform#deployment-orchestration'], ['Approvals', '/platform#approval-workflows']],
  Solutions: [['DevOps teams', '/solutions/devops-teams'], ['Platform engineering', '/solutions/platform-engineering'], ['Enterprise', '/solutions/enterprise']],
  Resources: [['Documentation', '/documentation'], ['Guides', '/resources'], ['Blog', '/blog']]
};

export default function PublicNavbar() {
  const [open, setOpen] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMenus() {
    setOpen('');
    setMobileOpen(false);
  }

  return (
    <header className="public-nav">
      <div className="public-nav-inner">
        <Link className="public-brand" to="/" onClick={closeMenus}>
          <span className="public-brand-mark"><Rocket size={19} /></span>
          <span>ReleasePilot</span>
        </Link>
        <button className="mobile-menu-toggle" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`public-nav-links ${mobileOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {Object.entries(groups).map(([label, links]) => (
            <div className="public-nav-group" key={label}>
              <button className="public-nav-trigger" aria-expanded={open === label} onClick={() => setOpen(open === label ? '' : label)}>
                {label}<ChevronDown size={14} />
              </button>
              {open === label && <div className="public-dropdown">
                {links.map(([text, href]) => <Link key={href} to={href} onClick={closeMenus}>{text}</Link>)}
              </div>}
            </div>
          ))}
          <Link to="/pricing" onClick={closeMenus}>Pricing</Link>
          <Link to="/integrations" onClick={closeMenus}>Integrations</Link>
          <Link className="mobile-link" to="/contact" onClick={closeMenus}>Contact</Link>
          <div className="mobile-auth-links"><Link to="/login" onClick={closeMenus}>Sign in</Link><Link className="button button-primary" to="/register" onClick={closeMenus}>Get started</Link></div>
        </nav>
        <div className="public-nav-actions">
          <Link to="/login">Sign in</Link>
          <Link className="button button-primary" to="/register">Get started</Link>
        </div>
      </div>
      {mobileOpen && <button className="nav-scrim" aria-label="Close navigation" onClick={closeMenus} />}
    </header>
  );
}
