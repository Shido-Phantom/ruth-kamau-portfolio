import { memo } from 'react';
import Section from './Section';

function Testimonials({ testimonials }) {
  if (!testimonials.length) return null;
  return (
    <Section id="testimonials" eyebrow="Kind words" title="What clients say" icon="bi-quote" className="section-alt">
      <div className="row g-4 justify-content-center stagger">
        {testimonials.map((t, i) => (
          <div className="col-md-6 col-lg-4" key={t.id} style={{ '--i': i }}>
            <figure className="card h-100 lift spotlight testimonial mb-0">
              <div className="card-body p-4">
                <i className="bi bi-quote testimonial__mark" aria-hidden="true" />
                <blockquote className="mb-4">
                  <p className="mb-0">{t.quote}</p>
                </blockquote>
                <figcaption>
                  <strong className="d-block">{t.name}</strong>
                  <span className="small text-body-secondary">
                    {t.role}, {t.company}
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default memo(Testimonials);
