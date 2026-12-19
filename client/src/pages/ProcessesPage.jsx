import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import useToast from '../hooks/useToast';

const defaults = [
  { name: 'Validate deployment configuration', order: 0, enabled: true, required: true },
  { name: 'Verify package availability', order: 1, enabled: true, required: true },
  { name: 'Execute simulated deployment', order: 2, enabled: true, required: true },
  { name: 'Verify application health', order: 3, enabled: true, required: true }
];

export default function ProcessesPage() {
  const notify = useToast();
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [steps, setSteps] = useState(defaults);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/projects').then(({ data }) => setProjects(data.data.items)).catch((requestError) => setError(requestError.response?.data?.error?.message || 'Unable to load projects'));
  }, []);

  async function load(project) {
    setProjectId(project);
    if (!project) return;
    try {
      const { data } = await api.get(`/projects/${project}/process`);
      setSteps(data.data?.steps?.length ? data.data.steps : defaults);
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to load process');
    }
  }

  async function save() {
    if (!projectId) return setError('Select a project first');
    try {
      await api.put(`/projects/${projectId}/process`, { name: 'Standard deployment process', steps: steps.map((step, index) => ({ ...step, order: index })) });
      setError('');
      notify('Deployment process saved.');
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to save process');
    }
  }

  function move(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[index], next[target]] = [next[target], next[index]];
    setSteps(next);
  }

  return (
    <main className="page"><header className="page-header"><div><span className="eyebrow">Release Management</span><h1>Deployment Process</h1></div><button className="action-button" onClick={save}>Save process</button></header>
      {error && <div className="error-panel">{error}</div>}
      <section className="process-toolbar"><label>Project<select value={projectId} onChange={(e) => load(e.target.value)}><option value="">Select project</option>{projects.map((item) => <option key={item._id || item.id} value={item._id || item.id}>{item.name}</option>)}</select></label></section>
      <section className="process-list">{steps.map((step, index) => <article className="process-step" key={`${step.name}-${index}`}>
        <span className="step-number">{index + 1}</span>
        <div className="step-fields"><input value={step.name} onChange={(e) => setSteps(steps.map((item, i) => i === index ? { ...item, name: e.target.value } : item))}/><small>SIMULATED EXECUTION</small></div>
        <div className="step-actions"><button onClick={() => move(index, -1)} disabled={index === 0}>Up</button><button onClick={() => move(index, 1)} disabled={index === steps.length - 1}>Down</button><button onClick={() => setSteps(steps.filter((_, i) => i !== index))}><Trash2 size={15}/></button></div>
      </article>)}</section>
      <button className="add-step" onClick={() => setSteps([...steps, { name: 'New deployment step', order: steps.length, enabled: true, required: false }])}><Plus size={16}/> Add step</button>
    </main>
  );
}
