import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../services/api';
import useToast from '../hooks/useToast';

export default function ReleasesPage() {
  const notify = useToast();
  const [projects, setProjects] = useState([]);
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ project: '', version: '', channel: 'DEFAULT', notes: '' });
  const [error, setError] = useState('');

  async function load() {
    try {
      const [releaseResponse, projectResponse] = await Promise.all([api.get('/releases'), api.get('/projects')]);
      setItems(releaseResponse.data.data.items);
      setProjects(projectResponse.data.data.items);
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to load releases');
    }
  }
  useEffect(() => { load(); }, []);

  async function create(event) {
    event.preventDefault();
    try {
      await api.post('/releases', form);
      setShowForm(false);
      setForm({ project: '', version: '', channel: 'DEFAULT', notes: '' });
      notify('Release draft created.');
      load();
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to create release');
    }
  }

  async function publish(id) {
    await api.post(`/releases/${id}/publish`);
    notify('Release published.');
    load();
  }

  return (
    <main className="page">
      <header className="page-header"><div><span className="eyebrow">Release Management</span><h1>Releases</h1></div>
        <button className="action-button" onClick={() => setShowForm(true)}><Plus size={16}/> New release</button></header>
      {error && <div className="error-panel">{error}</div>}
      {showForm && <form className="inline-form" onSubmit={create}>
        <label>Project<select value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} required><option value="">Select project</option>{projects.map((item) => <option key={item._id || item.id} value={item._id || item.id}>{item.name}</option>)}</select></label>
        <label>Version<input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} placeholder="1.0.0" required /></label>
        <label>Channel<select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}><option>DEFAULT</option><option>BETA</option><option>HOTFIX</option></select></label>
        <label className="wide">Release notes<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}/></label>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button compact">Create draft</button></div>
      </form>}
      <section className="data-table">
        <div className="table-head"><span>Release</span><span>Project</span><span>Channel</span><span>Status / action</span></div>
        {items.length ? items.map((item) => <div className="table-row" key={item._id || item.id}>
          <span><strong>{item.version}</strong><small>{item.packageReference || 'No package reference'}</small></span>
          <span>{item.project?.name || 'Unknown'}</span><span>{item.channel}</span>
          <span>{item.status === 'DRAFT' ? <button className="table-action" onClick={() => publish(item._id || item.id)}>Publish</button> : <span className="status status-succeeded">{item.status}</span>}</span>
        </div>) : <div className="empty-table">No releases have been created.</div>}
      </section>
    </main>
  );
}
