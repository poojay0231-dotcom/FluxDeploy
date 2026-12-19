export default function PlaceholderPage({ title }) {
  return (
    <main className="page">
      <header className="page-header"><div><span className="eyebrow">ReleasePilot</span><h1>{title}</h1></div></header>
      <section className="empty-panel"><h2>Available in the next implementation phase</h2><p>This navigation item is not yet backed by the MVP workflow.</p></section>
    </main>
  );
}
