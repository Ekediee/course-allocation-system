import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ApiDocsPage from './page';
import { PRODUCTION_BASE_URL } from '@/data/api-docs';

describe('ApiDocsPage', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the allocation by session & semester endpoint documentation', () => {
    render(<ApiDocsPage />);

    expect(screen.getByText('Course Allocation API')).toBeInTheDocument();
    expect(screen.getByText('Course Allocation by Session & Semester')).toBeInTheDocument();
    expect(
      screen.getByText(`${PRODUCTION_BASE_URL}/api/allocation/by-session-semester-name`)
    ).toBeInTheDocument();
  });

  it('switches between GET and POST request specifications and code languages', () => {
    render(<ApiDocsPage />);

    fireEvent.click(screen.getByRole('tab', { name: 'POST (JSON Body)' }));
    expect(screen.getByText('Request Body Schema (application/json)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Python' }));
    expect(screen.getByText(/import requests/i)).toBeInTheDocument();
  });

  it('toggles between Production URL and Current Host', () => {
    render(<ApiDocsPage />);

    const currentHostButton = screen.getByRole('button', { name: 'Current Host' });
    fireEvent.click(currentHostButton);

    expect(currentHostButton).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText(`${window.location.origin}/api/allocation/by-session-semester-name`)
    ).toBeInTheDocument();
  });

  it('sends a request from the interactive playground and renders the JSON response', async () => {
    const mockPayload = {
      session: { id: 1, name: '2025/2026' },
      semesters: [],
    };

    global.fetch = jest.fn().mockResolvedValue({
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify(mockPayload),
      headers: {
        get: (key: string) =>
          key.toLowerCase() === 'access-control-allow-origin' ? '*' : null,
      },
    } as unknown as Response);

    render(<ApiDocsPage />);

    fireEvent.click(screen.getByRole('button', { name: /Send GET Request/i }));

    await waitFor(() => {
      expect(screen.getAllByText('200 OK').length).toBeGreaterThanOrEqual(2);
    });
    expect(screen.getByText(/^Access-Control-Allow-Origin: \*$/i)).toBeInTheDocument();
    expect(screen.getByText(/"semesters": \[\]/i)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      `${PRODUCTION_BASE_URL}/api/allocation/by-session-semester-name?session=2025%2F2026&semester=First+Semester`,
      expect.objectContaining({ method: 'GET' })
    );
  });
});
