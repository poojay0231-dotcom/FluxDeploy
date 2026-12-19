import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import api from '../../services/api';
import { usePageMeta } from '../../hooks/usePageMeta';

const initialForm = { name: '', email: '', company: '', topic: 'PRODUCT', message: '' };

export default function ContactPage() {
  usePageMeta('Contact | ReleasePilot', 'Contact ReleasePilot about the product, pricing or planned integrations.');
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/contact', form);
      setSubmitted(true);
      setForm(initialForm);
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || 'We could not save your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="public-content-page"><section className="inner-hero contact-hero"><span className="section-eyebrow">Contact</span><h1>Tell us what your team is working on</h1><p>Share a question about ReleasePilot, pricing or an integration you would like to see.</p></section>
    <section className="section contact-section"><div className="contact-aside"><h2>We’ll keep your request in context.</h2><p>Your message is saved to the ReleasePilot contact inbox. This demo does not send email or promise a response schedule.</p>    <div className="contact-note"><CheckCircle2 size={18}/><span>Submissions are stored in the ReleasePilot database for later review.</span></div></div>
      <form className="contact-form" onSubmit={submit}>
        {submitted && <div className="success-panel"><CheckCircle2 size={19}/><span>Your message was recorded. Thanks for getting in touch.</span></div>}
        {error && <div className="form-error">{error}</div>}
        <div className="form-two-col"><label>Your name<input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength="2" maxLength="100" required/></label><label>Work email<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength="254" required/></label></div>
        <div className="form-two-col"><label>Company <span className="optional">(optional)</span><input autoComplete="organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} maxLength="120"/></label><label>What can we help with?<select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}><option value="PRODUCT">Product question</option><option value="PRICING">Pricing</option><option value="INTEGRATION">Integration request</option><option value="OTHER">Something else</option></select></label></div>
        <label>Message<textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} minLength="10" maxLength="5000" rows="6" required/></label>
        <button className="button button-primary button-large" disabled={submitting}>{submitting ? 'Sending...' : 'Send message'} <Send size={16}/></button>
      </form>
    </section>
  </main>;
}
