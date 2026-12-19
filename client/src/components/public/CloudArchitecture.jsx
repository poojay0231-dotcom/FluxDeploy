import { useState } from 'react';
import { Check, Cloud, Code2, GitBranch, Server, Workflow } from 'lucide-react';

const architecture = {
  full: [
    { id: 'developer', label: 'Developer', detail: 'A team member prepares and reviews a change before it enters the delivery workflow.', Icon: Code2, x: 100, y: 210 },
    { id: 'source', label: 'Source control', detail: 'A planned source-control connection can provide change context. It is not connected in this preview.', Icon: GitBranch, x: 285, y: 210 },
    { id: 'pipeline', label: 'CI/CD pipeline', detail: 'A planned CI/CD connection can pass build information into a release workflow.', Icon: Workflow, x: 470, y: 210 },
    { id: 'releasepilot', label: 'ReleasePilot', detail: 'Coordinate release details, readiness checks, approvals and deployment history in one workspace.', Icon: Cloud, x: 655, y: 210 },
    { id: 'development', label: 'Development', detail: 'A development environment is one of the destinations represented by a release workflow.', Icon: Server, x: 875, y: 90 },
    { id: 'staging', label: 'Staging', detail: 'Staging can provide a review point before a production deployment is requested.', Icon: Server, x: 875, y: 210 },
    { id: 'production', label: 'Production', detail: 'Production requests can require approval. Execution in this MVP is simulated, not infrastructure provisioning.', Icon: Server, x: 875, y: 330 }
  ],
  compact: [
    { id: 'developer', label: 'Developer', detail: 'A team member prepares and reviews a change before it enters the delivery workflow.', Icon: Code2, x: 100, y: 210 },
    { id: 'source', label: 'Source control', detail: 'A planned source-control connection can provide change context. It is not connected in this preview.', Icon: GitBranch, x: 300, y: 210 },
    { id: 'pipeline', label: 'CI/CD pipeline', detail: 'A planned CI/CD connection can pass build information into a release workflow.', Icon: Workflow, x: 500, y: 210 },
    { id: 'releasepilot', label: 'ReleasePilot', detail: 'Coordinate release details, readiness checks, approvals and deployment history in one workspace.', Icon: Cloud, x: 700, y: 210 },
    { id: 'production', label: 'Production', detail: 'Production requests can require approval. Execution in this MVP is simulated, not infrastructure provisioning.', Icon: Server, x: 900, y: 210 }
  ]
};

const edges = {
  full: [
    { from: 'developer', to: 'source', path: 'M174 210 H211' },
    { from: 'source', to: 'pipeline', path: 'M359 210 H396' },
    { from: 'pipeline', to: 'releasepilot', path: 'M544 210 H581' },
    { from: 'releasepilot', to: 'development', path: 'M729 210 H770 V90 H801' },
    { from: 'releasepilot', to: 'staging', path: 'M729 210 H801' },
    { from: 'releasepilot', to: 'production', path: 'M729 210 H770 V330 H801' }
  ],
  compact: [
    { from: 'developer', to: 'source', path: 'M174 210 H226' },
    { from: 'source', to: 'pipeline', path: 'M374 210 H426' },
    { from: 'pipeline', to: 'releasepilot', path: 'M574 210 H626' },
    { from: 'releasepilot', to: 'production', path: 'M774 210 H826' }
  ]
};

export default function CloudArchitecture({ compact = false }) {
  const variant = compact ? 'compact' : 'full';
  const nodes = architecture[variant];
  const [selectedId, setSelectedId] = useState('releasepilot');
  const selectedNode = nodes.find((node) => node.id === selectedId) || nodes[0];

  return (
    <section className={`cloud-architecture ${compact ? 'cloud-architecture-compact' : ''}`} aria-label="Interactive cloud deployment architecture">
      <div className="architecture-heading">
        <div><span className="section-eyebrow">{compact ? 'Illustrative cloud workflow' : 'Deployment architecture'}</span><h2>{compact ? 'A connected path from code to production' : 'See how a release moves through your delivery system'}</h2></div>
        <span className="architecture-sample-label">Sample architecture</span>
      </div>
      <div className="architecture-canvas" role="group" aria-label="Select an architecture component to learn about it">
        <svg className="architecture-connections" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
          {edges[variant].map((edge) => {
            const highlighted = selectedId === edge.from || selectedId === edge.to;
            return <path className={`architecture-path ${highlighted ? 'is-highlighted' : ''}`} d={edge.path} key={`${edge.from}-${edge.to}`} />;
          })}
        </svg>
        <div className="architecture-cloud-decoration cloud-decoration-one" aria-hidden="true"><Cloud size={42}/></div>
        <div className="architecture-cloud-decoration cloud-decoration-two" aria-hidden="true"><Cloud size={54}/></div>
        {nodes.map(({ id, label, Icon, x, y }) => (
          <button
            aria-pressed={selectedId === id}
            className={`architecture-node ${id === 'releasepilot' ? 'architecture-node-releasepilot' : ''} ${selectedId === id ? 'is-selected' : ''}`}
            key={id}
            onClick={() => setSelectedId(id)}
            style={{ left: `${x / 10}%`, top: `${y / 4.2}%` }}
            type="button"
          >
            <span className="architecture-node-icon"><Icon size={17} /></span>
            <span className="architecture-node-label">{label}</span>
            {id === 'releasepilot' && <span className="architecture-node-status"><span/>Workflow hub</span>}
          </button>
        ))}
      </div>
      <div className="architecture-detail" aria-live="polite">
        <span className="architecture-detail-icon"><Check size={15}/></span>
        <div><strong>{selectedNode.label}</strong><p>{selectedNode.detail}</p></div>
      </div>
      <p className="architecture-disclaimer">Illustrative workflow only. External systems are not connected and deployments do not provision infrastructure.</p>
    </section>
  );
}
