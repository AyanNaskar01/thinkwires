import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { renderWithProviders, screen } from '../test-utils';
import Navbar from '../../components/common/Navbar';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Navbar Component & Mobile Top Bar Refactor (Issue #119)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('renders top bar on default desktop layout with contact info and without theme toggles', () => {
    renderWithProviders(<Navbar />);

    expect(screen.getByText(/India & USA \/ Canada/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /Deploy Top Bench Talent|Talent is not bound by Borders/i
      )
    ).toBeInTheDocument();
    expect(screen.getByText('info@thinkwires.com')).toBeInTheDocument();

    expect(screen.queryByTestId('desktop-theme-toggle')).toBeNull();
    expect(screen.queryByTestId('mobile-theme-toggle')).toBeNull();
    expect(document.documentElement.getAttribute('data-theme')).not.toBe('dark');
  });

  it('calibrates dynamic navigation height variables on document root', () => {
    renderWithProviders(<Navbar />);

    expect(
      document.documentElement.style.getPropertyValue('--nav-height')
    ).toBeDefined();
  });

  it('toggles mobile menu open and close on hamburger button click', async () => {
    const { user, container } = renderWithProviders(<Navbar />);

    const hamburgerBtn = screen.getByRole('button', {
      name: /open navigation menu/i,
    });
    expect(hamburgerBtn).toHaveAttribute('aria-expanded', 'false');

    const navContent = container.querySelector('#Navbar-navigationContent');
    expect(navContent).not.toHaveClass('Navbar-mobileMenuOpen');

    await user.click(hamburgerBtn);

    expect(hamburgerBtn).toHaveAttribute('aria-expanded', 'true');
    expect(navContent).toHaveClass('Navbar-mobileMenuOpen');

    await user.click(hamburgerBtn);

    expect(hamburgerBtn).toHaveAttribute('aria-expanded', 'false');
    expect(navContent).not.toHaveClass('Navbar-mobileMenuOpen');
  });

  it('verifies index.css hides .Navbar-topBar on screens <= 768px and removes dark theme styles', () => {
    const cssPath = path.resolve(__dirname, '../../index.css');
    const cssContent = fs.readFileSync(cssPath, 'utf8');

    expect(cssContent).not.toContain('.Navbar-themeToggle');
    expect(cssContent).not.toContain('.Navbar-mobileThemeToggle');
    expect(cssContent).not.toContain("[data-theme='dark']");

    // Verify media query (max-width: 768px) hides .Navbar-topBar
    const media768Regex =
      /@media\s*\(\s*max-width:\s*768px\s*\)[^{]*\{[\s\S]*?\.Navbar-topBar\s*\{[\s\S]*?display:\s*none;[\s\S]*?\}/;
    expect(cssContent).toMatch(media768Regex);
  });
});
