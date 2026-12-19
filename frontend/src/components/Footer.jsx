import { memo } from 'react';
import { initials } from '../lib/format';
import { NAV_LINKS } from './Navbar';

function Footer({ profile }) {
  const tel = `tel:${profile.phone.replace(/\s+/g, '')}`;
  return (
    <footer className="site-footer" data-bs-theme="dark">
      <div className="container py-5">
        <div className="row g-4 align-items-center">
          <div className="col-md-5">
            <a href="#home" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-2">
              <span className="brand-mark">{initials(profile.name)}</span>
              <span className="font-display fs-5 fw-bold footer-name">{profile.name}</span>
            </a>
            <p className="small mb-0">
              {profile.title} · {profile.headline.join(' · ')}
            </p>
          </div>
          <nav className="col-md-4" aria-label="Footer">
            <ul className="list-unstyled d-flex flex-wrap gap-3 mb-0 small">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a className="footer-link" href={`#${l.id}`}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-md-3 d-flex gap-2 justify-content-md-end">
            <a href={`mailto:${profile.email}`} aria-label="Email" className="social-btn">
              <i className="bi bi-envelope" aria-hidden="true" />
            </a>
            <a href={tel} aria-label="Phone" className="social-btn">
              <i className="bi bi-telephone" aria-hidden="true" />
            </a>
            {profile.linkedin && (
              <a href={profile.linkedin} aria-label="LinkedIn" className="social-btn" target="_blank" rel="noopener noreferrer">
                <i className="bi bi-linkedin" aria-hidden="true" />
              </a>
            )}
            <a href="#home" aria-label="Back to top" className="social-btn">
              <i className="bi bi-arrow-up" aria-hidden="true" />
            </a>
          </div>
        </div>
        <hr className="my-4" />
        <p className="small mb-0 text-center">
          &copy; {new Date().getFullYear()} {profile.name}. {profile.location}.
        </p>
      </div>
    </footer>
  );
}

export default memo(Footer);
