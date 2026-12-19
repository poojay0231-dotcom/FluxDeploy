import { Link } from 'react-router-dom';
import { Rocket } from 'lucide-react';

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer-inner">
        <div className="footer-brand-block">
          <Link className="public-brand" to="/"><span className="public-brand-mark"><Rocket size={18}/></span><span>ReleasePilot</span></Link>
          <p>Software delivery. Under control.</p>
        </div>
        <div className="footer-column"><strong>Product</strong><Link to="/platform">Platform</Link><Link to="/pricing">Pricing</Link><Link to="/integrations">Integrations</Link></div>
        <div className="footer-column"><strong>Solutions</strong><Link to="/solutions/devops-teams">DevOps teams</Link><Link to="/solutions/platform-engineering">Platform engineering</Link><Link to="/solutions/enterprise">Enterprise</Link></div>
        <div className="footer-column"><strong>Resources</strong><Link to="/documentation">Documentation</Link><Link to="/resources">Guides</Link><Link to="/contact">Contact</Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 ReleasePilot</span><span>Deployment execution is simulated in this assessment MVP.</span></div>
    </footer>
  );
}
