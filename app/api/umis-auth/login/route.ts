import { getBackendApiUrl } from '@/lib/api';
import { NextResponse } from 'next/server';
import logger from '@/lib/server-only/logger';
import { handleAuthError } from '@/lib/server-only/auth-utils';

export const POST = async (req: any) => {

  const reqBody = await req.json()
  logger.info({url: req.url, method: req.method, message: 'UMIS login attempt', umisId: reqBody.umisid });

  try {
    const res = await fetch(getBackendApiUrl('/api/v1/auth/umis/login'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reqBody),
    });

    let errorData = null;
    if (!res.ok) {
      try {
        // Read the response body as text first (consumes the stream safely)
        const textResponse = await res.text();
        
        // Attempt to parse the text as JSON
        try {
          errorData = textResponse ? JSON.parse(textResponse) : {};
        } catch {
          // If parsing fails, it's plain text/HTML (e.g., a 500 Server Error)
          errorData = textResponse;
        }
      } catch {
        // Fallback in case reading the response body fails completely
        errorData = {};
      }

      // Check if token expired
      // const authError = handleAuthError(res, errorData);
      // if (authError) return authError;

      logger.error({ message: 'UMIS login failed', umisId: reqBody.umisid, error: errorData });
      return NextResponse.json({ error: errorData.msg || 'Login Failed' }, { status: res.status });
    }

    const data = await res.json();
    const user = {
      name: data.user.name,
      role: data.user.role,
      department: data.user.department,
      email: data.user.email,
    }
    
    logger.info({ message: 'UMIS login successful', user });
    const response = NextResponse.json({
      user,
      message: 'Login successful', 
    });
    
    response.cookies.set('access_token_cookie', data.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24,
    });

    response.cookies.set('name', user.name, {
      path: '/',
      sameSite: 'lax',
    });
    response.cookies.set('role', user.role, {
      path: '/',
      sameSite: 'lax',
    });
    response.cookies.set('department', user.department, {
      path: '/',
      sameSite: 'lax',
    });
    response.cookies.set('email', user.email, {
      path: '/',
      sameSite: 'lax',
    });
    response.cookies.set('utoken', data.utoken, {
      path: '/',
      sameSite: 'lax',
    });
    response.cookies.set('uid', data.uid, {
      path: '/',
      sameSite: 'lax',
    });

    return response;
  } catch (err) {
    logger.error({ err }, 'UMIS login error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
