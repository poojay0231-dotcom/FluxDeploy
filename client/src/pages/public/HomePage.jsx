import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CircleCheck, GitBranch, Layers3, ShieldCheck, Workflow } from 'lucide-react';
import { Eyebrow, FAQSection, VisualList } from '../../components/public/PublicBlocks';
import Reveal from '../../components/public/Reveal';
import { usePageMeta } from '../../hooks/usePageMeta';

const CloudArchitecture = lazy(() => import('../../components/public/CloudArchitecture'));
const ProductPreview = lazy(() => import('../../components/public/ProductPreview'));

const faqs = [
  ['Does ReleasePilot deploy to real infrastructure?', 'The current assessment version simulates deployment execution. It records process steps, task status and logs but does not provision or modify external infrastructure.'],
  ['Can teams require approval before production?', 'Yes. Production environments require approval in the current workflow, and the requester cannot approve their own deployment unless they are an administrator.'],
  ['Do you offer live integrations?', 'External source-control, CI/CD, cloud and monitoring integrations are planned. The integrations page distinguishes planned integrations from working ReleasePilot capabilities.'],
  ['Is pricing available?', 'Pricing tiers are informational and commercial prices are not finalized.']
];

export default function HomePage() {
  usePageMeta('ReleasePilot | Software delivery under control', 'Coordinate releases, deployment workflows, environments and approvals in one delivery management workspace.');
  return (
    <main>
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="hero-copy"><Eyebrow>Release management for engineering teams</Eyebrow>
            <h1>Ship software faster. <span>Deploy with confidence.</span></h1>
            <p>ReleasePilot helps engineering teams standardize deployments, manage releases and maintain control over every production change.</p>
            <div className="hero-actions"><Link className="button button-primary button-large" to="/register">Get started free <ArrowRight size={17}/></Link><Link className="button button-outline button-large" to="/platform">Explore platform</Link></div>
            <div className="hero-assurance"><span><Check size={15}/>No infrastructure required for the demo</span><span><Check size={15}/>Simulated deployment workflow</span></div>
          </div>
          <div className="hero-preview"><Suspense fallback={<div className="architecture-loading">Loading cloud workflow…</div>}><CloudArchitecture compact/></Suspense></div>
        </div>
      </section>

      <section className="logo-strip"><div className="logo-strip-inner"><span>Designed around your delivery workflow</span><div><span><GitBranch size={16}/>Source control</span><span><Workflow size={16}/>CI pipelines</span><span><Layers3 size={16}/>Environments</span><span><ShieldCheck size={16}/>Governance</span></div></div></section>

      <Reveal><section className="section home-demo-section"><div className="section-heading"><Eyebrow>Explore a sample workflow</Eyebrow><h2>Follow a release through every stage</h2><p>Select a stage to inspect its illustrative status and task log. This preview is separate from authenticated deployment data.</p></div><Suspense fallback={<div className="preview-loading">Loading sample deployment preview…</div>}><ProductPreview/></Suspense></section></Reveal>

      <Reveal><section className="section"><div className="section-heading"><Eyebrow>One delivery workspace</Eyebrow><h2>Make every release easier to understand</h2><p>Connect the decisions around a change: what is shipping, where it is going and who needs to review it.</p></div>
        <div className="capability-grid">
          {[['Release management','Create versioned releases with a preserved deployment process.'],['Deployment orchestration','Define ordered steps and follow persisted execution status.'],['Environment management','Organize targets and approval rules by environment.'],['Readiness and approvals','Evaluate mandatory checks and route production requests for review.']].map(([title, text], i) => <Link className="capability-card" key={title} to={i === 0 ? '/platform#release-management' : '/platform'}><span className="capability-number">0{i + 1}</span><h3>{title}</h3><p>{text}</p><span className="card-link">Learn more <ArrowRight size={15}/></span></Link>)}
        </div>
      </section></Reveal>

      <Reveal><section className="section section-muted"><div className="section-heading"><Eyebrow>A calmer way to ship</Eyebrow><h2>From scattered release steps to a shared process</h2></div>
        <div className="comparison-grid"><article><h3>Before</h3><ul><li>Release details live in separate tools and conversations.</li><li>Environment-specific checks vary from project to project.</li><li>Approval context is hard to find after the change.</li><li>Execution status is not consistently recorded.</li></ul></article><article className="comparison-after"><h3>With ReleasePilot</h3><ul><li>Version, process and deployment history stay connected.</li><li>Teams use a repeatable, ordered process.</li><li>Readiness and approval decisions are captured with the request.</li><li>Task status and step logs are persisted for review.</li></ul></article></div>
      </section></Reveal>

      <Reveal><section className="section"><div className="home-product-split"><div><Eyebrow>Built for control and clarity</Eyebrow><h2>Every change has a path from draft to deployment</h2><p>ReleasePilot gives your team a consistent place to plan and review software changes. Start with one project, capture its deployment steps and create a release that can be promoted with its process snapshot.</p><Link className="text-link" to="/platform">See how the platform works <ArrowRight size={16}/></Link></div><div className="home-workflow"><VisualList title="Release workflow" rows={['Create a versioned release','Run readiness checks','Request environment deployment','Review and approve','Inspect task result and history']}/></div></div></section></Reveal>

      <Reveal><section className="section section-blue"><div className="section-blue-inner"><div><Eyebrow>Start with your team</Eyebrow><h2>A practical foundation for safer releases</h2><p>Use a clear release process today, then extend your delivery workflow as your needs grow.</p><Link className="button button-white" to="/solutions">Explore solutions <ArrowRight size={16}/></Link></div><div className="blue-stats"><div><CircleCheck size={21}/><strong>Reviewable</strong><span>Release readiness and decisions</span></div><div><Workflow size={21}/><strong>Repeatable</strong><span>Ordered process steps</span></div></div></div></section></Reveal>

      <Reveal><section className="section"><div className="section-heading"><Eyebrow>Designed for real workflows</Eyebrow><h2>Useful across the delivery organization</h2></div><div className="use-case-grid">{[['DevOps teams','Standardize routine deployments and keep the execution trail close to the release.','/solutions/devops-teams'],['Platform engineering','Provide teams with a consistent model for projects, environments and policy.','/solutions/platform-engineering'],['Enterprise release management','Make approvals and change history easier to inspect across teams.','/solutions/enterprise']].map(([title, text, href]) => <Link className="use-case-card" to={href} key={title}><h3>{title}</h3><p>{text}</p><ArrowRight size={17}/></Link>)}</div></section></Reveal>

      <section className="section section-muted"><div className="section-heading"><Eyebrow>Plans</Eyebrow><h2>Choose a starting point</h2><p>Plan details are indicative; commercial pricing is coming soon.</p></div><div className="mini-pricing">{[['Free','For individuals and small projects'],['Team','For teams coordinating shared releases'],['Enterprise','For organization-wide governance']].map(([name, text]) => <article key={name}><span>{name}</span><p>{text}</p><Link to="/pricing">View plan details <ArrowRight size={14}/></Link></article>)}</div></section>

      <FAQSection items={faqs}/>
      <section className="final-cta"><Eyebrow>Take the next step</Eyebrow><h2>Bring your release workflow into focus.</h2><p>Start organizing projects, releases, environments and approvals with ReleasePilot.</p><div className="hero-actions"><Link className="button button-primary button-large" to="/register">Get started free <ArrowRight size={17}/></Link><Link className="button button-outline button-large" to="/contact">Talk to us</Link></div></section>
    </main>
  );
}
