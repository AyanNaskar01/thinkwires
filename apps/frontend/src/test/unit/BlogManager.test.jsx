import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import BlogManager from '../../admin/BlogManager';
import { adminApi } from '../../admin/adminService';
import { renderWithProviders } from '../test-utils';

const mockOutletContext = {
  showToast: vi.fn(),
  activeRole: 'admin',
};

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useOutletContext: () => mockOutletContext,
  };
});

describe('BlogManager Component (Editor Line & Character Capacity)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockOutletContext.showToast.mockClear();

    vi.spyOn(adminApi, 'getCmsArticles').mockResolvedValue({
      success: true,
      articles: [],
    });
  });

  it('opens New Article editor with 2,000-line body capacity and 2,000-char summary counter', async () => {
    renderWithProviders(<BlogManager />);

    await waitFor(() => {
      expect(adminApi.getCmsArticles).toHaveBeenCalled();
    });

    const newBtn = screen.getByRole('button', { name: /New Article/i });
    fireEvent.click(newBtn);

    const summaryInput = screen.getByLabelText(/Short Summary/i);
    expect(summaryInput).toHaveAttribute('maxlength', '2000');
    expect(screen.getByTestId('summary-char-counter')).toHaveTextContent(
      '0 / 2,000 characters'
    );

    const bodyInput = screen.getByLabelText(/Full Article Content/i);
    expect(bodyInput).toHaveAttribute('rows', '14');
    expect(screen.getByTestId('body-line-counter')).toHaveTextContent(
      '0 / 2,000 lines · 0 characters'
    );
  });

  it('updates live counters and clamps Full Article Content at 2,000 lines', async () => {
    renderWithProviders(<BlogManager />);

    await waitFor(() => {
      expect(adminApi.getCmsArticles).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: /New Article/i }));

    const summaryInput = screen.getByLabelText(/Short Summary/i);
    fireEvent.change(summaryInput, {
      target: { value: 'A'.repeat(2150) },
    });
    expect(summaryInput.value.length).toBe(2000);
    expect(screen.getByTestId('summary-char-counter')).toHaveTextContent(
      '2,000 / 2,000 characters'
    );

    const bodyInput = screen.getByLabelText(/Full Article Content/i);
    const overLimitLines = Array.from({ length: 2050 }, (_, i) => `Line ${i + 1}`).join('\n');
    fireEvent.change(bodyInput, {
      target: { value: overLimitLines },
    });

    const resultingLines = bodyInput.value.split('\n');
    expect(resultingLines.length).toBe(2000);
    expect(screen.getByTestId('body-line-counter')).toHaveTextContent(
      '2,000 / 2,000 lines'
    );
    expect(mockOutletContext.showToast).toHaveBeenCalledWith(
      'Full Article Content is limited to 2,000 lines.'
    );
  });
});
