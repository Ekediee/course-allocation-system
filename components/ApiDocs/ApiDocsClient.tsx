'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Globe,
  Info,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  API_ENDPOINTS,
  CodeLanguageId,
  HttpMethod,
  PRODUCTION_BASE_URL,
} from '@/data/api-docs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import CopyRight from '@/components/CopyRight';
import { CodeBlock } from './CodeBlock';
import { ApiPlayground } from './ApiPlayground';

const METHOD_BADGE_STYLES: Record<HttpMethod, string> = {
  GET: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  POST: 'border-blue-300 bg-blue-50 text-blue-700',
  PUT: 'border-amber-300 bg-amber-50 text-amber-700',
  PATCH: 'border-purple-300 bg-purple-50 text-purple-700',
  DELETE: 'border-red-300 bg-red-50 text-red-700',
  OPTIONS: 'border-slate-300 bg-slate-100 text-slate-700',
};

const PAGE_SECTIONS = [
  { id: 'overview', label: 'Overview & Quick Reference' },
  { id: 'request', label: 'Request Specification' },
  { id: 'examples', label: 'Code Examples' },
  { id: 'playground', label: 'Try It Out' },
  { id: 'response', label: 'Sample Response' },
  { id: 'errors', label: 'Error Responses' },
  { id: 'cors', label: 'CORS & Verification' },
];

export const ApiDocsClient: React.FC = () => {
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(API_ENDPOINTS[0].id);
  const [baseUrlMode, setBaseUrlMode] = useState<'production' | 'current'>('production');
  const [currentOrigin, setCurrentOrigin] = useState<string>(PRODUCTION_BASE_URL);
  const [activeRequestMethod, setActiveRequestMethod] = useState<'GET' | 'POST'>('GET');
  const [activeExampleMethod, setActiveExampleMethod] = useState<'GET' | 'POST'>('GET');
  const [activeLanguage, setActiveLanguage] = useState<CodeLanguageId>('curl');
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      setCurrentOrigin(window.location.origin);
    }
  }, []);

  const activeBaseUrl =
    baseUrlMode === 'current' ? currentOrigin : PRODUCTION_BASE_URL;

  const selectedEndpoint = useMemo(
    () =>
      API_ENDPOINTS.find((ep) => ep.id === selectedEndpointId) || API_ENDPOINTS[0],
    [selectedEndpointId]
  );

  const groupedEndpoints = useMemo(() => {
    return API_ENDPOINTS.reduce<Record<string, typeof API_ENDPOINTS>>((acc, ep) => {
      if (!acc[ep.category]) {
        acc[ep.category] = [];
      }
      acc[ep.category].push(ep);
      return acc;
    }, {});
  }, []);

  const activeRequestSpec =
    selectedEndpoint.methodSpecs.find((s) => s.method === activeRequestMethod) ||
    selectedEndpoint.methodSpecs[0];

  const activeExampleSpec =
    selectedEndpoint.methodSpecs.find((s) => s.method === activeExampleMethod) ||
    selectedEndpoint.methodSpecs[0];

  const activeCodeExample =
    activeExampleSpec.codeExamples.find((ex) => ex.id === activeLanguage) ||
    activeExampleSpec.codeExamples[0];

  const fullEndpointUrl = `${activeBaseUrl}${selectedEndpoint.path}`;

  const handleCopyFullUrl = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullEndpointUrl);
      }
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 border border-blue-100">
              <Image
                src="/images/bu_logo.png"
                alt="Babcock University Logo"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-blue-900 leading-tight">
                  Course Allocation API
                </h1>
                <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-800 text-[11px]">
                  Developer Docs
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Babcock University &bull; Public Integration Reference
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Base URL Toggle */}
            <div
              className="inline-flex items-center rounded-lg border bg-slate-100 p-0.5 text-xs"
              role="group"
              aria-label="Base URL environment"
            >
              <button
                type="button"
                onClick={() => setBaseUrlMode('production')}
                aria-pressed={baseUrlMode === 'production'}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  baseUrlMode === 'production'
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Production URL
              </button>
              <button
                type="button"
                onClick={() => setBaseUrlMode('current')}
                aria-pressed={baseUrlMode === 'current'}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  baseUrlMode === 'current'
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Current Host
              </button>
            </div>

            {/* <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-800 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portal Login</span>
            </Link> */}
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <BookOpen className="h-4 w-4 text-blue-800" />
                  <span>Available Endpoints</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(groupedEndpoints).map(([category, endpoints]) => (
                  <div key={category} className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {category}
                    </p>
                    <div className="space-y-1">
                      {endpoints.map((ep) => {
                        const isSelected = ep.id === selectedEndpoint.id;
                        return (
                          <button
                            key={ep.id}
                            type="button"
                            onClick={() => setSelectedEndpointId(ep.id)}
                            className={`w-full rounded-md px-3 py-2 text-left transition-colors ${
                              isSelected
                                ? 'bg-blue-50 text-blue-900 border border-blue-200'
                                : 'text-slate-700 hover:bg-slate-100 border border-transparent'
                            }`}
                          >
                            <div className="text-sm font-medium">{ep.shortTitle}</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {ep.supportedMethods
                                .filter((m) => m !== 'OPTIONS')
                                .map((m) => (
                                  <span
                                    key={m}
                                    className={`rounded border px-1.5 py-0.5 text-[10px] font-mono font-semibold ${METHOD_BADGE_STYLES[m]}`}
                                  >
                                    {m}
                                  </span>
                                ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-500">
                  Additional public endpoints will be published here as they become available.
                </div>
              </CardContent>
            </Card>

            <Card className="hidden lg:block shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  On This Page
                </CardTitle>
              </CardHeader>
              <CardContent>
                <nav className="flex flex-col space-y-1">
                  {PAGE_SECTIONS.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="rounded px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-blue-800 transition-colors"
                    >
                      {section.label}
                    </a>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </aside>

          {/* Main Documentation Content */}
          <main className="space-y-8 min-w-0">
            {/* Hero / Overview Section */}
            <section id="overview" className="scroll-mt-24 space-y-5">
              <div className="rounded-xl border bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-800">
                    {selectedEndpoint.category}
                  </Badge>
                  {selectedEndpoint.supportedMethods.map((method) => (
                    <Badge
                      key={method}
                      variant="outline"
                      className={`font-mono ${METHOD_BADGE_STYLES[method]}`}
                    >
                      {method}
                    </Badge>
                  ))}
                </div>

                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    {selectedEndpoint.title}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {selectedEndpoint.overview}
                  </p>
                </div>

                {/* Full Endpoint URL Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe className="h-4 w-4 shrink-0 text-blue-800" />
                    <code className="text-xs sm:text-sm font-mono text-slate-900 break-all">
                      {fullEndpointUrl}
                    </code>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyFullUrl}
                    className="shrink-0 self-start sm:self-auto"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied URL</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </Button>
                </div>

                {/* Quick Reference Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-lg border bg-slate-50/70 p-3">
                    <p className="text-xs font-medium text-slate-500">Base URL</p>
                    <p className="mt-1 font-mono text-xs text-slate-900 break-all">{activeBaseUrl}</p>
                  </div>
                  <div className="rounded-lg border bg-slate-50/70 p-3">
                    <p className="text-xs font-medium text-slate-500">Endpoint Path</p>
                    <p className="mt-1 font-mono text-xs text-slate-900 break-all">
                      {selectedEndpoint.path}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-slate-50/70 p-3">
                    <p className="text-xs font-medium text-slate-500">Authentication</p>
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      {selectedEndpoint.authentication}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-slate-50/70 p-3">
                    <p className="text-xs font-medium text-slate-500">Response Format</p>
                    <p className="mt-1 font-mono text-xs text-slate-900">
                      {selectedEndpoint.responseFormat}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-slate-50/70 p-3">
                    <p className="text-xs font-medium text-slate-500">Caching</p>
                    <p className="mt-1 text-xs text-slate-900">{selectedEndpoint.caching}</p>
                  </div>
                  <div className="rounded-lg border bg-slate-50/70 p-3">
                    <p className="text-xs font-medium text-slate-500">CORS</p>
                    <p className="mt-1 text-xs text-slate-900">{selectedEndpoint.corsSummary}</p>
                  </div>
                </div>
              </div>

              {/* Choosing between GET and POST */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedEndpoint.methodSpecs.map((spec) => (
                  <Card key={spec.method} className="shadow-sm">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-sm">
                        <Badge variant="outline" className={`font-mono ${METHOD_BADGE_STYLES[spec.method]}`}>
                          {spec.method}
                        </Badge>
                        <span>When to use {spec.method}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-600 leading-relaxed">{spec.whenToUse}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Request Specification Section */}
            <section id="request" className="scroll-mt-24">
              <Card className="shadow-sm">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle className="text-xl text-slate-900">Request Specification</CardTitle>
                      <CardDescription className="mt-1">
                        Choose between query parameters (GET) or a JSON request body (POST).
                      </CardDescription>
                    </div>
                    <div
                      className="inline-flex rounded-lg border bg-slate-100 p-1"
                      role="tablist"
                      aria-label="Request specification method"
                    >
                      {selectedEndpoint.methodSpecs.map((spec) => (
                        <button
                          key={spec.method}
                          type="button"
                          role="tab"
                          aria-selected={activeRequestMethod === spec.method}
                          onClick={() => setActiveRequestMethod(spec.method)}
                          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                            activeRequestMethod === spec.method
                              ? 'bg-white text-blue-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {spec.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">HTTP Request Structure</h3>
                    <CodeBlock
                      code={activeRequestSpec.getHttpPreview(activeBaseUrl)}
                      label={`HTTP ${activeRequestSpec.method}`}
                    />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">
                      {activeRequestSpec.paramSectionTitle}
                    </h3>
                    <div className="rounded-lg border overflow-hidden">
                      <Table>
                        <TableHeader className="bg-slate-50">
                          <TableRow>
                            <TableHead>Parameter</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Required</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Example</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activeRequestSpec.params.map((param) => (
                            <TableRow key={param.name}>
                              <TableCell className="font-mono font-semibold text-slate-900">
                                {param.name}
                              </TableCell>
                              <TableCell className="font-mono text-xs text-slate-600">
                                {param.type}
                              </TableCell>
                              <TableCell>
                                {param.required ? (
                                  <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
                                    Required
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-600">
                                    Optional
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-slate-600">{param.description}</TableCell>
                              <TableCell className="font-mono text-xs text-blue-800 whitespace-nowrap">
                                {param.example}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  {activeRequestSpec.note && (
                    <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-sm text-blue-900">
                      <Info className="h-4 w-4 mt-0.5 shrink-0 text-blue-700" />
                      <p>{activeRequestSpec.note}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Code Examples Section */}
            <section id="examples" className="scroll-mt-24">
              <Card className="shadow-sm">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
                        <Code2 className="h-5 w-5 text-blue-800" />
                        <span>Code Examples</span>
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Ready-to-run snippets using the currently selected Base URL ({activeBaseUrl}).
                      </CardDescription>
                    </div>

                    <div
                      className="inline-flex rounded-lg border bg-slate-100 p-1"
                      role="tablist"
                      aria-label="Code example HTTP method"
                    >
                      {selectedEndpoint.methodSpecs.map((spec) => (
                        <button
                          key={spec.method}
                          type="button"
                          role="tab"
                          aria-selected={activeExampleMethod === spec.method}
                          onClick={() => setActiveExampleMethod(spec.method)}
                          className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                            activeExampleMethod === spec.method
                              ? 'bg-white text-blue-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {spec.method}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="tablist"
                    aria-label="Programming language"
                  >
                    {activeExampleSpec.codeExamples.map((example) => (
                      <button
                        key={example.id}
                        type="button"
                        role="tab"
                        aria-selected={activeLanguage === example.id}
                        onClick={() => setActiveLanguage(example.id)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          activeLanguage === example.id
                            ? 'border-blue-800 bg-blue-800 text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {example.label}
                      </button>
                    ))}
                  </div>

                  <CodeBlock
                    code={activeCodeExample.getCode(activeBaseUrl)}
                    label={`${activeExampleMethod} — ${activeCodeExample.label}`}
                  />
                </CardContent>
              </Card>
            </section>

            {/* Interactive Playground Section */}
            {selectedEndpoint.playground.enabled && (
              <section id="playground" className="scroll-mt-24">
                <ApiPlayground endpoint={selectedEndpoint} baseUrl={activeBaseUrl} />
              </section>
            )}

            {/* Sample Response Section */}
            <section id="response" className="scroll-mt-24">
              <Card className="shadow-sm">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-xl text-slate-900">Sample Response</CardTitle>
                      <CardDescription className="mt-1">
                        Data hierarchy returned by both GET and POST requests on success.
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800 font-mono">
                      {selectedEndpoint.sampleResponseStatus}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">Sample JSON Payload</h3>
                    <CodeBlock
                      code={JSON.stringify(selectedEndpoint.sampleResponse, null, 2)}
                      label={`JSON (${selectedEndpoint.sampleResponseStatus})`}
                    />
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Error Responses Section */}
            <section id="errors" className="scroll-mt-24">
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl text-slate-900">Error Responses &amp; Troubleshooting</CardTitle>
                  <CardDescription className="mt-1">
                    All error responses return JSON in the shape{' '}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                      {'{ "error": "<message>" }'}
                    </code>
                    .
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead>HTTP Status</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Example Response Body</TableHead>
                          <TableHead>Cause</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedEndpoint.errors.map((errItem, idx) => (
                          <TableRow key={`${errItem.status}-${idx}`}>
                            <TableCell className="whitespace-nowrap">
                              <Badge
                                variant="outline"
                                className={
                                  errItem.status >= 500
                                    ? 'border-red-200 bg-red-50 text-red-700 font-mono'
                                    : 'border-amber-200 bg-amber-50 text-amber-800 font-mono'
                                }
                              >
                                {errItem.status} {errItem.statusText}
                              </Badge>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              <div className="flex gap-1">
                                {errItem.methods.map((m) => (
                                  <Badge
                                    key={m}
                                    variant="outline"
                                    className={`font-mono text-[11px] ${METHOD_BADGE_STYLES[m]}`}
                                  >
                                    {m}
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-slate-800">
                              {errItem.exampleBody}
                            </TableCell>
                            <TableCell className="text-slate-600">{errItem.cause}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* CORS & Verification Section */}
            <section id="cors" className="scroll-mt-24 space-y-6">
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
                    <ShieldCheck className="h-5 w-5 text-emerald-700" />
                    <span>CORS &amp; Browser Integration</span>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Cross-origin browser requests are supported out of the box.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead>Response Header</TableHead>
                          <TableHead>Value</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedEndpoint.cors.headers.map((header) => (
                          <TableRow key={header.name}>
                            <TableCell className="font-mono text-xs font-semibold text-slate-900">
                              {header.name}
                            </TableCell>
                            <TableCell className="font-mono text-xs text-blue-800">
                              {header.value}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {selectedEndpoint.cors.preflightNote}
                  </p>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl text-slate-900">
                    <Terminal className="h-5 w-5 text-blue-800" />
                    <span>Quick Verification Checklist</span>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Steps to quickly validate connectivity and behavior from your environment.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {selectedEndpoint.verificationSteps.map((step, index) => (
                    <div key={step.title} className="space-y-2">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-blue-800" />
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            {index + 1}. {step.title}
                          </h3>
                          <p className="text-sm text-slate-600">{step.description}</p>
                        </div>
                      </div>
                      {step.getCommand && (
                        <div className="pl-6">
                          <CodeBlock
                            code={step.getCommand(activeBaseUrl)}
                            label={`Step ${index + 1}`}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </section>

            {/* Footer */}
            <div className="pb-6">
              <CopyRight />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
