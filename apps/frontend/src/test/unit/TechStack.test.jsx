import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import TechStack from '../../components/HomeComponents/TechStack';

describe('TechStack Brand Marquee Carousel Component', () => {
  it('renders Technology We Support heading directly above the scroller', () => {
    renderWithProviders(<TechStack />);

    expect(
      screen.getByRole('heading', { name: /Technology We Support/i })
    ).toBeInTheDocument();
  });

  it('renders marquee wrapper and carousel track with approved category cards', () => {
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

  it('renders only genuine official SVG logos for the 7 approved technology categories (including SAP)', () => {
    renderWithProviders(<TechStack />);

    const approvedLogos = [
      'TensorFlow',
      'PyTorch',
      'Hugging Face',
      'Amazon Web Services',
      'Microsoft Azure',
      'Google Cloud',
      'Docker',
      'Kubernetes',
      'Snowflake',
      'MongoDB',
      'Cloudflare',
      'SAP',
    ];

    approvedLogos.forEach((brand) => {
      const logos = screen.getAllByRole('img', {
        name: new RegExp(`${brand} logo`, 'i'),
      });
      expect(logos.length).toBeGreaterThan(0);
    });

    const excludedBrands = [
      'NVIDIA',
      'Python',
      'Red Hat',
      'Cisco',
      'IBM',
      'Oracle',
      'Salesforce',
      'ServiceNow',
      'Adobe',
      'Siemens',
      'Intel',
      'React',
    ];
    excludedBrands.forEach((brand) => {
      expect(
        screen.queryByRole('img', { name: new RegExp(`${brand} logo`, 'i') })
      ).toBeNull();
    });
  });
});
