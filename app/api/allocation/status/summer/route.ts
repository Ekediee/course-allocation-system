import { getBackendApiUrl } from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';
import logger from '@/lib/server-only/logger';
import { handleAuthError } from '@/lib/server-only/auth-utils';

export async function GET(req: NextRequest) {
    const url = req.nextUrl;
    const semesterName = url.searchParams.get('semesterName'); // e.g. /api/allocation/status?semesterName=Summer%202023
    logger.info({ url: req.url, method: req.method, semesterName }, 'Fetching allocation status');

    try {
        const response = await fetch(getBackendApiUrl(`/api/v1/allocation/status/summer/${semesterName}`), {
            cache: 'no-store',
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Cookie: req.headers.get('cookie') || '',
            }
        });

        if (response.ok) {
            const data = await response.json();
            logger.info({ message: 'Fetching allocation status successful', semesterName });
            return NextResponse.json(data, { status: 201 });
        } else {
            let errorData = null;
            try {
                errorData = await response.json();
            } catch {
                errorData = {};
            }
    
            // Check if token expired
            const authError = handleAuthError(response, errorData);
            if (authError) return authError; // auto-clears cookies
            logger.error({ message: 'Fetching allocation status failed', semesterName, error: errorData });
            return NextResponse.json(errorData, { status: response.status });
        }
    } catch (err) {
        logger.error({ err }, 'Fetching allocation status error');
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}