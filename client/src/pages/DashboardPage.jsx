import { useEffect, useState } from 'react';
import api from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';

export default function DashboardPage() {
  usePageMeta('Dashboard | ReleasePilot', 'Review current ReleasePilot projects, releases, deployments and approvals.');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard').then(({ data: response }) => setData(response.data)).catch((requestError) => {
      setError(requestError.response?.data?.error?.message || 'Dashboard unavailable');
    });
  }, []);

  if (error) return <main className="page"><div className="error-panel">{error}</div></main>;
  if (!data) return <DashboardSkeleton />;

  const metrics = [
    ['Projects', data.totalProjects],
    ['Releases', data.totalReleases],
    ['Succeeded', data.successfulDeployments],
    ['Failed', data.failedDeployments],
    ['Active tasks', data.activeTasks],
    ['Pending approvals', data.pendingApprovals]
  ];

  return (
    <main className="page">
      <header className="page-header"><div><span className="eyebrow">Overview</span><h1>Delivery dashboard</h1></div></header>
      <section className="metrics-grid">
        {metrics.map(([label, value]) => <article className="metric-card" key={label}><span>{label}</span><strong>{value}</strong></article>)}
      </section>
      <section className="dashboard-grid">
        <article className="panel"><h2>Recent deployments</h2>{data.recentDeployments.length ? data.recentDeployments.map((item) => <div className="activity-row" key={item.id}><Status status={item.status}/><span>{item.projectName} · {item.environmentName}</span></div>) : <p className="muted">No deployments yet</p>}</article>
        <article className="panel"><h2>Pending approvals</h2>{data.pendingApprovalItems.length ? data.pendingApprovalItems.map((item) => <div className="activity-row" key={item.id}><span>{item.projectName}</span><strong>{item.environmentName}</strong></div>) : <p className="muted">Approval queue is clear</p>}</article>
      </section>
    </main>
  );
}

function DashboardSkeleton() {
  return (
    <main aria-busy="true" className="page dashboard-loading">
      <span className="sr-only">Loading dashboard data</span>
      <div aria-hidden="true" className="dashboard-skeleton-title"><span/><strong/></div>
      <section aria-hidden="true" className="dashboard-skeleton-metrics">
        {Array.from({ length: 6 }, (_, index) => <div className="dashboard-skeleton-card" key={index}><span/><strong/></div>)}
      </section>
      <section aria-hidden="true" className="dashboard-skeleton-panels">
        {[0, 1].map((panel) => <div className="dashboard-skeleton-panel" key={panel}><span className="skeleton-line skeleton-heading"/>{[0, 1, 2, 3].map((row) => <span className="skeleton-line" key={row}/>)}</div>)}
      </section>
    </main>
  );
}

function Status({ status }) {
  return <span className={`status status-${status?.toLowerCase()}`}>{status}</span>;
}
