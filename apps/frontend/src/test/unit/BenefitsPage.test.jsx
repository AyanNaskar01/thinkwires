import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import BenefitsPage from '../../pages/BenefitsPage';

describe('BenefitsPage Component', () => {
  it('renders single-page Hero and interactive expanding cards for all 7 Benefits', () => {
    const { container } = renderWithProviders(<BenefitsPage />);

    // Hero
    expect(
      screen.getByRole('heading', { level: 1, name: /Benefits Working with Thinkwires/i })
    ).toBeInTheDocument();

    // 7 Benefits
    expect(screen.getByText('Reliable & Timely Compensation')).toBeInTheDocument();
    expect(screen.getByText('Work-Life Harmony')).toBeInTheDocument();
    expect(screen.getByText('Learning & Professional Growth')).toBeInTheDocument();
    expect(screen.getByText('Statutory & Employee Benefits')).toBeInTheDocument();
    expect(screen.getByText('Career Opportunities & Flexibility')).toBeInTheDocument();
    expect(screen.getByText('Career Guidance & Development')).toBeInTheDocument();
    expect(screen.getByText('Global Career Exposure')).toBeInTheDocument();

    // Interactive expand deck
    const cards = container.querySelectorAll('.TW-ExpandDeck-card');
    expect(cards.length).toBe(7);

    // Click first card to expand it
    fireEvent.click(cards[0]);
    expect(cards[0]).toHaveClass('is-expanded');

    // Extra sections removed for single-page content
    expect(
      screen.queryByRole('heading', { name: /How Thinkwires Creates an Employee-Centric Culture/i })
    ).toBeNull();
    expect(
      screen.queryByRole('heading', { name: /Employee Testimonials/i })
    ).toBeNull();
  });
});
