import { memo } from 'react';
import Section from './Section';

const usd = (n) => `$${n.toLocaleString('en-US')}`;

function Packages({ packages }) {
  if (!packages?.plans?.length) return null;
  return (
    <Section
      id="packages"
      eyebrow="Packages"
      title="Simple monthly plans"
      lead={packages.intro}
      icon="bi-box-seam"
      className="section-alt"
    >
      <div className="row g-4 justify-content-center stagger">
        {packages.plans.map((plan, i) => (
          <div className="col-md-6 col-lg-4" key={plan.id} style={{ '--i': i }}>
            <article
              className={`card h-100 lift spotlight package-card${plan.popular ? ' package-card--popular' : ''}`}
              aria-labelledby={`plan-${plan.id}`}
            >
              <div className="card-body p-4 d-flex flex-column">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <h3 id={`plan-${plan.id}`} className="h5 fw-bold mb-0">
                    {plan.name}
                  </h3>
                  {plan.popular && <span className="package-card__flag">Most popular</span>}
                </div>
                <p className="text-body-secondary small mb-3">{plan.subtitle}</p>
                <p className="package-card__price mb-1">
                  <span className="font-display">{usd(plan.price)}</span>
                  <span className="text-body-secondary"> /month</span>
                </p>
                <p className="fw-semibold mb-1">{plan.hours}</p>
                <p className="text-body-secondary small mb-3">{plan.for}</p>
                <ul className="list-unstyled package-card__list mb-4">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <i className="bi bi-check2-circle me-2" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-outline-primary'} mt-auto`}
                  href="#contact"
                >
                  Start with {plan.name}
                </a>
              </div>
            </article>
          </div>
        ))}
      </div>

      {packages.extras?.length > 0 && (
        <div className="row g-4 justify-content-center mt-1">
          {packages.extras.map((x) => (
            <div className="col-md-6 col-lg-6" key={x.id}>
              <div className="card h-100 lift spotlight">
                <div className="card-body p-4 d-flex gap-3 align-items-start">
                  <span className="icon-tile flex-shrink-0" aria-hidden="true">
                    <i className={`bi ${x.icon}`} />
                  </span>
                  <div>
                    <h3 className="h6 fw-bold mb-1">{x.title}</h3>
                    <p className="text-body-secondary mb-0">{x.text}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

export default memo(Packages);
