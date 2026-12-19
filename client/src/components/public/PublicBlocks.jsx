import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import Reveal from './Reveal';

export function Eyebrow({ children }) {
  return <span className="section-eyebrow">{children}</span>;
}

export function FeatureRows({ items, reverse = false }) {
  return <div className="feature-rows">{items.map((item, index) => (
    <Reveal className={`feature-row-reveal ${reverse && index % 2 === 1 ? 'feature-row-reverse' : ''}`} key={item.title}>
    <section className={`feature-row ${reverse && index % 2 === 1 ? 'feature-row-reverse' : ''}`} id={item.id}>
      <div className="feature-copy"><Eyebrow>{item.eyebrow || 'ReleasePilot platform'}</Eyebrow><h2>{item.title}</h2><p>{item.description}</p>
        <ul>{(item.points || []).map((point) => <li key={point}><Check size={16}/>{point}</li>)}</ul>
        {item.href && <Link className="text-link" to={item.href}>{item.linkText || 'Explore this capability'} <ArrowRight size={16}/></Link>}
      </div>
      <div className="feature-visual"><div className="visual-panel"><div className="visual-panel-top"><span></span><span></span><span></span></div>{item.visual}</div></div>
    </section>
    </Reveal>
  ))}</div>;
}

export function VisualList({ title, rows }) {
  return <div className="visual-list"><strong>{title}</strong>{rows.map((row, i) => <div className="visual-list-row" key={row}><span className={`visual-list-index index-${i % 3}`}>{String(i + 1).padStart(2, '0')}</span><span>{row}</span><Check size={15}/></div>)}</div>;
}

export function FAQSection({ items }) {
  return <section className="section section-muted"><div className="section-heading"><Eyebrow>Questions</Eyebrow><h2>Frequently asked questions</h2></div>
    <div className="faq-list">{items.map(([question, answer]) => <details className="faq-item" key={question}><summary>{question}<ChevronDown size={18}/></summary><p>{answer}</p></details>)}</div>
  </section>;
}
