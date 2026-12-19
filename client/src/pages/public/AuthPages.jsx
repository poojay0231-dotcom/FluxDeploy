import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check, Cloud, Eye, EyeOff, GitBranch, Rocket, Server, ShieldCheck, Workflow } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';

function AuthFrame({ children, description, title }) {
  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside aria-hidden="true" className="auth-visual">
          <div className="auth-visual-brand"><span className="public-brand-mark"><Rocket size={18}/></span><strong>ReleasePilot</strong></div>
          <div className="auth-illustration">
            <svg className="auth-illustration-lines" viewBox="0 0 480 300" fill="none">
              <path d="M75 142H170M310 142H405M240 65V125M240 160V235" />
              <path d="M75 142H170M310 142H405" className="auth-illustration-flow" />
            </svg>
            <span className="auth-illustration-node node-source"><GitBranch size={19}/></span>
            <span className="auth-illustration-node node-cloud"><Cloud size={30}/></span>
            <span className="auth-illustration-node node-workflow"><Workflow size={19}/></span>
            <span className="auth-illustration-node node-server"><Server size={19}/></span>
            <span className="auth-illustration-node node-shield"><ShieldCheck size={18}/></span>
            <span className="auth-illustration-status"><Check size={12}/> Release ready</span>
          </div>
          <div className="auth-visual-copy">
            <span>Software delivery. Under control.</span>
            <h2>Bring every release into focus.</h2>
            <p>Coordinate release context, readiness and approvals in one workspace.</p>
          </div>
        </aside>
        <section className="auth-panel">
          <Link to="/" className="auth-brand"><span className="public-brand-mark"><Rocket size={18}/></span><strong>ReleasePilot</strong></Link>
          <div className="auth-panel-content">
            <section className="auth-card">
              <span className="section-eyebrow">Your delivery workspace</span>
              <h1>{title}</h1>
              <p>{description}</p>
              {children}
            </section>
          </div>
          <footer>Software delivery. Under control.</footer>
        </section>
      </div>
    </main>
  );
}

function PasswordField({ label, value, onChange, visible, onToggle, autoComplete, minLength = 8 }) {
  return (
    <label>{label}
      <div className="password-field">
        <input autoComplete={autoComplete} maxLength="72" minLength={minLength} onChange={onChange} required type={visible ? 'text' : 'password'} value={value}/>
        <button aria-label={visible ? 'Hide password' : 'Show password'} onClick={onToggle} type="button">{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
      </div>
    </label>
  );
}

function FormError({ children }) {
  return children ? <div className="form-error" role="alert">{children}</div> : null;
}

export function LoginPage() {
  usePageMeta('Sign in | ReleasePilot', 'Sign in to your ReleasePilot software delivery workspace.');
  const { login, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [message] = useState(location.state?.message || '');
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/dashboard" replace/>;

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email, form.password, rememberMe);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return <AuthFrame title="Welcome back" description="Sign in to continue to your delivery workspace.">
    <form className="auth-form" onSubmit={submit}>
      <label>Email address<input autoComplete="email" onChange={(event) => setForm({ ...form, email: event.target.value })} required type="email" value={form.email}/></label>
      <PasswordField autoComplete="current-password" label="Password" onChange={(event) => setForm({ ...form, password: event.target.value })} onToggle={() => setShowPassword(!showPassword)} value={form.password} visible={showPassword}/>
      <div className="auth-options">
        <label className="auth-checkbox-row"><input checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} type="checkbox"/><span>Remember me</span></label>
        <Link to="/forgot-password">Forgot password?</Link>
      </div>
      {message && <div className="auth-success" role="status">{message}</div>}
      <FormError>{error}</FormError>
      <button className="button button-primary auth-submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}<ArrowRight size={16}/></button>
    </form>
    <div className="auth-switch">New to ReleasePilot? <Link to="/register">Create an account</Link></div>
  </AuthFrame>;
}

export function RegisterPage() {
  usePageMeta('Get started | ReleasePilot', 'Create your ReleasePilot organization and start organizing releases.');
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ organizationName: '', name: '', email: '', password: '', passwordConfirm: '', termsAccepted: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/dashboard" replace/>;

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (form.password !== form.passwordConfirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.termsAccepted) {
      setError('Accept the terms to create an account.');
      return;
    }
    setSubmitting(true);
    try {
      const organizationIdentifier = form.organizationName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
      await register({
        organizationName: form.organizationName,
        organizationIdentifier,
        name: form.name,
        email: form.email,
        password: form.password
      });
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return <AuthFrame title="Create your workspace" description="Set up your organization and administrator account.">
    <form className="auth-form" onSubmit={submit}>
      <label>Organization or company<input autoComplete="organization" maxLength="100" minLength="2" onChange={(event) => setForm({ ...form, organizationName: event.target.value })} required value={form.organizationName}/></label>
      <label>Full name<input autoComplete="name" maxLength="100" minLength="2" onChange={(event) => setForm({ ...form, name: event.target.value })} required value={form.name}/></label>
      <label>Work email<input autoComplete="email" onChange={(event) => setForm({ ...form, email: event.target.value })} required type="email" value={form.email}/></label>
      <PasswordField autoComplete="new-password" label="Password" onChange={(event) => setForm({ ...form, password: event.target.value })} onToggle={() => setShowPassword(!showPassword)} value={form.password} visible={showPassword}/>
      <PasswordField autoComplete="new-password" label="Confirm password" onChange={(event) => setForm({ ...form, passwordConfirm: event.target.value })} onToggle={() => setShowPassword(!showPassword)} value={form.passwordConfirm} visible={showPassword}/>
      <small className="auth-hint">Use at least 8 characters. Passwords must match.</small>
      <label className="auth-checkbox-row auth-terms"><input checked={form.termsAccepted} onChange={(event) => setForm({ ...form, termsAccepted: event.target.checked })} type="checkbox"/><span>I agree to the ReleasePilot terms and conditions.</span></label>
      <FormError>{error}</FormError>
      <button className="button button-primary auth-submit" disabled={submitting}>{submitting ? 'Creating workspace…' : 'Create account'}<ArrowRight size={16}/></button>
    </form>
    <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
  </AuthFrame>;
}

export function ForgotPasswordPage() {
  usePageMeta('Forgot password | ReleasePilot', 'Request a secure password reset link for your ReleasePilot account.');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Password reset is temporarily unavailable.');
    } finally {
      setSubmitting(false);
    }
  }

  return <AuthFrame title="Reset your password" description="Enter the email address associated with your ReleasePilot account.">
    <form className="auth-form" onSubmit={submit}>
      <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email}/></label>
      {message && <div className="auth-success" role="status">{message}</div>}
      <FormError>{error}</FormError>
      <button className="button button-primary auth-submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Request reset link'}<ArrowRight size={16}/></button>
    </form>
    <div className="auth-switch"><Link to="/login">Back to sign in</Link></div>
  </AuthFrame>;
}

export function ResetPasswordPage() {
  usePageMeta('Choose a new password | ReleasePilot', 'Create a new password for your ReleasePilot account.');
  const { token = '' } = useParams();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (password !== passwordConfirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      await logout();
      navigate('/login', { replace: true, state: { message: 'Your password was reset. Sign in with your new password.' } });
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'Unable to reset your password. Request a new reset link.');
    } finally {
      setSubmitting(false);
    }
  }

  return <AuthFrame title="Choose a new password" description="Create a new password for your account. Reset links can only be used once.">
    <form className="auth-form" onSubmit={submit}>
      <PasswordField autoComplete="new-password" label="New password" onChange={(event) => setPassword(event.target.value)} onToggle={() => setShowPassword(!showPassword)} value={password} visible={showPassword}/>
      <PasswordField autoComplete="new-password" label="Confirm new password" onChange={(event) => setPasswordConfirm(event.target.value)} onToggle={() => setShowPassword(!showPassword)} value={passwordConfirm} visible={showPassword}/>
      <small className="auth-hint">Use at least 8 characters.</small>
      <FormError>{error}</FormError>
      <button className="button button-primary auth-submit" disabled={submitting}>{submitting ? 'Updating password…' : 'Set new password'}<ArrowRight size={16}/></button>
    </form>
    <div className="auth-switch"><Link to="/login">Back to sign in</Link></div>
  </AuthFrame>;
}
