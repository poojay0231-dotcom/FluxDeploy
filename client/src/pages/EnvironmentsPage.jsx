import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../services/api';
import useToast from '../hooks/useToast';

export default function EnvironmentsPage() {
  const notify = useToast();
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', identifier: '', type: 'DEVELOPMENT', description: '', approvalRequired: false });

  async function load() {
    try {
      const { data } = await api.get('/environments');
      setItems(data.data.items);
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to load environments');
    }
  }
  useEffect(() => { load(); }, []);

  async function create(event) {
    event.preventDefault();
    try {
      await api.post('/environments', form);
      setShowForm(false);
      setForm({ name: '', identifier: '', type: 'DEVELOPMENT', description: '', approvalRequired: false });
      notify('Environment created.');
      load();
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to create environment');
    }
  }

  return (
    <main className="page">
      <header className="page-header"><div><span className="eyebrow">Release Management</span><h1>Environments</h1></div>
        <button className="action-button" onClick={() => setShowForm(true)}><Plus size={16}/> New environment</button></header>
      {error && <div className="error-panel">{error}</div>}
      {showForm && <form className="inline-form" onSubmit={create}>
        <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Identifier<input value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} required /></label>
        <label>Type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option>DEVELOPMENT</option><option>TESTING</option><option>STAGING</option><option>PRODUCTION</option></select></label>
        <label className="wide"><input type="checkbox" checked={form.approvalRequired} onChange={(e) => setForm({ ...form, approvalRequired: e.target.checked })}/> Approval required</label>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button compact">Create environment</button></div>
      </form>}
      <section className="environment-grid">{items.length ? items.map((item) => <article className="environment-card" key={item._id || item.id}>
        <div className="environment-card-head"><strong>{item.name}</strong><span className={`status environment-health-${String(item.health || 'UNKNOWN').toLowerCase()}`}>{item.health || 'UNKNOWN'}</span></div>
        <span className="environment-type">{item.type}</span>
        <p>{item.description || 'No description'}</p>
        <small>{item.approvalRequired ? 'Reviewer approval required' : 'No approval requirement'}</small>
      </article>) : <div className="empty-panel">No environments have been configured.</div>}</section>
    </main>
  );
}
