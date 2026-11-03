export const CV_URL = '/api/cv';

export async function fetchPortfolio(signal) {
  const res = await fetch('/api/portfolio', { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Could not load the portfolio (HTTP ${res.status}).`);
  return res.json();
}

export async function sendMessage(payload) {
  const res = await fetch('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, errors: body.errors ?? {} };
}
