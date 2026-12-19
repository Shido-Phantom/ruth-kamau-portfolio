import { useEffect, useState } from 'react';
import { useActiveSection } from '../hooks/useActiveSection';
import { initials } from '../lib/format';
import { CV_URL } from '../lib/api';

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'samples', label: 'Samples' },
  { id: 'packages', label: 'Packages' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];
export const SECTION_IDS = ['home', 'about', 'services', 'samples', 'packages', 'experience', 'places', 'skills', 'process', 'education', 'contact'];
const NAV_ALIASES = { places: 'experience' };

export default function Navbar({ name, ready, theme, onToggleTheme }) {
  const current = useActiveSection(SECTION_IDS, ready);
  const active = NAV_ALIASES[current] ?? current;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  // Flips once when crossing the threshold, so this state changes at most twice per scroll trip.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`navbar navbar-expand-lg fixed-top site-nav ${scrolled || open ? 'is-scrolled tw-backdrop-blur-xl tw-backdrop-saturate-150' : ''}`}
      aria-label="Main"
    >
      <div className="container">
        <a className="navbar-brand d-flex align-items-center gap-2 fw-bold" href="#home">
          <span className="brand-mark">{initials(name) || 'RK'}</span>
          <span className="d-none d-sm-inline font-display brand-name">{name || 'Portfolio'}</span>
        </a>

        <div className="d-flex align-items-center gap-2 order-lg-last">
          <a className="btn btn-primary btn-sm btn-shine d-none d-md-inline-flex align-items-center px-3" href={CV_URL} download>
            <i className="bi bi-download me-2" aria-hidden="true" />
            CV
          </a>
          <button
            type="button"
            className="btn btn-sm rounded-circle theme-toggle"
            onClick={onToggleTheme}
            aria-label={`Switch to ${nextTheme} mode`}
            title={`Switch to ${nextTheme} mode`}
          >
            <i className={`bi ${theme === 'dark' ? 'bi-sun-fill' : 'bi-moon-stars-fill'}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="navbar-toggler border-0 shadow-none"
            aria-controls="main-nav"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen((o) => !o)}
          >
            <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'} fs-3`} aria-hidden="true" />
          </button>
        </div>

        <div id="main-nav" className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav ms-auto me-lg-3">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.id;
              return (
                <li className="nav-item" key={link.id}>
                  <a
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                    href={`#${link.id}`}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}
