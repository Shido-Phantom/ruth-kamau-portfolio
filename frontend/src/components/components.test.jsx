import { describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Skills from './Skills';
import Experience from './Experience';
import Contact from './Contact';
import Navbar, { SECTION_IDS } from './Navbar';
import ScrollIndicators from './ScrollIndicators';
import Services from './Services';
import Process from './Process';
import Testimonials from './Testimonials';
import ToolsMarquee from './ToolsMarquee';
import Places from './Places';
import Hero from './Hero';
import RotatingText from './RotatingText';
import { jsonResponse, portfolio, stubFetch } from '../test/fixtures';
import { intersect } from '../test/observers';

describe('Skills', () => {
  it('shows every skill group initially', () => {
    render(<Skills skills={portfolio.skills} />);
    expect(screen.getByText('Showing 36 of 36 skills')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
  });

  it('filters skills after the debounce and highlights matches', async () => {
    const user = userEvent.setup();
    render(<Skills skills={portfolio.skills} />);
    await user.type(screen.getByLabelText('Search skills'), 'asana');

    expect(await screen.findByText('Showing 1 of 36 skills')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);
    expect(screen.getByText('Asana', { selector: 'mark' })).toBeInTheDocument();
  });

  it('tells the visitor when nothing matches', async () => {
    const user = userEvent.setup();
    render(<Skills skills={portfolio.skills} />);
    await user.type(screen.getByLabelText('Search skills'), 'zzz');
    expect(await screen.findByText(/No skills match/)).toHaveTextContent('No skills match “zzz”.');
  });
});

describe('Experience', () => {
  it('lists every role newest first', () => {
    render(<Experience experience={portfolio.experience} />);
    const roles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(roles[0]).toBe('Executive Assistant');
    expect(roles).toHaveLength(6);
  });

  it('filters roles by work mode', async () => {
    const user = userEvent.setup();
    render(<Experience experience={portfolio.experience} />);
    const remote = screen.getByRole('button', { name: /^Remote/ });
    await user.click(remote);

    expect(remote).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Executive Assistant',
      'Executive & Client Support Assistant',
      'E-commerce Customer Support Representative',
    ]);
  });

  it('expands and collapses extra highlights', async () => {
    const user = userEvent.setup();
    render(<Experience experience={portfolio.experience} />);
    const card = screen.getByRole('heading', { name: 'Guest Services Representative' }).closest('article');
    expect(within(card).getAllByRole('listitem').filter((li) => li.closest('.highlights'))).toHaveLength(2);

    await user.click(within(card).getByRole('button', { name: /Show 3 more/ }));
    expect(within(card).getAllByRole('listitem').filter((li) => li.closest('.highlights'))).toHaveLength(5);

    await user.click(within(card).getByRole('button', { name: /Show less/ }));
    expect(within(card).getAllByRole('listitem').filter((li) => li.closest('.highlights'))).toHaveLength(2);
  });

  it('shows derived dates and durations', () => {
    render(<Experience experience={portfolio.experience} />);
    expect(screen.getByText('Mar 2023 – Feb 2025')).toBeInTheDocument();
    expect(screen.getByText('3 yrs')).toBeInTheDocument();
  });
});

describe('Contact', () => {
  const fill = async (user, values) => {
    for (const [label, value] of Object.entries(values)) {
      await user.type(screen.getByLabelText(label), value);
    }
  };
  const valid = {
    Name: 'Jane Recruiter',
    Email: 'jane@example.com',
    'Message': 'We would love to discuss a remote EA role.',
  };

  it('validates on the client and focuses the first invalid field', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch();
    render(<Contact profile={portfolio.profile} />);
    await user.click(screen.getByRole('button', { name: /Send message/ }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Please write a message.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveFocus();
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
  });

  it('clears a field error as soon as the visitor edits it', async () => {
    const user = userEvent.setup();
    stubFetch();
    render(<Contact profile={portfolio.profile} />);
    await user.click(screen.getByRole('button', { name: /Send message/ }));
    await user.type(screen.getByLabelText('Name'), 'J');
    expect(screen.queryByText('Please enter your name.')).not.toBeInTheDocument();
    expect(screen.getByText('Please enter your email.')).toBeInTheDocument();
  });

  it('posts the message and resets the form on success', async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch(() => jsonResponse({ status: 'received', id: 'abc' }, 201));
    render(<Contact profile={portfolio.profile} />);
    await fill(user, valid);
    await user.click(screen.getByRole('button', { name: /Send message/ }));

    expect(await screen.findByText(/Your message has been sent/)).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/messages');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      name: 'Jane Recruiter',
      email: 'jane@example.com',
      subject: '',
      message: 'We would love to discuss a remote EA role.',
      website: '',
    });
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });

  it('shows server validation errors next to the field', async () => {
    const user = userEvent.setup();
    stubFetch(() => jsonResponse({ errors: { email: ['Not a valid email address.'] } }, 422));
    render(<Contact profile={portfolio.profile} />);
    await fill(user, valid);
    await user.click(screen.getByRole('button', { name: /Send message/ }));

    expect(await screen.findByText('Not a valid email address.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
  });

  it.each([
    ['a server error', () => jsonResponse({}, 500)],
    ['a network failure', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('shows a friendly alert on %s', async (_label, impl) => {
    const user = userEvent.setup();
    stubFetch(impl);
    render(<Contact profile={portfolio.profile} />);
    await fill(user, valid);
    await user.click(screen.getByRole('button', { name: /Send message/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
  });

  it('posts to Netlify Forms when deployed on Netlify', async () => {
    vi.stubEnv('VITE_CONTACT_MODE', 'netlify');
    const user = userEvent.setup();
    const fetchMock = stubFetch(() => Promise.resolve(new Response('', { status: 200 })));
    render(<Contact profile={portfolio.profile} />);
    await fill(user, valid);
    await user.click(screen.getByRole('button', { name: /Send message/ }));

    expect(await screen.findByText(/Your message has been sent/)).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/');
    expect(init.headers['Content-Type']).toBe('application/x-www-form-urlencoded');
    const sent = Object.fromEntries(new URLSearchParams(init.body));
    expect(sent).toEqual({
      'form-name': 'contact',
      name: 'Jane Recruiter',
      email: 'jane@example.com',
      subject: '',
      message: 'We would love to discuss a remote EA role.',
      website: '',
    });
  });

  it('disables the button while sending', async () => {
    const user = userEvent.setup();
    let resolve;
    stubFetch(() => new Promise((r) => { resolve = r; }));
    render(<Contact profile={portfolio.profile} />);
    await fill(user, valid);
    await user.click(screen.getByRole('button', { name: /Send message/ }));

    expect(screen.getByRole('button', { name: /Sending/ })).toBeDisabled();
    await act(async () => resolve(new Response('{}', { status: 201 })));
    expect(await screen.findByRole('button', { name: /Send message/ })).toBeEnabled();
  });
});

describe('Navbar', () => {
  const renderWithSections = (props = {}) => {
    const holder = document.createElement('div');
    holder.innerHTML = SECTION_IDS.map((id) => `<section id="${id}"></section>`).join('');
    document.body.appendChild(holder);
    const utils = render(<Navbar name="Ruth Kamau" ready theme="light" onToggleTheme={() => {}} {...props} />);
    return { ...utils, holder };
  };

  it('highlights the section crossing the middle of the viewport', () => {
    const { holder } = renderWithSections();
    expect(document.querySelector('[aria-current]')).toBeNull();

    intersect(document.getElementById('services'));
    expect(screen.getByRole('link', { name: 'Services' })).toHaveAttribute('aria-current', 'true');

    intersect(document.getElementById('services'), false);
    intersect(document.getElementById('skills'));
    expect(screen.getByRole('link', { name: 'Skills' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'Services' })).not.toHaveAttribute('aria-current');
    holder.remove();
  });

  it('highlights Experience inside "Where I\'ve worked" and nothing in unlisted sections', () => {
    const { holder } = renderWithSections();
    intersect(document.getElementById('places'));
    expect(screen.getByRole('link', { name: 'Experience' })).toHaveAttribute('aria-current', 'true');

    intersect(document.getElementById('places'), false);
    intersect(document.getElementById('process'));
    expect(document.querySelector('.nav-link[aria-current]')).toBeNull();
    holder.remove();
  });

  it('offers a CV download', () => {
    const { holder } = renderWithSections();
    expect(screen.getByRole('link', { name: /CV/ })).toHaveAttribute('href', '/api/cv');
    holder.remove();
  });

  it('toggles the mobile menu and closes it on navigation', async () => {
    const user = userEvent.setup();
    const { holder } = renderWithSections();
    const toggler = screen.getByRole('button', { name: 'Toggle navigation' });
    await user.click(toggler);
    expect(toggler).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById('main-nav')).toHaveClass('show');

    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(toggler).toHaveAttribute('aria-expanded', 'false');
    holder.remove();
  });

  it('labels the theme toggle with the next theme', () => {
    const { holder } = renderWithSections({ theme: 'dark' });
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
    holder.remove();
  });
});

describe('Services, Process & Testimonials', () => {
  it('renders every service with its deliverables', () => {
    render(<Services services={portfolio.services} />);
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(6);
    expect(within(cards[1]).getByRole('heading')).toHaveTextContent('Travel & Itinerary Planning');
    expect(within(cards[1]).getByText('Detailed itineraries')).toBeInTheDocument();
  });

  it('gives each service a lazy-loaded photo with alt text and a decorative 3D icon', () => {
    render(<Services services={portfolio.services} />);
    const photos = screen.getAllByRole('img');
    expect(photos).toHaveLength(6);
    for (const img of photos) {
      expect(img.getAttribute('alt')).not.toBe('');
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('width', '800');
    }
    const icons = document.querySelectorAll('.service-card__icon3d');
    expect(icons).toHaveLength(6);
    for (const icon of icons) expect(icon).toHaveAttribute('alt', '');
  });

  it('numbers the process steps for sighted and screen-reader users', () => {
    render(<Process steps={portfolio.process} />);
    const steps = screen.getAllByRole('listitem');
    expect(steps).toHaveLength(4);
    expect(within(steps[0]).getByText('01')).toBeInTheDocument();
    expect(within(steps[3]).getByRole('heading')).toHaveTextContent('Step 4: Clear updates');
  });

  it('hides the testimonials section until real testimonials exist', () => {
    const { container, rerender } = render(<Testimonials testimonials={[]} />);
    expect(container).toBeEmptyDOMElement();

    rerender(
      <Testimonials
        testimonials={[{ id: 't1', quote: 'Ruth is superb.', name: 'A. Client', role: 'CEO', company: 'Acme' }]}
      />,
    );
    expect(screen.getByText('Ruth is superb.')).toBeInTheDocument();
    expect(screen.getByText('CEO, Acme')).toBeInTheDocument();
  });
});

describe('Places', () => {
  it('renders a photo card per country with derived years and roles', () => {
    render(<Places places={portfolio.places} experience={portfolio.experience} />);
    const cards = screen.getAllByRole('article');
    expect(cards.map((c) => within(c).getByRole('heading').textContent)).toEqual(['Kenya', 'Jordan', 'Kuwait']);
    expect(within(cards[2]).getByText('2015 – 2018')).toBeInTheDocument();
    expect(within(cards[2]).getByText('Front Desk Hostess & Events Coordinator')).toBeInTheDocument();
    expect(within(cards[1]).getByRole('img')).toHaveAttribute('alt', 'The Dead Sea and the hills beyond it under a hazy sky');
    expect(document.getElementById('places')).toHaveAttribute('data-bs-theme', 'dark');
  });
});

describe('Hero portrait', () => {
  it('shows initials while no real headshot is set', () => {
    render(<Hero profile={portfolio.profile} stats={portfolio.stats} />);
    expect(screen.getAllByText('RK').length).toBeGreaterThan(0);
    expect(screen.queryByRole('img', { name: /Ruth/ })).toBeNull();
  });

  it('shows the headshot once one is added to db.json', () => {
    const profile = { ...portfolio.profile, photo: { src: '/images/ruth.webp', alt: 'Ruth Kamau smiling at her desk' } };
    render(<Hero profile={profile} stats={portfolio.stats} />);
    expect(screen.getByRole('img', { name: 'Ruth Kamau smiling at her desk' })).toHaveAttribute('src', '/images/ruth.webp');
  });
});

describe('ToolsMarquee', () => {
  it('duplicates the list for the loop but hides the copy from assistive tech', () => {
    render(<ToolsMarquee tools={portfolio.tools} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(portfolio.tools.length);
    expect(document.querySelectorAll('.marquee__item')).toHaveLength(portfolio.tools.length * 2);
  });
});

describe('RotatingText', () => {
  it('cycles through roles with direct DOM writes and exposes all roles to screen readers', () => {
    vi.useFakeTimers();
    try {
      const roles = ['Executive Support', 'Travel Coordination'];
      render(<RotatingText items={roles} interval={1000} />);
      const word = screen.getByTestId('rotator');
      expect(word).toHaveTextContent('Executive Support');
      expect(screen.getByText('Executive Support, Travel Coordination')).toHaveClass('visually-hidden');

      act(() => vi.advanceTimersByTime(1000));
      expect(word).toHaveClass('is-leaving');
      act(() => vi.advanceTimersByTime(300));
      expect(word).toHaveTextContent('Travel Coordination');
      expect(word).not.toHaveClass('is-leaving');

      act(() => vi.advanceTimersByTime(1300));
      expect(word).toHaveTextContent('Executive Support');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('ScrollIndicators', () => {
  it('updates progress and back-to-top via direct DOM writes', async () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: window.innerHeight + 2000 });
    render(<ScrollIndicators />);
    const bar = screen.getByTestId('scroll-bar');
    const top = screen.getByRole('link', { name: 'Back to top', hidden: true });
    expect(top).not.toHaveClass('is-visible');

    window.scrollY = 1000;
    window.dispatchEvent(new Event('scroll'));
    await waitFor(() => expect(bar.style.transform).toBe('scaleX(0.5)'));
    expect(top).toHaveClass('is-visible');
    expect(top).toHaveAttribute('tabindex', '0');

    window.scrollY = 0;
    window.dispatchEvent(new Event('scroll'));
    await waitFor(() => expect(bar.style.transform).toBe('scaleX(0)'));
    expect(top).not.toHaveClass('is-visible');
    delete document.documentElement.scrollHeight;
  });
});

describe('Packages', () => {
  it('shows each plan with its price and the extras', async () => {
    const { default: Packages } = await import('./Packages');
    render(<Packages packages={portfolio.packages} />);
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Starter',
      'Core',
      'Full-Time',
      'Projects, pay as you go',
      'Try it for a week',
    ]);
    expect(screen.getByText('$1,100')).toBeInTheDocument();
    expect(screen.getByText('Most popular')).toBeInTheDocument();
  });

  it('renders nothing without plans', async () => {
    const { default: Packages } = await import('./Packages');
    const { container } = render(<Packages packages={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('Samples', () => {
  it('shows every sample with its preview, steps and PDF links', async () => {
    const { default: Samples } = await import('./Samples');
    render(<Samples samples={portfolio.samples} />);
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles).toHaveLength(8);
    expect(titles[0]).toBe('01Founder Inbox Triage System');
    expect(screen.getAllByText('The scenario')).toHaveLength(8);
    expect(screen.getByText(portfolio.samples.note)).toBeInTheDocument();
    const view = screen.getAllByRole('link', { name: /View sample/ });
    expect(view[0]).toHaveAttribute('href', '/samples/inbox-triage-system.pdf');
    expect(view[0]).toHaveAttribute('target', '_blank');
    expect(screen.getByAltText('Preview of the Investor Meeting Brief sample')).toHaveAttribute(
      'src',
      '/images/samples/investor-meeting-brief.webp',
    );
  });

  it('renders nothing without samples', async () => {
    const { default: Samples } = await import('./Samples');
    const { container } = render(<Samples samples={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });
});
