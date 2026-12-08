/** @jest-environment node */
import { NextRequest } from 'next/server';
import { GET, OPTIONS, POST } from './route';

jest.mock('@/lib/api', () => ({
  getBackendApiUrl: jest.fn(
    (path: string) => `http://backend.test${path}`
  ),
}));

jest.mock('@/lib/server-only/logger', () => ({
  __esModule: true,
  default: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

const samplePayload = {
  session: {
    id: 1,
    name: '2025/2026',
  },
  semesters: [
    {
      id: 1,
      name: 'First Semester',
      programs: [
        {
          id: 3,
          name: 'Computer Science',
          courses: [
            {
              allocation_id: 42,
              course_id: 105,
              code: 'COSC 201',
              title: 'Computer Programming I',
              unit: 3,
              group_name: 'Group A',
              class_option: 'Main',
              lecturer: {
                id: 12,
                staff_id: 'STF001',
                name: 'Dr. Jane Doe',
              },
            },
          ],
        },
      ],
    },
  ],
};

const expectedSanitizedPayload = {
  session: {
    name: '2025/2026',
  },
  semesters: [
    {
      name: 'First Semester',
      programs: [
        {
          name: 'Computer Science',
          courses: [
            {
              code: 'COSC 201',
              title: 'Computer Programming I',
              unit: 3,
              group_name: 'Group A',
              class_option: 'Main',
              lecturer: {
                staff_id: 'STF001',
                name: 'Dr. Jane Doe',
              },
            },
          ],
        },
      ],
    },
  ],
};

describe('GET /api/allocation/by-session-semester-name', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 400 when session query parameter is missing', async () => {
    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name'
    );

    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe('Missing required query parameter: session');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('fetches allocations when only session is provided', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response(JSON.stringify(samplePayload), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    ) as jest.Mock;

    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name?session=2025/2026'
    );

    const res = await GET(req);
    const body = await res.json();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://backend.test/api/v1/allocation/by-session-semester-name?session=2025%2F2026',
      {
        cache: 'no-store',
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      }
    );
    expect(res.status).toBe(200);
    expect(body).toEqual(expectedSanitizedPayload);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('fetches allocations when both session and semester are provided', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response(JSON.stringify(samplePayload), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    ) as jest.Mock;

    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name?session=2025/2026&semester=First%20Semester'
    );

    const res = await GET(req);
    const body = await res.json();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://backend.test/api/v1/allocation/by-session-semester-name?session=2025%2F2026&semester=First%20Semester',
      {
        cache: 'no-store',
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      }
    );
    expect(res.status).toBe(200);
    expect(body).toEqual(expectedSanitizedPayload);
  });

  it('propagates JSON error responses from the backend', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Session not found' }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      })
    ) as jest.Mock;

    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name?session=2099/2100'
    );

    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body.error).toBe('Session not found');
  });

  it('returns a JSON error when the backend responds with HTML', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response('<!doctype html><html><body>Server error</body></html>', {
        status: 500,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      })
    ) as jest.Mock;

    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name?session=2025/2026'
    );

    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body.error).toContain('Server error');
  });

  it('handles CORS preflight OPTIONS requests', async () => {
    const res = await OPTIONS();

    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Access-Control-Allow-Methods')).toBe('GET, POST, OPTIONS');
  });
});

describe('POST /api/allocation/by-session-semester-name', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 400 when body is invalid JSON', async () => {
    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{invalid-json',
      }
    );

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe('Invalid JSON payload');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('returns 400 when session is missing in JSON payload', async () => {
    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ semester: 'First Semester' }),
      }
    );

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe('Missing or invalid required field: session');
  });

  it('returns 400 when semester is not a string', async () => {
    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ session: '2025/2026', semester: 1 }),
      }
    );

    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe('Invalid field: semester must be a string');
  });

  it('fetches allocations when only session is sent in JSON payload', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response(JSON.stringify(samplePayload), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    ) as jest.Mock;

    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ session: '2025/2026' }),
      }
    );

    const res = await POST(req);
    const body = await res.json();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://backend.test/api/v1/allocation/by-session-semester-name?session=2025%2F2026',
      {
        cache: 'no-store',
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      }
    );
    expect(res.status).toBe(200);
    expect(body).toEqual(expectedSanitizedPayload);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });

  it('fetches allocations when both session and semester are sent in JSON payload', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      new Response(JSON.stringify(samplePayload), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    ) as jest.Mock;

    const req = new NextRequest(
      'http://localhost/api/allocation/by-session-semester-name',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          session: '2025/2026',
          semester: 'First Semester',
        }),
      }
    );

    const res = await POST(req);
    const body = await res.json();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://backend.test/api/v1/allocation/by-session-semester-name?session=2025%2F2026&semester=First%20Semester',
      {
        cache: 'no-store',
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      }
    );
    expect(res.status).toBe(200);
    expect(body).toEqual(expectedSanitizedPayload);
  });
});
