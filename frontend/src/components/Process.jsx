import { memo } from 'react';
import Section from './Section';

function Process({ steps }) {
  return (
    <Section
      id="process"
      eyebrow="How we'll work"
      title="A simple, secure start"
      lead="From the first call to your first weekly summary, you always know what's happening."
      icon="bi-signpost-split"
    >
      <ol className="process list-unstyled row g-4 mb-0 stagger">
        {steps.map((step, i) => (
          <li className="col-sm-6 col-lg-3" key={step.id} style={{ '--i': i }}>
            <div className="process-step lift spotlight card h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="icon-tile" aria-hidden="true">
                    <i className={`bi ${step.icon}`} />
                  </span>
                  <span className="process-step__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="h5 fw-bold mb-2">
                  <span className="visually-hidden">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="text-body-secondary mb-0">{step.text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export default memo(Process);
