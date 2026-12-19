import { lazy, Suspense, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Check, CircleHelp, GitBranch, Layers3, ShieldCheck, Workflow } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { Eyebrow, FAQSection, FeatureRows, VisualList } from '../../components/public/PublicBlocks';
import Reveal from '../../components/public/Reveal';

const CloudArchitecture = lazy(() => import('../../components/public/CloudArchitecture'));
const ProductPreview = lazy(() => import('../../components/public/ProductPreview'));

const platformFeatures = [
  { id: 'release-management', eyebrow: 'Versioned changes', title: 'Release management', description: 'Create releases with version, notes and an immutable snapshot of the deployment process used to prepare them.', points: ['Track draft and ready states','Keep process history with each release','Review deployment history by version'], visual: <VisualList title="Release 2.4.0" rows={['Process snapshot v6','Readiness evaluation passed','Promoted to staging']}/> },
  { id: 'deployment-orchestration', eyebrow: 'Repeatable execution', title: 'Deployment orchestration', description: 'Build ordered process steps and let the backend record each step, output and final task result. Execution is simulated in this MVP.', points: ['Sequential execution steps','Persisted status and task logs','Controlled failure simulation for testing'], visual: <VisualList title="Deployment task" rows={['Validate configuration','Run automated checks','Simulate deployment','Verify health']}/> },
  { id: 'environment-management', eyebrow: 'Clear destinations', title: 'Environment management', description: 'Organize deployment destinations with environment types, health states and approval requirements.', points: ['Development through production','Environment-level approval rules','Environment history through deployments'], visual: <VisualList title="Lifecycle" rows={['Development','Testing','Staging','Production']}/> },
  { id: 'deployment-readiness', eyebrow: 'Explainable checks', title: 'Deployment readiness', description: 'Evaluate environment and release checks before a deployment request. Mandatory failures block execution regardless of the risk score.', points: ['Timestamped check results','Separate blockers from risk score','Persisted readiness evaluation'], visual: <VisualList title="Readiness checks" rows={['Environment health','Release state','Automated test status','Critical incidents']}/> },
  { id: 'approval-workflows', eyebrow: 'Governed changes', title: 'Approval workflows', description: 'Route production deployments through a reviewer decision with a reason and immutable history.', points: ['Approval queue','Self-approval restrictions','Revalidate before execution'], visual: <VisualList title="Approval request" rows={['Requester context','Readiness summary','Reviewer decision']}/> },
  { id: 'configuration-management', eyebrow: 'Configuration', title: 'Configuration management', description: 'ReleasePilot is designed to keep configuration close to project and environment context. Secret storage and variable management are not yet enabled in this MVP.', points: ['Configuration management is planned','Secret encryption is required before storage','No secret values are shown in this preview'], visual: <VisualList title="Configuration scope" rows={['Project-level values — planned','Environment overrides — planned','Secret handling — not enabled']}/> },
  { id: 'runbooks', eyebrow: 'Operational workflows', title: 'Runbooks', description: 'Repeatable operational procedures are part of the platform roadmap. This version does not claim that runbook execution is available.', points: ['Procedure authoring — planned','Execution history — planned','Role restrictions — planned'], visual: <VisualList title="Runbook capability" rows={['Procedure templates — planned','Safe simulated actions — planned','Execution records — planned']}/> },
  { id: 'deployment-history', eyebrow: 'Traceability', title: 'Deployment history', description: 'Review deployments and inspect persisted task and step results to understand what happened.', points: ['Project and environment context','Step status and output','Success, failure and cancellation states'], visual: <VisualList title="History record" rows={['Release 2.4.0','Production','Completed','Audit event recorded']}/> },
  { id: 'audit-logging', eyebrow: 'Accountability', title: 'Audit logging', description: 'Capture important release and deployment actions as organization-scoped audit records. Read-only audit browsing is being expanded.', points: ['Project and release events','Approval decisions','Deployment outcomes'], visual: <VisualList title="Audit trail" rows={['Release created','Production requested','Approval granted','Task completed']}/> }
];

const solutionPages = {
  '/solutions/devops-teams': { title: 'Release workflows for DevOps teams', description: 'Give delivery teams one repeatable way to prepare, review and track deployments without hiding the details that matter.', outcomes: ['Standardize the sequence of deployment steps','Keep readiness and approvals attached to a deployment request','Review task execution records after each simulated run'] },
  '/solutions/platform-engineering': { title: 'A consistent release foundation for platform engineering', description: 'Create shared patterns for project delivery while retaining environment-specific controls and team-level ownership.', outcomes: ['Define common process versions','Model environments and approval requirements','Give teams a clear path to extend delivery practices'] },
  '/solutions/software-development-teams': { title: 'Release coordination for software development teams', description: 'Help developers prepare versioned releases, understand deployment readiness and follow the progress of a change through its target environment.', outcomes: ['Keep release notes and process snapshots together','Understand required checks before requesting a deployment','Inspect persisted execution results and history'] },
  '/solutions/enterprise': { title: 'Release visibility for enterprise organizations', description: 'Make release governance easier to follow by connecting version details, environment approvals and execution history.', outcomes: ['Keep change decisions traceable','Separate review from deployment request ownership','Build a foundation for organization-wide policy'] },
  '/solutions': { title: 'One release workflow, shaped around your team', description: 'ReleasePilot helps development, operations and platform teams coordinate software changes with a consistent and reviewable process.', outcomes: ['Development teams can prepare versioned releases','Operations teams can review deployment context','Platform teams can standardize the workflow'] }
};

const integrations = [
  ['Source control', [['GitHub','Planned'],['GitLab','Planned'],['Bitbucket','Planned']]],
  ['CI/CD', [['Jenkins','Planned'],['GitHub Actions','Planned'],['GitLab CI','Planned']]],
  ['Cloud and infrastructure', [['AWS','Planned'],['Microsoft Azure','Planned'],['Kubernetes','Planned']]],
  ['Monitoring', [['Grafana','Planned'],['Datadog','Planned'],['Sentry','Planned']]]
];

const solutionFaqs = [
  ['Are CI/CD integrations active?', 'Not in this assessment MVP. The integrations listed are planned and are not represented as connected or functional.'],
  ['Does ReleasePilot execute infrastructure changes?', 'No. The current backend runs a safe simulation and persists task state; it does not provision infrastructure.'],
  ['Can an organization configure approvals?', 'Production environment approval is currently enforced. Flexible policy configuration is a planned extension.']
];

export function PlatformPage() {
  usePageMeta('Platform | ReleasePilot', 'Explore ReleasePilot release management, deployment orchestration, readiness and approvals.');
  return <main className="public-content-page"><section className="inner-hero"><Eyebrow>ReleasePilot platform</Eyebrow><h1>A connected view of software delivery</h1><p>Prepare releases, coordinate deployment steps and preserve the context behind every environment change.</p><div className="hero-actions"><Link className="button button-primary" to="/register">Get started <ArrowRight size={16}/></Link><Link className="button button-outline" to="/contact">Contact us</Link></div></section>
    <Reveal><section className="section architecture-section"><Suspense fallback={<div className="architecture-loading">Loading deployment architecture…</div>}><CloudArchitecture/></Suspense></section></Reveal>
    <Reveal><div className="platform-preview-wrap"><Suspense fallback={<div className="preview-loading">Loading sample deployment preview…</div>}><ProductPreview/></Suspense></div></Reveal>
    <FeatureRows items={platformFeatures}/><FAQSection items={solutionFaqs}/></main>;
}

export function SolutionsPage() {
  const { pathname } = useLocation();
  const content = pathname === '/customers'
    ? {
      title: 'Useful release workflows for teams at every stage',
      description: 'Explore how different engineering roles can use a shared release process. These are product use cases, not customer endorsements or case studies.',
      outcomes: ['DevOps teams can standardize execution steps','Platform engineers can establish reusable delivery patterns','Development teams can prepare and review versioned changes']
    }
    : solutionPages[pathname] || solutionPages['/solutions'];
  usePageMeta(`${content.title} | ReleasePilot`, content.description);
  return <main className="public-content-page"><section className="inner-hero"><Eyebrow>Solutions</Eyebrow><h1>{content.title}</h1><p>{content.description}</p><div className="hero-actions"><Link className="button button-primary" to="/register">Get started <ArrowRight size={16}/></Link><Link className="button button-outline" to="/platform">Explore platform</Link></div></section>
    <Reveal><section className="section"><div className="solution-detail"><div><Eyebrow>How ReleasePilot helps</Eyebrow><h2>Make the release path visible to everyone involved.</h2><p>ReleasePilot provides a practical foundation for delivery coordination. Start with a process your team can inspect and improve.</p></div><div className="solution-outcomes">{content.outcomes.map((item) => <div key={item}><Check size={18}/>{item}</div>)}</div></div></section></Reveal>
    <Reveal><section className="section section-muted"><div className="section-heading"><Eyebrow>Delivery in context</Eyebrow><h2>Keep the important details together</h2></div><Suspense fallback={<div className="preview-loading">Loading sample deployment preview…</div>}><ProductPreview/></Suspense></section></Reveal><FAQSection items={solutionFaqs}/></main>;
}

export function DocumentationPage() {
  usePageMeta('Documentation | ReleasePilot', 'Set up ReleasePilot and explore the API and deployment workflow available in the MVP.');
  const endpoints = [
    ['Authentication', 'POST /api/auth/register · POST /api/auth/login · GET /api/auth/me'],
    ['Projects and environments', 'GET|POST /api/projects · GET|POST /api/environments'],
    ['Processes and releases', 'GET|PUT /api/projects/:projectId/process · GET|POST /api/releases'],
    ['Readiness and deployments', 'POST /api/releases/:id/readiness · POST /api/deployments'],
    ['Approvals and tasks', 'GET /api/approvals · POST /api/approvals/:id/decision · GET /api/tasks/:id'],
    ['Contact', 'POST /api/contact']
  ];
  return <main className="public-content-page"><section className="inner-hero"><Eyebrow>Documentation</Eyebrow><h1>Build your ReleasePilot workflow</h1><p>Documentation for the current MVP: getting started, the available API and how simulated deployments progress.</p></section>
    <section className="section docs-grid">
      <article id="getting-started"><h2>Getting started</h2><ol><li>Start MongoDB and configure `MONGODB_URI`.</li><li>Configure `JWT_SECRET` in the server environment.</li><li>Run the client and server workspaces.</li><li>Create an organization using the registration page.</li><li>Create a project, environment and deployment process.</li></ol></article>
      <article id="deployment-guides"><h2>Deployment workflow</h2><p>Create a release to capture its process snapshot, publish it, evaluate readiness, then request deployment. Production deployment requests wait for approval. The backend persists sequential simulated task state and logs.</p><p><strong>Simulation:</strong> ReleasePilot does not provision infrastructure.</p></article>
      <article id="api-reference"><h2>API reference</h2><div className="api-endpoint-list">{endpoints.map(([group, text]) => <div key={group}><strong>{group}</strong><code>{text}</code></div>)}</div></article>
      <article id="release-management"><h2>Release management guide</h2><p>Releases have a project, version, channel, notes and the deployment process snapshot present at creation time. Publish is allowed from draft state.</p></article>
      <article id="approval-workflows"><h2>Approval workflow guide</h2><p>Production environments require reviewer approval. Reviewers cannot approve their own requests unless they have the administrator role. Readiness is evaluated again before execution.</p></article>
      <article id="deployment-process"><h2>Deployment process guide</h2><p>Configure ordered steps, enable or disable them, and save a new immutable process version. New releases preserve the current process snapshot.</p></article>
    </section>
  </main>;
}

export function BlogPage() {
  usePageMeta('Blog | ReleasePilot', 'Product notes and release engineering articles from ReleasePilot.');
  return <main className="public-content-page"><section className="inner-hero"><Eyebrow>ReleasePilot blog</Eyebrow><h1>Ideas for more thoughtful software delivery</h1><p>Articles and product notes will appear here as they are published.</p></section><section className="section"><div className="blog-coming-soon"><Eyebrow>Coming soon</Eyebrow><h2>No articles have been published yet.</h2><p>In the meantime, explore the current workflow documentation and product capabilities.</p><Link className="button button-outline" to="/documentation">Read documentation <ArrowRight size={16}/></Link></div></section></main>;
}

export function PricingPage() {
  usePageMeta('Pricing | ReleasePilot', 'Compare ReleasePilot plan outlines. Commercial pricing is coming soon.');
  const [selectedPlan, setSelectedPlan] = useState('Team');
  const plans = [
    { name: 'Free', audience: 'Explore a simple release workflow', features: ['Limited projects','Basic deployment workflows','Limited environments','Deployment history'] },
    { name: 'Team', audience: 'Coordinate delivery across a team', features: ['Team collaboration','Approval workflows','Advanced policies','Analytics'], featured: true },
    { name: 'Enterprise', audience: 'Support organization-wide governance', features: ['Organization administration','Advanced access controls','Audit features','Custom integrations'] }
  ];
  return <main className="public-content-page"><section className="inner-hero"><Eyebrow>Pricing</Eyebrow><h1>Plans that grow with your delivery practice</h1><p>Start with the capabilities that matter to your team. Final prices and commercial terms are coming soon.</p></section><section className="section"><Reveal className="pricing-reveal"><div className="pricing-grid">{plans.map((plan) => <article className={`pricing-card ${plan.featured ? 'pricing-featured' : ''} ${selectedPlan === plan.name ? 'pricing-selected' : ''}`} key={plan.name}>{plan.featured && <span className="pricing-label">For growing teams</span>}<h2>{plan.name}</h2><p>{plan.audience}</p><div className="pricing-amount">Coming soon</div><button aria-pressed={selectedPlan === plan.name} className="pricing-select" onClick={() => setSelectedPlan(plan.name)} type="button">{selectedPlan === plan.name ? 'Selected plan' : `Select ${plan.name}`}</button><Link className={`button ${plan.featured ? 'button-primary' : 'button-outline'}`} to="/contact">Ask about {plan.name}</Link><ul>{plan.features.map((feature) => <li key={feature}><Check size={16}/>{feature}</li>)}</ul></article>)}</div><p aria-live="polite" className="pricing-selection-note">{selectedPlan} plan outline selected. Commercial terms are coming soon.</p></Reveal></section><section className="final-cta"><h2>Need help choosing?</h2><p>Tell us about your release workflow and we’ll help you explore the right fit.</p><Link to="/contact" className="button button-primary">Contact ReleasePilot</Link></section></main>;
}

export function IntegrationsPage() {
  usePageMeta('Integrations | ReleasePilot', 'See planned source control, CI/CD, infrastructure and monitoring integrations.');
  return <main className="public-content-page"><section className="inner-hero"><Eyebrow>Integrations</Eyebrow><h1>Connect the tools around your delivery workflow</h1><p>These integrations are on the roadmap. They are not yet available or connected in this assessment MVP.</p></section><div className="integration-notice"><CircleHelp size={18}/><span><strong>Status: planned.</strong> The current ReleasePilot workflow runs independently and does not connect to these third-party services.</span></div><section className="section integration-sections">{integrations.map(([category, items]) => <Reveal className="integration-reveal" key={category}><div className="integration-section"><div className="integration-heading"><span className="integration-icon">{category === 'Source control' ? <GitBranch/> : category === 'CI/CD' ? <Workflow/> : category === 'Monitoring' ? <ShieldCheck/> : <Layers3/>}</span><div><h2>{category}</h2><p>Planned integrations</p></div></div><div className="integration-grid">{items.map(([name, status]) => <article className="integration-card" key={name}><span className="integration-logo">{name.slice(0, 1)}</span><strong>{name}</strong><span className="planned-badge">{status}</span></article>)}</div></div></Reveal>)}</section><section className="final-cta"><h2>Have an integration request?</h2><p>Share which systems are most important to your team.</p><Link to="/contact" className="button button-primary">Suggest an integration</Link></section></main>;
}

export function ResourcesPage() {
  const { pathname } = useLocation();
  const docs = pathname === '/documentation';
  const blog = pathname === '/blog';
  usePageMeta(docs ? 'Documentation | ReleasePilot' : blog ? 'Blog | ReleasePilot' : 'Resources | ReleasePilot', 'Guides and product resources for managing software releases with ReleasePilot.');
  const resourceGroups = [
    ['Documentation', [['Getting started','/documentation'],['API reference','/documentation#api-reference'],['Deployment workflow','/documentation#deployment-guides']]],
    ['Guides', [['Release management guide','/resources#release-management'],['Approval workflow guide','/resources#approval-workflows'],['Deployment process guide','/resources#deployment-process']]],
    ['Product updates', [['Changelog','/resources#changelog'],['ReleasePilot blog','/blog'],['Frequently asked questions','/resources#faq']]]
  ];
  return <main className="public-content-page"><section className="inner-hero"><Eyebrow>{docs ? 'Documentation' : blog ? 'Blog' : 'Resources'}</Eyebrow><h1>{docs ? 'Build your release workflow with confidence' : blog ? 'Ideas for thoughtful software delivery' : 'Guides for the whole release journey'}</h1><p>{docs ? 'Find the setup and API information available for the current ReleasePilot MVP.' : 'Explore practical information about releases, environments and deployment governance.'}</p></section>
    <Reveal><section className="section resource-groups">{resourceGroups.map(([group, items]) => <article className="resource-group" key={group}><h2>{group}</h2>{items.map(([title, href]) => {
      const target = href.split('#')[1];
      return <Link to={href} id={target} key={title}><span>{title}</span><ArrowRight size={16}/></Link>;
    })}</article>)}</section></Reveal>
    <section className="section section-muted"><div className="resource-note"><h2>About this MVP documentation</h2><p>ReleasePilot supports authentication, project and environment setup, versioned processes, release publication, readiness evaluation, approvals and simulated deployment tasks. External integrations, runbooks, variables and real infrastructure execution are not yet available.</p><Link className="text-link" to="/documentation#api-reference">Read API documentation <ArrowRight size={16}/></Link></div></section><FAQSection items={solutionFaqs}/></main>;
}
