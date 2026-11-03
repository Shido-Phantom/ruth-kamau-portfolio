export const CV_URL = '/api/cv';

export async function fetchPortfolio(signal) {
  const res = await fetch('/api/portfolio', { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Could not load the portfolio (HTTP ${res.status}).`);
  return res.json();
}

// Read per call (not at import) so tests can switch modes with vi.stubEnv.
const contactMode = () => import.meta.env.VITE_CONTACT_MODE ?? 'api';

// Netlify Forms: the static <form name="contact" data-netlify> in index.html registers the
// form at deploy time; submissions are posted url-encoded to the site root.
async function sendViaNetlifyForms(payload) {
  const body = new URLSearchParams({ 'form-name': 'contact', ...payload });
  const res = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  return { ok: res.ok, status: res.status, errors: {} };
}

export async function sendMessage(payload) {
  if (contactMode() === 'netlify') return sendViaNetlifyForms(payload);
  const res = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, errors: body.errors ?? {} };
}
