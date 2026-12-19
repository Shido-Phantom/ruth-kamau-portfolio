import { memo, useEffect, useRef } from 'react';
import Section from './Section';

const DURATION_MS = 1400;

function StatCounter({ value, suffix }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const final = `${value}${suffix}`;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      el.textContent = final;
      return undefined;
    }

    let frame = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / DURATION_MS, 1);
        const eased = 1 - (1 - progress) ** 3;
        el.textContent = `${Math.round(value * eased)}${suffix}`;
        if (progress < 1) frame = requestAnimationFrame(tick);
        else el.closest('.stat-card')?.classList.add('is-counted');
      };
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className="stat-value font-display">
      {`${value}${suffix}`}
    </span>
  );
}

function About({ profile, stats, differentiators }) {
  return (
    <Section
      id="about"
      eyebrow="About me"
      title="Calm, organised support you can rely on"
      lead="10+ years of client-facing operations in Kenya and internationally, now supporting founders remotely."
      icon="bi-person-badge"
    >
      <div className="row g-4 g-lg-5 align-items-center mb-5">
        <div className="col-lg-6">
          <figure className="about-photo mb-0">
            <img
              className="about-photo__img"
              src={profile.workSetupImage.src}
              alt={profile.workSetupImage.alt}
              width="960"
              height="720"
              loading="lazy"
              decoding="async"
            />
            <img className="about-photo__3d" src="/images/3d/laptop.webp" alt="" aria-hidden="true" width="96" height="96" loading="lazy" decoding="async" />
            <figcaption className="about-photo__caption">
              <i className="bi bi-house-gear-fill" aria-hidden="true" />
              <span>
                <strong>Remote work setup</strong> · {profile.workSetup}
              </span>
            </figcaption>
          </figure>
        </div>
        <div className="col-lg-6">
          <p className="about-summary mb-4">{profile.summary}</p>
          <div className="row g-3 stagger">
            {stats.map((stat, i) => (
              <div className="col-6" key={stat.id} style={{ '--i': i }}>
                <div className="card stat-card h-100 lift spotlight text-center">
                  <div className="card-body py-4">
                    <span className="stat-icon" aria-hidden="true">
                      <i className={`bi ${stat.icon}`} />
                    </span>
                    <StatCounter value={stat.value} suffix={stat.suffix} />
                    <p className="small text-body-secondary mb-0 mt-1">{stat.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h3 className="visually-hidden">Why clients trust me</h3>
      <div className="row g-4 stagger">
        {differentiators.map((d, i) => (
          <div className="col-sm-6 col-lg-3" key={d.id} style={{ '--i': i }}>
            <div className="card h-100 lift spotlight diff-card">
              <div className="card-body p-4">
                <span className="icon-tile mb-3" aria-hidden="true">
                  <i className={`bi ${d.icon}`} />
                </span>
                <h4 className="h6 fw-bold mb-2">{d.title}</h4>
                <p className="small text-body-secondary mb-0">{d.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default memo(About);
