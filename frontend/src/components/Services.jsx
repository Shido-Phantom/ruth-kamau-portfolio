import { memo } from 'react';
import Section from './Section';

function Services({ services }) {
  return (
    <Section
      id="services"
      eyebrow="Services"
      title="How I can support you"
      lead="Hand off the work that eats your day. These are the areas I cover, drawing on hands-on experience in each."
      icon="bi-gem"
      className="section-alt"
    >
      <div className="row g-4 stagger">
        {services.map((service, i) => (
          <div className="col-md-6 col-lg-4" key={service.id} style={{ '--i': i }}>
            <article className="card h-100 lift spotlight service-card">
              <div className="service-card__head">
                <div className="service-card__media">
                  <img src={service.image.src} alt={service.image.alt} width="800" height="450" loading="lazy" decoding="async" />
                </div>
                <img
                  className="service-card__icon3d"
                  src={service.icon3d}
                  alt=""
                  aria-hidden="true"
                  width="80"
                  height="80"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="card-body p-4 pt-5">
                <h3 className="h5 fw-bold mb-2">{service.title}</h3>
                <p className="text-body-secondary mb-3">{service.description}</p>
                <ul className="list-unstyled mb-0 deliverables">
                  {service.deliverables.map((d) => (
                    <li key={d}>
                      <i className="bi bi-check-circle-fill" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default memo(Services);
