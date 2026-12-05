import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import BenefitsPage from '../../pages/BenefitsPage';
import { EMPLOYEE_BENEFITS } from '../../data/teamData';

describe('BenefitsPage Component (Brand-Aligned Interactive Showcase)', () => {
  beforeEach(() => {
    window.scrollTo = () => {};
    Element.prototype.scrollIntoView = () => {};
  });

  it('renders original Hero heading, eyebrow, description, CTAs, and 7 interactive preview indicators', () => {
    renderWithProviders(<BenefitsPage />);

    expect(screen.getByText(/LIFE AT THINKWIRES • BENEFITS/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Benefits Working with ThinkWires/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/We believe great careers thrive on financial stability/i)
    ).toBeInTheDocument();

    const jobsBtn = screen.getByRole('link', { name: /Explore Open Positions/i });
    expect(jobsBtn).toHaveAttribute('href', '/jobs');

    const lifeBtn = screen.getByRole('link', { name: /Life at Thinkwires/i });
    expect(lifeBtn).toHaveAttribute('href', '/life-at-thinkwires');

    // Clicking a numbered benefit indicator in the hero activates that benefit in the showcase below
    const heroMarker04 = screen.getByRole('button', { name: /04 Social Security/i });
    fireEvent.click(heroMarker04);
    expect(heroMarker04).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('heading', { level: 2, name: /Statutory & Employee Benefits/i })
    ).toBeInTheDocument();
  });

  it('displays 01..07 interactive navigation and transitions smoothly across all 7 verbatim benefits', () => {
    renderWithProviders(<BenefitsPage />);

    // Verify all 7 numbered benefits exist in the interactive navigation
    EMPLOYEE_BENEFITS.forEach((benefit, idx) => {
      const code = String(idx + 1).padStart(2, '0');
      expect(
        screen.getByRole('tab', { name: new RegExp(`${code}.*${benefit.title}`, 'i') })
      ).toBeInTheDocument();
    });

    // Click each of the 7 tabs and verify dynamic panel content matches verbatim source
    EMPLOYEE_BENEFITS.forEach((benefit, idx) => {
      const code = String(idx + 1).padStart(2, '0');
      const tab = screen.getByRole('tab', {
        name: new RegExp(`${code}.*${benefit.title}`, 'i'),
      });
      fireEvent.click(tab);

      expect(tab).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('heading', { level: 2, name: benefit.title })).toBeInTheDocument();
      expect(screen.getByText(benefit.description)).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /Explore Roles/i })).toBeNull();
    });

    // Previous / Next stepper navigation works cleanly
    const nextBtn = screen.getByRole('button', { name: /Next benefit/i });
    fireEvent.click(nextBtn);
    expect(screen.getByRole('heading', { level: 2, name: EMPLOYEE_BENEFITS[0].title })).toBeInTheDocument();
    const prevBtn = screen.getByRole('button', { name: /Previous benefit/i });
    fireEvent.click(prevBtn);
    expect(screen.getByRole('heading', { level: 2, name: EMPLOYEE_BENEFITS[6].title })).toBeInTheDocument();

    // Statutory tab checks all 5 statutory details
    const statTab = screen.getByRole('tab', { name: /04.*Statutory & Employee Benefits/i });
    fireEvent.click(statTab);
    expect(screen.getByText('ESIC')).toBeInTheDocument();
    expect(screen.getByText('Insurance coverage')).toBeInTheDocument();
    expect(screen.getByText('Employees’ Compensation')).toBeInTheDocument();
    expect(screen.getByText('Provident Fund (EPF)')).toBeInTheDocument();
    expect(screen.getByText('Employee Pension Scheme (EPS)')).toBeInTheDocument();
  });
});
