import { getBackendApiUrl } from '@/lib/api';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import logger from '@/lib/server-only/logger';

export interface AllocatedLecturer {
  // id: number;
  staff_id: string;
  name: string;
}

export interface CourseAllocationItem {
  // allocation_id: number;
  // course_id: number;
  code: string;
  title: string;
  unit: number;
  group_name: string;
  class_option: string;
  lecturer: AllocatedLecturer;
}

export interface ProgramAllocation {
  // id: number;
  name: string;
  courses: CourseAllocationItem[];
}

export interface SemesterAllocation {
  // id: number;
  name: string;
  programs: ProgramAllocation[];
}

export interface AllocationBySessionSemesterResponse {
  session: {
    // id: number;
    name: string;
  };
  semesters: SemesterAllocation[];
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};

const postPayloadSchema = z.object({
  session: z
    .string({ message: 'Missing or invalid required field: session' })
    .trim()
    .min(1, { message: 'Missing or invalid required field: session' }),
  semester: z
    .string({ message: 'Invalid field: semester must be a string' })
    .trim()
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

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

export const OPTIONS = async () => {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
};

const omitFields = (obj: Record<string, unknown>, keys: string[]) => {
  const copy: Record<string, unknown> = { ...obj };
  for (const key of keys) {
    delete copy[key];
  }
  return copy;
};

const sanitizeAllocationPayload = (data: unknown): unknown => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return data ?? {};
  }

  const payload = data as Record<string, unknown>;
  const sanitized: Record<string, unknown> = { ...payload };

  if (payload.session && typeof payload.session === 'object' && !Array.isArray(payload.session)) {
    sanitized.session = omitFields(payload.session as Record<string, unknown>, ['id']);
  }

  if (Array.isArray(payload.semesters)) {
    sanitized.semesters = payload.semesters.map((semester) => {
      if (!semester || typeof semester !== 'object' || Array.isArray(semester)) {
        return semester;
      }
      const sanitizedSemester = omitFields(semester as Record<string, unknown>, ['id']);

      if (Array.isArray(sanitizedSemester.programs)) {
        sanitizedSemester.programs = sanitizedSemester.programs.map((program) => {
          if (!program || typeof program !== 'object' || Array.isArray(program)) {
            return program;
          }
          const sanitizedProgram = omitFields(program as Record<string, unknown>, ['id']);

          if (Array.isArray(sanitizedProgram.courses)) {
            sanitizedProgram.courses = sanitizedProgram.courses.map((course) => {
              if (!course || typeof course !== 'object' || Array.isArray(course)) {
                return course;
              }
              const sanitizedCourse = omitFields(course as Record<string, unknown>, [
                'allocation_id',
                'course_id',
              ]);

              if (
                sanitizedCourse.lecturer &&
                typeof sanitizedCourse.lecturer === 'object' &&
                !Array.isArray(sanitizedCourse.lecturer)
              ) {
                sanitizedCourse.lecturer = omitFields(
                  sanitizedCourse.lecturer as Record<string, unknown>,
                  ['id']
                );
              }

              return sanitizedCourse;
            });
          }

          return sanitizedProgram;
        });
      }

      return sanitizedSemester;
    });
  }

  return sanitized;
};

const fetchAllocationsFromBackend = async (session: string, semester?: string) => {
  try {
    const queryParts = [`session=${encodeURIComponent(session)}`];
    if (semester) {
      queryParts.push(`semester=${encodeURIComponent(semester)}`);
    }

    const backendUrl = `${getBackendApiUrl('/api/v1/allocation/by-session-semester-name')}?${queryParts.join('&')}`;

    const res = await fetch(backendUrl, {
      cache: 'no-store',
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    const data = await parseBackendResponse(res);

    if (!res.ok) {
      logger.error({
        message: 'Fetching course allocations by session and semester name failed',
        session,
        semester,
        status: res.status,
        error: data,
      });
      return NextResponse.json(
        { error: data?.error || data?.message || 'Failed to fetch course allocations' },
        { status: res.status, headers: corsHeaders }
      );
    }

    logger.info({
      message: 'Fetching course allocations by session and semester name successful',
      session,
      semester,
    });
    return NextResponse.json(sanitizeAllocationPayload(data), { status: 200, headers: corsHeaders });
  } catch (err) {
    logger.error({ err }, 'Fetching course allocations by session and semester name error');
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500, headers: corsHeaders }
    );
  }
};

export const GET = async (req: NextRequest) => {
  const session = req.nextUrl.searchParams.get('session')?.trim();
  const semester = req.nextUrl.searchParams.get('semester')?.trim();

  logger.info({
    url: req.url,
    method: req.method,
    session,
    semester,
    message: 'Fetching course allocations by session and semester name',
  });

  if (!session) {
    const errorMessage = 'Missing required query parameter: session';
    logger.error({
      message: 'Fetching course allocations by session and semester name failed',
      error: errorMessage,
    });
    return NextResponse.json(
      { error: errorMessage },
      { status: 400, headers: corsHeaders }
    );
  }

  return fetchAllocationsFromBackend(session, semester);
};

export const POST = async (req: NextRequest) => {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    const errorMessage = 'Invalid JSON payload';
    logger.error({
      url: req.url,
      method: req.method,
      message: 'Fetching course allocations by session and semester name failed',
      error: errorMessage,
    });
    return NextResponse.json(
      { error: errorMessage },
      { status: 400, headers: corsHeaders }
    );
  }

  const parsed = postPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    const errorMessage =
      parsed.error.issues[0]?.message || 'Invalid request payload';
    logger.error({
      url: req.url,
      method: req.method,
      message: 'Fetching course allocations by session and semester name failed',
      error: errorMessage,
    });
    return NextResponse.json(
      { error: errorMessage },
      { status: 400, headers: corsHeaders }
    );
  }

  const { session, semester } = parsed.data;
  logger.info({
    url: req.url,
    method: req.method,
    session,
    semester,
    message: 'Fetching course allocations by session and semester name',
  });

  return fetchAllocationsFromBackend(session, semester);
};
