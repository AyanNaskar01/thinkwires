import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { EMPLOYEE_BENEFITS } from '../data/teamData';

const BENEFIT_VISUALS = {
  'ben-compensation': {
    topImg:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    bottomImg:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    badge: 'On-Time Payroll',
  },
  'ben-harmony': {
    topImg:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
    bottomImg:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    badge: 'Remote & Hybrid',
  },
  'ben-learning': {
    topImg:
      'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=800&q=80',
    bottomImg:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    badge: 'Mentorship & Growth',
  },
  'ben-statutory': {
    topImg:
      'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=800&q=80',
    bottomImg:
      'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    badge: 'EPF, ESIC & EPS',
  },
  'ben-opportunities': {
    topImg:
      'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=800&q=80',
    bottomImg:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
    badge: 'Recognition & Scope',
  },
  'ben-guidance': {
    topImg:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
    bottomImg:
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    badge: '1:1 Counseling',
  },
  'ben-global': {
    topImg:
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
    bottomImg:
      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    badge: 'India & Global',
  },
};

const ExpandableBenefitRow = ({ items, defaultActiveId }) => {
  const [activeId, setActiveId] = useState(defaultActiveId || items[0]?.id);

  return (
    <div className="TW-ExpandDeck-row">
      {items.map((benefit) => {
        const isActive = activeId === benefit.id;
        const visual = BENEFIT_VISUALS[benefit.id] || {
          topImg: '/images/about-philosophy.jpg',
          bottomImg: '/images/about-hero.jpg',
          badge: benefit.badge,
        };

        return (
          <article
            key={benefit.id}
            className={`TW-ExpandDeck-card ${isActive ? 'is-expanded' : ''}`}
            onMouseEnter={() => setActiveId(benefit.id)}
            onClick={() => setActiveId(benefit.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setActiveId(benefit.id);
              }
            }}
            tabIndex={0}
            aria-expanded={isActive}
          >
            {/* Subtle decorative circles on collapsed pastel cards */}
            <div className="TW-ExpandDeck-orb TW-ExpandDeck-orb--1" aria-hidden="true" />
            <div className="TW-ExpandDeck-orb TW-ExpandDeck-orb--2" aria-hidden="true" />

            <div className="TW-ExpandDeck-contentCol">
              <div>
                <span className="TW-ExpandDeck-tag">{benefit.tag || visual.badge}</span>
                <h2 className="TW-ExpandDeck-title">{benefit.title}</h2>
                <p className="TW-ExpandDeck-desc">{benefit.description}</p>
              </div>

              <div className="TW-ExpandDeck-footer">
                <Link
                  to="/jobs"
                  className="TW-ExpandDeck-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>Explore Roles</span>
                  <span className="TW-ExpandDeck-arrowCircle" aria-hidden="true">
                    {isActive ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    ) : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    )}
                  </span>
                </Link>
              </div>
            </div>

            {/* Single rounded media frame visible when expanded */}
            <div className="TW-ExpandDeck-mediaCol" aria-hidden={!isActive}>
              <div className="TW-ExpandDeck-mediaFrame">
                <img
                  src={visual.topImg}
                  alt={benefit.title}
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/about-philosophy.jpg';
                  }}
                />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

const BenefitsPage = () => {
  const firstRowBenefits = EMPLOYEE_BENEFITS.slice(0, 4);
  const secondRowBenefits = EMPLOYEE_BENEFITS.slice(4);

  return (
    <div className="BenefitsPage-wrapper">
      <Helmet>
        <title>Benefits Working with Thinkwires | Employee Benefits &amp; Well-Being</title>
        <meta
          name="description"
          content="Explore employee benefits at Thinkwires: reliable compensation, work-life harmony, statutory benefits (EPF, ESIC, EPS), continuous learning, and global career exposure."
        />
        <meta
          property="og:title"
          content="Benefits Working with Thinkwires | Employee Benefits & Well-Being"
        />
        <meta
          property="og:description"
          content="Discover how Thinkwires supports financial stability, work-life harmony, career development, and global career exposure."
        />
        <meta property="og:image" content="https://thinkwires.com/og-image.jpg" />
      </Helmet>

      <Navbar />

      <main style={{ minHeight: 'calc(100vh - 400px)' }}>
        <section id="benefits-page" className="TW-LifePage-root">
          <div className="TW-Life-ambientBloom TW-Life-ambientBloom--top" aria-hidden="true" />
          <div className="TW-Life-ambientBloom TW-Life-ambientBloom--mid" aria-hidden="true" />

          {/* =================================================================
              1. HERO SECTION
              ================================================================= */}
          <header className="TW-BenefitsHero-section">
            <div className="TW-Life-container">
              <div className="TW-BenefitsHero-inner">
                <div className="TW-SectionPill TW-LifeHero-pill">
                  <span className="TW-LifeHero-pulseIndicator" />
                  <span>LIFE AT THINKWIRES • BENEFITS</span>
                </div>

                <h1 className="TW-BenefitsHero-title">
                  Benefits Working with{' '}
                  <span className="TW-LifeHero-gradientText">Thinkwires</span>
                </h1>

                <p className="TW-BenefitsHero-subtitle">
                  We believe great careers thrive on financial stability, work-life harmony,
                  statutory security, and continuous learning. Discover how we support our
                  people across India and international organizations.
                </p>

                <div className="TW-BenefitsHero-actions">
                  <Link to="/jobs" className="TW-Life-primaryBtn">
                    <span>Explore Open Positions</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                  <Link to="/life-at-thinkwires" className="TW-Life-secondaryBtn">
                    <span>Life at Thinkwires</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </header>

          {/* =================================================================
              2. INTERACTIVE EXPANDING BENEFITS DECK (Pinterest Reference Style)
              ================================================================= */}
          <section className="TW-BenefitsSection-root">
            <div className="TW-Life-container">
              <div className="TW-ExpandDeck-wrapper">
                <ExpandableBenefitRow
                  items={firstRowBenefits}
                  defaultActiveId={firstRowBenefits[1]?.id}
                />
                <ExpandableBenefitRow
                  items={secondRowBenefits}
                  defaultActiveId={secondRowBenefits[1]?.id}
                />
              </div>
            </div>
          </section>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BenefitsPage;
