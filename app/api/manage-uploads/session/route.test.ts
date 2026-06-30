import { NextRequest } from 'next/server';
import { PUT } from './route';

jest.mock('@/lib/api', () => ({
  getBackendApiUrl: jest.fn(() => 'http://backend.test/api/v1/sessions/update/'),
}));

jest.mock('@/lib/server-only/logger', () => ({
  __esModule: true,
  default: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('@/lib/server-only/auth-utils', () => ({
  handleAuthError: jest.fn(() => null),
}));

describe('session route PUT', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a JSON error when the backend responds with HTML', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response('<!doctype html><html><body>Server error</body></html>', {
        status: 500,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      })
    ) as jest.Mock;

    const req = new NextRequest('http://localhost/api/manage-uploads/session', {
      method: 'PUT',
      body: JSON.stringify({ session_id: 1 }),
      headers: { 'content-type': 'application/json' },
    });

    const res = await PUT(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toContain('Server error');
  });
});
