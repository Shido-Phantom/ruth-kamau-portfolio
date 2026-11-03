import { useReveal } from '../hooks/useReveal';

export default function Section({ id, eyebrow, title, lead, icon, theme, className = '', children }) {
  const ref = useReveal();
  return (
    <section id={id} className={`section ${className}`} data-bs-theme={theme} aria-labelledby={`${id}-title`}>
      <div ref={ref} className="container reveal">
        <header className="section-header mx-auto mb-5 text-center">
          <span className="section-eyebrow">
            <i className={`bi ${icon} me-2`} aria-hidden="true" />
            {eyebrow}
          </span>
          <h2 id={`${id}-title`} className="section-title font-display mt-3 mb-3">
            {title}
          </h2>
          {lead && <p className="section-lead mb-0">{lead}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
