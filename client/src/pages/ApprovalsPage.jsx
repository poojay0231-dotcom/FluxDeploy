import { useEffect, useState } from 'react';
import api from '../services/api';
import useToast from '../hooks/useToast';

export default function ApprovalsPage() {
  const notify = useToast();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  async function load() {
    try { const { data } = await api.get('/approvals'); setItems(data.data.items); }
    catch (requestError) { setError(requestError.response?.data?.error?.message || 'Unable to load approvals'); }
  }
  useEffect(() => { load(); }, []);
  async function decide(id, decision) {
    const reason = window.prompt(decision === 'REJECTED' ? 'Reason for rejection' : 'Approval reason', '');
    try { await api.post(`/approvals/${id}/decision`, { decision, reason }); notify(decision === 'APPROVED' ? 'Approval recorded.' : 'Rejection recorded.'); load(); }
    catch (requestError) { setError(requestError.response?.data?.error?.message || 'Decision failed'); }
  }
  return (
    <main className="page"><header className="page-header"><div><span className="eyebrow">Release Management</span><h1>Approval queue</h1></div></header>
      {error && <div className="error-panel">{error}</div>}
      <section className="data-table"><div className="table-head"><span>Release</span><span>Project</span><span>Environment</span><span>Decision</span></div>
        {items.length ? items.map((item) => <div className="table-row" key={item._id || item.id}>
          <span><strong>{item.release?.version || 'Release'}</strong><small>{item.requester?.name || 'Requester'}</small></span>
          <span>{item.project?.name || 'Unknown'}</span><span>{item.environment?.name || 'Unknown'}</span>
          <span>{item.status === 'PENDING' ? <><button className="table-action approve" onClick={() => decide(item._id || item.id, 'APPROVED')}>Approve</button> <button className="table-action reject" onClick={() => decide(item._id || item.id, 'REJECTED')}>Reject</button></> : <span className="status">{item.status}</span>}</span>
        </div>) : <div className="empty-table">The approval queue is clear.</div>}
      </section>
    </main>
  );
}
