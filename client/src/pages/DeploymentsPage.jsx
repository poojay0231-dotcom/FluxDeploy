import { useEffect, useState } from 'react';
import api from '../services/api';

export default function DeploymentsPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/deployments').then(({ data }) => setItems(data.data.items)).catch((requestError) => setError(requestError.response?.data?.error?.message || 'Unable to load deployments'));
  }, []);
  return (
    <main className="page"><header className="page-header"><div><span className="eyebrow">Release Management</span><h1>Deployments</h1></div></header>
      {error && <div className="error-panel">{error}</div>}
      <section className="data-table"><div className="table-head"><span>Release</span><span>Project</span><span>Environment</span><span>Status</span></div>
        {items.length ? items.map((item) => <div className="table-row" key={item._id || item.id}>
          <span><strong>{item.release?.version || 'Release'}</strong><small>{new Date(item.createdAt).toLocaleString()}</small></span>
          <span>{item.project?.name || 'Unknown'}</span><span>{item.environment?.name || 'Unknown'}</span>
          <span><span className={`status status-${item.status?.toLowerCase()}`}>{item.status}</span></span>
        </div>) : <div className="empty-table">No deployments have been requested.</div>}
      </section>
    </main>
  );
}
