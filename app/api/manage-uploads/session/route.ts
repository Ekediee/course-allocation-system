import { getBackendApiUrl } from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';
import logger from '@/lib/server-only/logger';
import { handleAuthError } from '@/lib/server-only/auth-utils';

const parseBackendResponse = async (res: Response) => {
  const contentType = res.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }

  try {
    const text = await res.text();
    if (!text) return null;

    try {
      return JSON.parse(text);
    } catch {
      return { message: text };
    }
  } catch {
    return null;
  }
};

// POST Session data
export const POST = async (req: NextRequest) => {
  const reqBody = await req.json();
  logger.info({url: req.url, method: req.method, message: 'Creating session', session: reqBody });
  try {

    const res = await fetch(getBackendApiUrl('/api/v1/sessions/init'), {
      cache: 'no-store',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.get('cookie') || '',
      },
      body: JSON.stringify(reqBody),
    });

    const data = await parseBackendResponse(res);

    if (!res.ok) {
      logger.error({ message: 'Creating session failed', session: reqBody, error: data });
      return NextResponse.json({ error: data?.error || data?.message || 'Failed to activate session' }, { status: res.status });
    }

    logger.info({ message: 'Creating session successful', session: data });
    return NextResponse.json(data || {});
  } catch (err) {
    logger.error({ err }, 'Creating session error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
};

// GET Session data
export const GET = async (req: NextRequest) => {
  logger.info({url: req.url, method: req.method, message: 'Fetching active session' });
  try {

    const res = await fetch(getBackendApiUrl('/api/v1/sessions/active'), {
      cache: 'no-store',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.get('cookie') || '',
      },
    });

    const data = await parseBackendResponse(res);

    if (!res.ok) {
      // Check if token expired
      const authError = handleAuthError(res, data);
      if (authError) return authError; // auto-clears cookies

      logger.error({ message: 'Fetching active session failed', error: data });
      return NextResponse.json({ error: data?.error || data?.message || 'Failed to fetch session' }, { status: res.status });
    }

    logger.info({ message: 'Fetching active session successful' });
    return NextResponse.json(data || {});
  } catch (err) {
    logger.error({ err }, 'Fetching active session error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
};

export const PUT = async (req: NextRequest) => {
    const reqBody = await req.json();
    logger.info({url: req.url, method: req.method, message: 'Updating session', session: reqBody });
    try {
  
      const res = await fetch(getBackendApiUrl('/api/v1/sessions/update'), {
        cache: 'no-store',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: req.headers.get('cookie') || '',
        },
        body: JSON.stringify(reqBody),
      });
  
      const data = await parseBackendResponse(res);
  
      if (!res.ok) {
        // Check if token expired
        const authError = handleAuthError(res, data);
        if (authError) return authError; // auto-clears cookies

        logger.error({ message: 'Updating session failed', session: reqBody, error: data });
        return NextResponse.json({ error: data?.error || data?.message || 'Failed to update session' }, { status: res.status });
      }
  
      logger.info({ message: 'Updating session successful', session: data });
      return NextResponse.json(data || {});
    } catch (err) {
      logger.error({ err }, 'Updating session error');
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
  };