import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftIcon, ArrowRightIcon, CheckCircleIcon } from './BenefitsIcons';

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

const STATUTORY_LIST = [
  'ESIC',
  'Insurance coverage',
  'Employees’ Compensation',
  'Provident Fund (EPF)',
  'Employee Pension Scheme (EPS)',
];

const renderCompositionArtwork = (benefit, visual, prefersReducedMotion) => {
  switch (benefit.id) {
    case 'ben-compensation':
      return (
        <div className="TW-BenStage-compFinancial">
          <div className="TW-BenStage-photoReveal">
            <img
              src={visual.topImg}
              alt={benefit.title}
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-philosophy.jpg';
              }}
            />
          </div>
          <div className="TW-BenStage-finBars" aria-hidden="true">
            {[46, 62, 54, 78, 68, 86, 74, 92].map((h, idx) => (
              <motion.span
                key={idx}
                className="TW-BenStage-finBar"
                initial={prefersReducedMotion ? false : { scaleY: 0.2 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      );

    case 'ben-harmony':
      return (
        <div className="TW-BenStage-compHarmony">
          <div className="TW-BenStage-photoReveal TW-BenStage-harmonyMain">
            <img
              src={visual.topImg}
              alt={benefit.title}
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-hero.jpg';
              }}
            />
          </div>
          <div className="TW-BenStage-photoReveal TW-BenStage-harmonySub">
            <img
              src={visual.bottomImg}
              alt="Collaborative workplace harmony at Thinkwires"
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-philosophy.jpg';
              }}
            />
          </div>
        </div>
      );

    case 'ben-learning':
      return (
        <div className="TW-BenStage-compLearning">
          <div className="TW-BenStage-photoReveal">
            <img
              src={visual.topImg}
              alt={benefit.title}
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-philosophy.jpg';
              }}
            />
          </div>
          <svg
            viewBox="0 0 360 54"
            className="TW-BenStage-learnTrack"
            aria-hidden="true"
          >
            <motion.line
              x1="28"
              y1="27"
              x2="332"
              y2="27"
              stroke="#1551d1"
              strokeWidth="2"
              strokeDasharray="4 4"
              initial={prefersReducedMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7 }}
            />
            {[28, 128, 232, 332].map((cx, i) => (
              <circle
                key={cx}
                cx={cx}
                cy="27"
                r={i === 3 ? 8 : 6}
                fill={i === 3 ? '#1551d1' : '#ffffff'}
                stroke="#1551d1"
                strokeWidth="2.5"
              />
            ))}
          </svg>
        </div>
      );

    case 'ben-statutory':
      return (
        <div className="TW-BenStage-compStatutory">
          <div className="TW-BenStage-photoReveal TW-BenStage-statPhoto">
            <img
              src={visual.topImg}
              alt={benefit.title}
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-hero.jpg';
              }}
            />
          </div>
          <ul className="TW-BenStage-statList" aria-label="Included statutory provisions">
            {STATUTORY_LIST.map((item) => (
              <li key={item} className="TW-BenStage-statItem">
                <CheckCircleIcon size={16} className="TW-BenStage-statIcon" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'ben-opportunities':
      return (
        <div className="TW-BenStage-compWide">
          <div className="TW-BenStage-photoReveal TW-BenStage-wideFrame">
            <img
              src={visual.topImg}
              alt={benefit.title}
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-philosophy.jpg';
              }}
            />
          </div>
        </div>
      );

    case 'ben-guidance':
      return (
        <div className="TW-BenStage-compGuidance">
          <div className="TW-BenStage-photoReveal TW-BenStage-guidMain">
            <img
              src={visual.topImg}
              alt={benefit.title}
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-philosophy.jpg';
              }}
            />
          </div>
          <div className="TW-BenStage-photoReveal TW-BenStage-guidInset">
            <img
              src={visual.bottomImg}
              alt="Mentorship and career guidance session"
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-hero.jpg';
              }}
            />
          </div>
        </div>
      );

    case 'ben-global':
    default:
      return (
        <div className="TW-BenStage-compGlobal">
          <div className="TW-BenStage-photoReveal TW-BenStage-globalFrame">
            <img
              src={visual.topImg}
              alt={benefit.title}
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-hero.jpg';
              }}
            />
          </div>
          <div className="TW-BenStage-photoReveal TW-BenStage-globalSub">
            <img
              src={visual.bottomImg}
              alt="International technology infrastructure"
              className="TW-BenStage-photo"
              decoding="async"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/images/about-philosophy.jpg';
              }}
            />
          </div>
        </div>
      );
  }
};

const BenefitsShowcase = ({
  benefits = [],
  activeIndex: controlledIndex,
  onChangeActiveIndex,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const activeIndex =
    typeof controlledIndex === 'number' ? controlledIndex : internalIndex;

  const updateIndex = (nextIdx) => {
    setInternalIndex(nextIdx);
    onChangeActiveIndex?.(nextIdx);
  };

  // Preload benefit visuals so tab transitions display imagery immediately
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    Object.values(BENEFIT_VISUALS).forEach((v) => {
      if (v.topImg) {
        const imgTop = new Image();
        imgTop.src = v.topImg;
      }
      if (v.bottomImg) {
        const imgBot = new Image();
        imgBot.src = v.bottomImg;
      }
    });
  }, []);

  const activeBenefit = benefits[activeIndex] || benefits[0];
  if (!activeBenefit) return null;

  const activeVisual = BENEFIT_VISUALS[activeBenefit.id] || {
    topImg: '/images/about-philosophy.jpg',
    bottomImg: '/images/about-hero.jpg',
    badge: activeBenefit.badge,
  };
  const activeNumber = String(activeIndex + 1).padStart(2, '0');

  const handlePrev = () => {
    updateIndex((activeIndex - 1 + benefits.length) % benefits.length);
  };

  const handleNext = () => {
    updateIndex((activeIndex + 1) % benefits.length);
  };

  return (
    <section
      id="benefits-showcase"
      className="TW-BenShowcase-section"
      aria-label="Interactive Benefits Showcase"
    >
      <div className="TW-Life-container">
        <div className="TW-BenShowcase-grid">
          {/* Left Column: 01..07 Vertical Navigation List (Horizontal touch strip on Mobile) */}
          <nav
            className="TW-BenNav-col"
            aria-label="Select employee benefit"
          >
            <div className="TW-BenNav-list" role="tablist" aria-orientation="vertical">
              {benefits.map((benefit, idx) => {
                const isActive = idx === activeIndex;
                const num = String(idx + 1).padStart(2, '0');

                return (
                  <button
                    key={benefit.id}
                    type="button"
                    role="tab"
                    id={`tab-${benefit.id}`}
                    aria-selected={isActive}
                    aria-controls="benefit-presentation-panel"
                    onClick={() => updateIndex(idx)}
                    className={`TW-BenNav-item ${isActive ? 'is-active' : ''}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="twBenefitActiveBar"
                        className="TW-BenNav-activeIndicator"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 360, damping: 32 }
                        }
                        aria-hidden="true"
                      />
                    )}

                    <span className="TW-BenNav-num">{num}</span>

                    <span className="TW-BenNav-textWrap">
                      <span className="TW-BenNav-tag">{benefit.tag}</span>
                      <span className="TW-BenNav-title">{benefit.title}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Right Column: Large Dynamic Content Presentation */}
          <div
            id="benefit-presentation-panel"
            role="tabpanel"
            aria-labelledby={`tab-${activeBenefit.id}`}
            className={`TW-BenStage-col TW-BenStage-theme--${activeBenefit.id}`}
          >
            <motion.div
              key={activeBenefit.id}
              className="TW-BenStage-inner"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Subtle architectural numeral & category header */}
              <div className="TW-BenStage-header">
                <div className="TW-BenStage-meta">
                  <span className="TW-BenStage-num">{activeNumber}</span>
                  <span className="TW-BenStage-tagPill">{activeBenefit.tag}</span>
                  <span className="TW-BenStage-badgeText">{activeVisual.badge}</span>
                </div>

                <div className="TW-BenStage-stepper">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="TW-BenStage-stepBtn"
                    aria-label="Previous benefit"
                  >
                    <ArrowLeftIcon size={15} />
                  </button>
                  <span className="TW-BenStage-counter" aria-live="polite">
                    {activeNumber} / {String(benefits.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="TW-BenStage-stepBtn"
                    aria-label="Next benefit"
                  >
                    <ArrowRightIcon size={15} />
                  </button>
                </div>
              </div>

              {/* Dynamic Content Presentation */}
              <div className="TW-BenStage-body">
                <div className="TW-BenStage-copyWrap">
                  <h2 className="TW-BenStage-title">{activeBenefit.title}</h2>
                  <p className="TW-BenStage-desc">{activeBenefit.description}</p>
                </div>

                <div className="TW-BenStage-visualWrap">
                  {renderCompositionArtwork(activeBenefit, activeVisual, prefersReducedMotion)}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BenefitsShowcase;
