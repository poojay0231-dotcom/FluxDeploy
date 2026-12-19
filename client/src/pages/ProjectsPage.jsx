import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../services/api';
import useToast from '../hooks/useToast';

export default function ProjectsPage() {
  const notify = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', identifier: '', description: '', technology: '' });

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/projects');
      setItems(data.data.items);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function create(event) {
    event.preventEvent?.();
    event.preventDefault();
    try {
      await api.post('/projects', form);
      setForm({ name: '', identifier: '', description: '', technology: '' });
      setShowForm(false);
      notify('Project created.');
      load();
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to create project');
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <div><span className="eyebrow">Projects</span><h1>All Projects</h1></div>
        <button className="action-button" onClick={() => setShowForm(true)}><Plus size={16}/> New project</button>
      </header>
      {error && <div className="error-panel">{error}</div>}
      {showForm && <form className="inline-form" onSubmit={create}>
        <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Identifier<input value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} required /></label>
        <label>Technology<input value={form.technology} onChange={(e) => setForm({ ...form, technology: e.target.value })} /></label>
        <label className="wide">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}/></label>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button compact">Create project</button></div>
      </form>}
      {loading ? <div className="full-state">Loading projects...</div> : (
        <section className="data-table">
          <div className="table-head"><span>Project</span><span>Technology</span><span>Status</span><span>Updated</span></div>
          {items.length ? items.map((item) => <div className="table-row" key={item._id || item.id}>
            <span><strong>{item.name}</strong><small>{item.identifier}</small></span><span>{item.technology || 'Not set'}</span>
            <span><span className={`status ${item.archived ? '' : 'status-succeeded'}`}>{item.archived ? 'Archived' : 'Active'}</span></span>
            <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
          </div>) : <div className="empty-table">No projects have been created.</div>}
        </section>
      )}
    </main>
  );
}
