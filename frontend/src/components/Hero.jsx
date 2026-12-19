import { memo } from 'react';
import { useParallax } from '../hooks/useParallax';
import { useReveal } from '../hooks/useReveal';
import { useTilt } from '../hooks/useTilt';
import { CV_URL } from '../lib/api';
import { initials } from '../lib/format';
import LocalTime from './LocalTime';
import RotatingText from './RotatingText';

const FLOATING_3D = [
  { src: '/images/3d/envelope.webp', className: 'hero-3d--a', depth: 26 },
  { src: '/images/3d/calendar.webp', className: 'hero-3d--b', depth: -20 },
  { src: '/images/3d/briefcase.webp', className: 'hero-3d--c', depth: 14 },
];

function Hero({ profile, stats }) {
  const parallaxRef = useParallax();
  const revealRef = useReveal();
  const tiltRef = useTilt();
  const firstName = profile.name.split(' ')[0];
  const city = profile.location.split(',')[0];
  const satisfaction = stats.find((s) => s.id === 'satisfaction');
  const years = stats.find((s) => s.id === 'years');

  return (
    <section ref={parallaxRef} id="home" className="hero" aria-labelledby="home-title">
      <div className="hero__grid" aria-hidden="true" />
      <div ref={revealRef} className="container position-relative reveal">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-7 stagger">
            <div className="d-flex flex-wrap gap-2 mb-4" style={{ '--i': 0 }}>
              <span className="hero-pill">
                <span className="status-dot" aria-hidden="true" />
                Available for remote work
              </span>
              <span className="hero-pill hero-pill--muted">
                <LocalTime timeZone={profile.timeZone} city={city} />
              </span>
            </div>

            <h1 id="home-title" className="hero-title font-display mb-3" style={{ '--i': 1 }}>
              <span className="hero-title__hello">Hi, I&apos;m</span> <span className="text-gradient">{profile.name}</span>
            </h1>

            <p className="hero-role mb-3" style={{ '--i': 2 }}>
              {profile.title} for <RotatingText items={profile.roles} />
            </p>

            <p className="hero-tagline mb-4" style={{ '--i': 3 }}>
              {profile.tagline}
            </p>

            <div className="d-flex flex-wrap gap-3 mb-4" style={{ '--i': 4 }}>
              <a className="btn btn-primary btn-lg btn-shine px-4" href="#contact">
                <i className="bi bi-send-fill me-2" aria-hidden="true" />
                Work with {firstName}
              </a>
              <a className="btn btn-outline-primary btn-lg px-4 btn-icon-slide" href={CV_URL} download>
                <i className="bi bi-download me-2" aria-hidden="true" />
                Download CV
              </a>
            </div>

            <ul className="list-unstyled d-flex flex-wrap gap-2 mb-0 trust-badges" style={{ '--i': 5 }}>
              {profile.badges.map((b) => (
                <li key={b.label} className="trust-badge">
                  <i className={`bi ${b.icon}`} aria-hidden="true" />
                  {b.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="col-lg-5">
            <div className="hero-card-wrap">
              {FLOATING_3D.map((obj) => (
                <span key={obj.src} className={`hero-3d ${obj.className}`} style={{ '--depth': obj.depth }} aria-hidden="true">
                  <img src={obj.src} alt="" width="160" height="160" decoding="async" />
                </span>
              ))}
              {satisfaction && (
                <div className="float-chip float-chip--tl" aria-hidden="true">
                  <i className="bi bi-emoji-smile" />
                  <span>
                    <strong>{satisfaction.value}{satisfaction.suffix}</strong> guest satisfaction
                  </span>
                </div>
              )}
              <div ref={tiltRef} className="hero-card">
                <div className="hero-card__inner text-center">
                  {profile.photo ? (
                    <img
                      className="avatar avatar--photo mx-auto mb-3"
                      src={profile.photo.src}
                      alt={profile.photo.alt}
                      width="240"
                      height="240"
                      fetchPriority="high"
                    />
                  ) : (
                    <div className="avatar mx-auto mb-3" aria-hidden="true">
                      <span>{initials(profile.name)}</span>
                    </div>
                  )}
                  <h2 className="h4 fw-bold mb-1 font-display">{profile.name}</h2>
                  <p className="text-body-secondary mb-1">{profile.title}</p>
                  <p className="small text-body-secondary mb-4">
                    <i className="bi bi-geo-alt-fill me-1 text-gold" aria-hidden="true" />
                    {profile.location}
                    <span className="mx-2">·</span>
                    {profile.languages.map((l) => l.name).join(' & ')}
                  </p>
                  <div className="d-grid gap-2 text-start">
                    <a className="contact-pill" href={`mailto:${profile.email}`}>
                      <i className="bi bi-envelope-fill" aria-hidden="true" />
                      <span>{profile.email}</span>
                      <i className="bi bi-arrow-up-right ms-auto contact-pill__arrow" aria-hidden="true" />
                    </a>
                    <a className="contact-pill" href={`tel:${profile.phone.replace(/\s+/g, '')}`}>
                      <i className="bi bi-telephone-fill" aria-hidden="true" />
                      <span>{profile.phone}</span>
                      <i className="bi bi-arrow-up-right ms-auto contact-pill__arrow" aria-hidden="true" />
                    </a>
                    {profile.linkedin && (
                      <a className="contact-pill" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                        <i className="bi bi-linkedin" aria-hidden="true" />
                        <span>LinkedIn</span>
                        <i className="bi bi-arrow-up-right ms-auto contact-pill__arrow" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
              {years && (
                <div className="float-chip float-chip--br" aria-hidden="true">
                  <i className="bi bi-trophy" />
                  <span>
                    <strong>{years.value}{years.suffix} years</strong> supporting leaders
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <a href="#about" className="scroll-cue" aria-label="Scroll to About">
        <i className="bi bi-chevron-double-down" aria-hidden="true" />
      </a>
    </section>
  );
}

export default memo(Hero);
