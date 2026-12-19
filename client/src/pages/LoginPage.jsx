import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, Rocket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) navigate('/dashboard', { replace: true });

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-mark"><Rocket size={22} /></div>
        <div><strong>ReleasePilot</strong><span>Software Delivery. Under Control.</span></div>
      </section>
      <section className="login-card">
        <div className="login-icon"><LockKeyhole size={20} /></div>
        <h1>Sign in</h1>
        <p>Continue to your delivery workspace</p>
        <form onSubmit={submit}>
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <div className="form-error">{error}</div>}
          <button className="primary-button" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</button>
        </form>
      </section>
    </main>
  );
}
