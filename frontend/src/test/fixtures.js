import { vi } from 'vitest';
import db from '../../../db.json';

const { messages: _messages, ...publicData } = db;

export const portfolio = publicData;

export function jsonResponse(body, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  );
}

export function stubFetch(impl) {
  const fetchMock = vi.fn(impl);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
