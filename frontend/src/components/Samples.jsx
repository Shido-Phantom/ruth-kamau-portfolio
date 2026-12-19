import { memo } from 'react';
import Section from './Section';

const STEPS = [
  ['scenario', 'The scenario'],
  ['built', 'What I built'],
  ['result', 'The result'],
];

function Samples({ samples }) {
  if (!samples?.items?.length) return null;
  return (
    <Section id="samples" eyebrow="Work Samples" title="See how I work" lead={samples.intro} icon="bi-folder2-open">
      {samples.note && <p className="sample-note text-center small mb-5">{samples.note}</p>}
      <div className="row g-4 stagger">
        {samples.items.map((s, i) => (
          <div className="col-md-6" key={s.id} style={{ '--i': i }}>
            <article className="card h-100 lift spotlight sample-card" aria-labelledby={`sample-${s.id}`}>
              <a
                className="sample-card__preview"
                href={s.pdf}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open the ${s.title} sample (PDF)`}
              >
                <img src={s.image.src} alt={s.image.alt} loading="lazy" width="1200" height="900" />
              </a>
              <div className="card-body p-4 d-flex flex-column">
                <h3 id={`sample-${s.id}`} className="h5 fw-bold font-display mb-3">
                  <span className="sample-card__num">{s.number}</span>
                  {s.title}
                </h3>
                <dl className="sample-card__steps mb-4">
                  {STEPS.map(([key, label]) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>{s[key]}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-auto d-flex flex-wrap gap-2">
                  <a className="btn btn-primary btn-sm" href={s.pdf} target="_blank" rel="noopener noreferrer">
                    View sample <i className="bi bi-arrow-up-right ms-1" aria-hidden="true" />
                  </a>
                  <a className="btn btn-outline-primary btn-sm" href={s.pdf} download>
                    <i className="bi bi-download me-1" aria-hidden="true" />
                    PDF
                  </a>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default memo(Samples);
