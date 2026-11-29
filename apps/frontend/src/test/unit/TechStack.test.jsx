import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import TechStack from '../../components/HomeComponents/TechStack';

describe('TechStack Brand Marquee Carousel Component', () => {
  it('renders Technology We Support heading directly above the scroller without category cards', () => {
    const { container } = renderWithProviders(<TechStack />);

    expect(
      screen.getByRole('heading', { name: /Technology We Support/i })
    ).toBeInTheDocument();

    expect(container.querySelector('.TechStack-categoriesBar')).toBeNull();
  });

  it('renders marquee wrapper and carousel track with brand cards', () => {
    const { container } = renderWithProviders(<TechStack />);

    const marqueeWrapper = container.querySelector(
      '.TechStack-marqueeWrapper, .TechStack-carouselWrapper'
    );
    expect(marqueeWrapper).toBeInTheDocument();

    const track = container.querySelector(
      '.TechStack-marqueeTrack, .TechStack-carouselTrack'
    );
    expect(track).toBeInTheDocument();
  });

  it('renders only technology logos relevant to the 5 supported categories', () => {
    renderWithProviders(<TechStack />);

    const supportedBrands = [
      'NVIDIA',
      'Python',
      'Amazon Web Services',
      'Microsoft Azure',
      'Google Cloud',
      'Kubernetes',
      'Docker',
      'Red Hat',
      'Snowflake',
      'MongoDB',
      'Cisco',
      'IBM',
    ];

    supportedBrands.forEach((brand) => {
      const brandLogos = screen.getAllByRole('img', {
        name: new RegExp(`${brand} logo`, 'i'),
      });
      expect(brandLogos.length).toBeGreaterThan(0);
    });

    const excludedBrands = ['SAP', 'Salesforce', 'ServiceNow', 'Adobe', 'Siemens'];
    excludedBrands.forEach((brand) => {
      expect(
        screen.queryByRole('img', { name: new RegExp(`${brand} logo`, 'i') })
      ).toBeNull();
    });
  });
});
