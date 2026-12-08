'use client';

import React, { useMemo, useState } from 'react';
import { Loader2, Play, RotateCcw } from 'lucide-react';
import { ApiEndpointDoc } from '@/data/api-docs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CodeBlock } from './CodeBlock';

interface ApiPlaygroundProps {
  endpoint: ApiEndpointDoc;
  baseUrl: string;
}

interface PlaygroundResult {
  status: number | null;
  statusText: string;
  durationMs: number;
  bodyText: string;
  corsOrigin?: string | null;
  error?: string;
}

export const ApiPlayground: React.FC<ApiPlaygroundProps> = ({ endpoint, baseUrl }) => {
  const [method, setMethod] = useState<'GET' | 'POST'>(endpoint.playground.defaultMethod);
  const [values, setValues] = useState<Record<string, string>>(endpoint.playground.defaultValues);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PlaygroundResult | null>(null);

  const requestPreview = useMemo(() => {
    const trimmedSession = (values.session || '').trim();
    const trimmedSemester = (values.semester || '').trim();

    if (method === 'GET') {
      const params = new URLSearchParams();
      if (trimmedSession) params.set('session', trimmedSession);
      if (trimmedSemester) params.set('semester', trimmedSemester);
      const query = params.toString();
      return `${baseUrl}${endpoint.path}${query ? `?${query}` : ''}`;
    }

    const payload: Record<string, string> = {};
    if (trimmedSession) payload.session = trimmedSession;
    if (trimmedSemester) payload.semester = trimmedSemester;
    return JSON.stringify(payload, null, 2);
  }, [baseUrl, endpoint.path, method, values]);

  const handleFieldChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setMethod(endpoint.playground.defaultMethod);
    setValues(endpoint.playground.defaultValues);
    setResult(null);
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    const startTime = performance.now();

    try {
      const trimmedSession = (values.session || '').trim();
      const trimmedSemester = (values.semester || '').trim();
      let response: Response;

      if (method === 'GET') {
        const params = new URLSearchParams();
        if (trimmedSession) params.set('session', trimmedSession);
        if (trimmedSemester) params.set('semester', trimmedSemester);
        const query = params.toString();
        const url = `${baseUrl}${endpoint.path}${query ? `?${query}` : ''}`;

        response = await fetch(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
        });
      } else {
        const payload: Record<string, string> = {};
        if (trimmedSession) payload.session = trimmedSession;
        if (trimmedSemester) payload.semester = trimmedSemester;

        response = await fetch(`${baseUrl}${endpoint.path}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });
      }

      const durationMs = Math.round(performance.now() - startTime);
      const rawText = await response.text();
      let formattedBody = rawText;

      try {
        formattedBody = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        // Keep raw text when response is not valid JSON
      }

      setResult({
        status: response.status,
        statusText: response.statusText,
        durationMs,
        bodyText: formattedBody || '(empty response body)',
        corsOrigin: response.headers.get('access-control-allow-origin'),
      });
    } catch (err) {
      const durationMs = Math.round(performance.now() - startTime);
      setResult({
        status: null,
        statusText: 'Network Error',
        durationMs,
        bodyText: '',
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach the API endpoint. Check network connectivity or target host.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadgeClasses = (status: number | null) => {
    if (status === null) return 'bg-red-100 text-red-800 border-red-200';
    if (status >= 200 && status < 300) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (status >= 400 && status < 500) return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <Card className="border-blue-200/80 shadow-sm">
      <CardHeader className="bg-slate-50/70 border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg text-slate-900">Try It Out</CardTitle>
            <CardDescription className="mt-1">
              Send a live request directly from your browser to inspect the real API response.
            </CardDescription>
          </div>
          <div className="inline-flex rounded-lg border bg-white p-1" role="tablist" aria-label="Playground HTTP method">
            {(['GET', 'POST'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={method === m}
                onClick={() => setMethod(m)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  method === m
                    ? m === 'GET'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-blue-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6 space-y-5">
        <form onSubmit={handleSendRequest} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {endpoint.playground.fields.map((field) => (
              <div key={field.name} className="space-y-1.5">
                <Label htmlFor={`playground-${field.name}`} className="text-sm font-medium text-slate-800">
                  {field.label}
                  {field.required ? (
                    <span className="ml-1 text-xs font-semibold text-red-600">*required</span>
                  ) : (
                    <span className="ml-1 text-xs font-normal text-slate-500">(optional)</span>
                  )}
                </Label>
                <Input
                  id={`playground-${field.name}`}
                  value={values[field.name] ?? ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="font-mono text-sm"
                />
                <p className="text-xs text-slate-500">{field.helperText}</p>
              </div>
            ))}
          </div>

          <div className="rounded-md border bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <Badge
                variant="outline"
                className={
                  method === 'GET'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-blue-300 bg-blue-50 text-blue-700'
                }
              >
                {method}
              </Badge>
              <span>Target Request Preview</span>
            </div>
            {method === 'GET' ? (
              <p className="font-mono text-xs text-slate-800 break-all">{requestPreview}</p>
            ) : (
              <div className="space-y-1">
                <p className="font-mono text-xs text-slate-800 break-all">
                  {baseUrl}
                  {endpoint.path}
                </p>
                <pre className="rounded bg-slate-900 p-2.5 text-xs font-mono text-slate-100 overflow-x-auto">
                  {requestPreview}
                </pre>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-blue-800 hover:bg-blue-900 text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending Request...</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>Send {method} Request</span>
                </>
              )}
            </Button>

            <Button type="button" variant="outline" onClick={handleReset} disabled={isLoading}>
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </Button>
          </div>
        </form>

        {result && (
          <div className="space-y-3 pt-2 border-t">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">Response</span>
                <Badge variant="outline" className={getStatusBadgeClasses(result.status)}>
                  {result.status !== null ? `${result.status} ${result.statusText}` : result.statusText}
                </Badge>
                <span className="text-xs text-slate-500">{result.durationMs} ms</span>
              </div>
              {result.corsOrigin && (
                <span className="text-xs font-mono text-slate-500">
                  Access-Control-Allow-Origin: {result.corsOrigin}
                </span>
              )}
            </div>

            {result.error ? (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                {result.error}
              </div>
            ) : (
              <CodeBlock code={result.bodyText} label="JSON Response" maxHeightClass="max-h-[420px]" />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
