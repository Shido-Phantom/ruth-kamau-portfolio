import { useEffect } from 'react';
import Navbar from './components/Navbar';
import ScrollIndicators from './components/ScrollIndicators';
import Hero from './components/Hero';
import ToolsMarquee from './components/ToolsMarquee';
import About from './components/About';
import Services from './components/Services';
import Samples from './components/Samples';
import Packages from './components/Packages';
import Experience from './components/Experience';
import Places from './components/Places';
import Skills from './components/Skills';
import Process from './components/Process';
import Education from './components/Education';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { usePortfolio } from './hooks/usePortfolio';
import { useSpotlight } from './hooks/useSpotlight';
import { useTheme } from './hooks/useTheme';

function Loading() {
  return (
    <div className="status-screen" role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <p className="mt-3 text-body-secondary">Loading portfolio…</p>
    </div>
  );
}

function LoadError({ message, onRetry }) {
  return (
    <div className="status-screen" role="alert">
      <i className="bi bi-cloud-slash fs-1 text-danger" aria-hidden="true" />
      <p className="mt-3 mb-1 fw-semibold">{message}</p>
      <p className="text-body-secondary small">Make sure the Flask API is running on port 5000.</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <i className="bi bi-arrow-clockwise me-2" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

export default function App() {
  const { status, data, error, retry } = usePortfolio();
  const [theme, toggleTheme] = useTheme();
  useSpotlight();

  useEffect(() => {
    if (!data) return;
    document.title = `${data.profile.name} | ${data.profile.title}`;
    // Sections render after the fetch, so the browser's initial #hash jump found nothing.
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [data]);

  return (
    <>
      <a className="visually-hidden-focusable skip-link" href="#main">
        Skip to content
      </a>
      <ScrollIndicators />
      <Navbar name={data?.profile.name} ready={status === 'ready'} theme={theme} onToggleTheme={toggleTheme} />
      <main id="main" tabIndex={-1}>
        {status === 'loading' && <Loading />}
        {status === 'error' && <LoadError message={error} onRetry={retry} />}
        {status === 'ready' && (
          <>
            <Hero profile={data.profile} stats={data.stats} />
            <ToolsMarquee tools={data.tools} />
            <About profile={data.profile} stats={data.stats} differentiators={data.differentiators} />
            <Services services={data.services} />
            <Samples samples={data.samples} />
            <Packages packages={data.packages} />
            <Experience experience={data.experience} />
            <Places places={data.places} experience={data.experience} />
            <Skills skills={data.skills} />
            <Process steps={data.process} />
            <Education education={data.education} />
            <Testimonials testimonials={data.testimonials} />
            <Contact profile={data.profile} />
          </>
        )}
      </main>
      {data && <Footer profile={data.profile} />}
    </>
  );
}
