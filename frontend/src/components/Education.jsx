import { memo } from 'react';
import Section from './Section';
import { formatPeriod } from '../lib/format';

const TYPE_ICONS = {
  certification: 'bi-patch-check-fill',
  degree: 'bi-mortarboard-fill',
  diploma: 'bi-award-fill',
};

function Education({ education }) {
  return (
    <Section
      id="education"
      eyebrow="Education & certifications"
      title="Always learning"
      lead="A business degree, plus recent technical training that makes new tools quick to pick up."
      icon="bi-mortarboard"
      className="section-alt"
    >
      <div className="row g-4 justify-content-center stagger">
        {education.map((ed, i) => (
          <div className="col-md-6 col-lg-4" key={ed.id} style={{ '--i': i }}>
            <article className="card h-100 edu-card lift spotlight">
              <div className="card-body p-4">
                <span className="icon-tile mb-3" aria-hidden="true">
                  <i className={`bi ${TYPE_ICONS[ed.type] ?? 'bi-book'}`} />
                </span>
                <h3 className="h5 fw-bold">{ed.title}</h3>
                <p className="fw-semibold text-primary mb-1">{ed.institution}</p>
                <p className="small text-body-secondary mb-2">
                  <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                  {formatPeriod(ed.start, ed.end)}
                  <span className="mx-2">·</span>
                  <i className="bi bi-geo-alt me-1" aria-hidden="true" />
                  {ed.location}
                </p>
                {ed.description && <p className="mb-0">{ed.description}</p>}
              </div>
            </article>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default memo(Education);
