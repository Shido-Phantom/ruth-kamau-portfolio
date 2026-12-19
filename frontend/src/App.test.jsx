import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { jsonResponse, portfolio, stubFetch } from './test/fixtures';

describe('App', () => {
  it('loads db.json content from the API and renders every section', async () => {
    const fetchMock = stubFetch(() => jsonResponse(portfolio));
    render(<App />);

    expect(screen.getByText('Loading portfolio…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent("Hi, I'm Ruth Kamau");
    expect(fetchMock.mock.calls[0][0]).toBe('/api/portfolio');

    expect(screen.getByRole('img', { name: /bright home office/ })).toBeInTheDocument();
    for (const id of ['home', 'about', 'services', 'experience', 'places', 'skills', 'process', 'education', 'contact']) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    expect(document.getElementById('testimonials')).toBeNull();
    expect(screen.getByText('Founder emails triaged a day')).toBeInTheDocument();
    expect(screen.getByText('95% guest satisfaction', { selector: '.impact-badge' })).toBeInTheDocument();
    const cvLinks = screen.getAllByRole('link', { name: /Download CV/ });
    expect(cvLinks).toHaveLength(2);
    for (const link of cvLinks) expect(link).toHaveAttribute('href', '/api/cv');
    expect(document.getElementById('contact')).toHaveAttribute('data-bs-theme', 'dark');
    expect(screen.getByText('Back-End Web Development')).toBeInTheDocument();
    expect(screen.getAllByText('ruthwk2@gmail.com').length).toBeGreaterThan(0);
    await waitFor(() => expect(document.title).toBe('Ruth Kamau | Executive Virtual Assistant'));
  });

  it('scrolls to the section in the URL hash once content has loaded', async () => {
    window.history.replaceState(null, '', '/#experience');
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    stubFetch(() => jsonResponse(portfolio));
    render(<App />);

    await screen.findByRole('heading', { level: 1 });
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById('experience'));
    window.history.replaceState(null, '', '/');
    delete Element.prototype.scrollIntoView;
  });

  it('shows an error with a working retry', async () => {
    const user = userEvent.setup();
    let calls = 0;
    stubFetch(() => (calls++ === 0 ? jsonResponse({}, 503) : jsonResponse(portfolio)));
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the portfolio (HTTP 503).');
    await user.click(screen.getByRole('button', { name: /Try again/ }));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Ruth Kamau');
  });

  it('toggles and remembers the colour theme', async () => {
    const user = userEvent.setup();
    document.documentElement.setAttribute('data-bs-theme', 'light');
    stubFetch(() => jsonResponse(portfolio));
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'dark');
    expect(localStorage.getItem('theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'light');
  });
});
