import { useState } from 'react';
import { Check, Circle, Clock3, Layers3 } from 'lucide-react';

const sampleStages = [
  { id: 'build', label: 'Build', status: 'Complete', description: 'The sample release artifact is ready for test execution.', logs: ['Package manifest validated', 'Artifact checksum recorded'] },
  { id: 'test', label: 'Test', status: 'Passed', description: 'Illustrative automated checks completed successfully.', logs: ['Unit checks passed', 'Integration checks passed'] },
  { id: 'readiness', label: 'Readiness check', status: 'Passed', description: 'Required sample release and environment checks are satisfied.', logs: ['Environment health: ready', 'Release state: published'] },
  { id: 'approval', label: 'Approval', status: 'Awaiting review', description: 'A reviewer decision is required before the production request can proceed.', logs: ['Approval policy: required', 'Reviewer decision: pending'] },
  { id: 'deployment', label: 'Deployment', status: 'Queued', description: 'The illustrative deployment is waiting for its approval gate.', logs: ['Execution mode: simulated', 'Infrastructure changes: none'] },
  { id: 'production', label: 'Production', status: 'Not started', description: 'The final sample stage has not started.', logs: ['Target: production', 'Status: waiting for deployment'] }
];

const sampleRows = [
  { app: 'Payments API', version: 'v2.8.1', env: 'Production', status: 'Succeeded' },
  { app: 'Customer Portal', version: 'v1.14.0', env: 'Staging', status: 'Awaiting approval' },
  { app: 'Identity Service', version: 'v3.2.4', env: 'Testing', status: 'In progress' }
];

export default function ProductPreview({ compact = false }) {
  const [selectedStageId, setSelectedStageId] = useState('approval');
  const selectedStage = sampleStages.find((stage) => stage.id === selectedStageId);

  return (
    <div className={`product-preview ${compact ? 'preview-compact' : ''}`}>
      <div className="preview-topbar"><div className="preview-brand"><span className="preview-brand-icon"><Layers3 size={15}/></span>ReleasePilot <span className="preview-org">/ Acme Engineering</span></div><span className="preview-user">JD</span></div>
      <div className="preview-body">
        <aside className="preview-sidebar"><span className="preview-side-active">Overview</span><span>Projects</span><span>Releases</span><span>Environments</span><span>Approvals</span></aside>
        <div className="preview-content">
          <div className="preview-title"><div><small>OVERVIEW</small><h3>Delivery dashboard</h3></div><span className="preview-period">Last 30 days</span></div>
          <div className="preview-metrics"><div><small>Projects</small><b>12</b></div><div><small>Deployments</small><b>48</b></div><div><small>Awaiting approval</small><b>3</b></div></div>
          <div className="preview-deployment">
            <div className="preview-deployment-heading"><strong>Production rollout</strong><span>Illustrative · approval pending</span></div>
            <div className="preview-pipeline" role="group" aria-label="Illustrative deployment stages">
              {sampleStages.map((stage, index) => {
                const complete = index < 3;
                const active = selectedStageId === stage.id;
                return <button aria-controls="preview-stage-details" aria-pressed={active} className={`pipeline-stage ${complete ? 'stage-done' : ''} ${active ? 'stage-active' : ''}`} id={`preview-tab-${stage.id}`} key={stage.id} onClick={() => setSelectedStageId(stage.id)} type="button">
                  <span className="pipeline-node">{complete ? <Check size={9}/> : index + 1}</span><small>{stage.label}</small>
                  {index < sampleStages.length - 1 && <span className={`pipeline-connector ${active ? 'connector-active' : ''}`} aria-hidden="true"/>}
                </button>;
              })}
            </div>
            <div aria-labelledby={`preview-tab-${selectedStage.id}`} className="preview-stage-details" id="preview-stage-details" aria-live="polite">
              <div className="preview-stage-description"><strong>{selectedStage.label}</strong><span className={`preview-stage-status ${selectedStage.id === 'approval' ? 'is-pending' : selectedStage.id === 'deployment' ? 'is-queued' : selectedStage.id === 'production' ? 'is-idle' : ''}`}>{selectedStage.status}</span></div>
              <p>{selectedStage.description}</p>
              <div className="preview-stage-logs" aria-label="Sample task logs">{selectedStage.logs.map((log) => <span key={log}><Check size={10}/>{log}</span>)}</div>
            </div>
          </div>
          <div className="preview-table">
            <div className="preview-table-head"><span>PROJECT</span><span>RELEASE</span><span>ENVIRONMENT</span><span>STATUS</span></div>
            {sampleRows.map((row) => <div className="preview-table-row" key={row.app}><span>{row.app}</span><span>{row.version}</span><span>{row.env}</span><span className={`preview-state ${row.status === 'Succeeded' ? 'is-good' : ''}`}><Circle size={7}/>{row.status}</span></div>)}
          </div>
          <div className="preview-checks"><span><Check size={13}/>Readiness checks complete</span><span><Clock3 size={13}/>Approval history recorded</span></div>
          <div className="preview-release-timeline" role="group" aria-label="Illustrative release timeline">
            {sampleStages.map((stage, index) => <button aria-pressed={selectedStageId === stage.id} className={selectedStageId === stage.id ? 'timeline-current' : ''} key={stage.id} onClick={() => setSelectedStageId(stage.id)} type="button"><span className={`timeline-point ${index < 3 ? 'timeline-point-done' : ''}`}/><span>{stage.label}</span></button>)}
          </div>
        </div>
      </div>
      <div className="preview-caption">Sample product preview · illustrative data</div>
    </div>
  );
}
