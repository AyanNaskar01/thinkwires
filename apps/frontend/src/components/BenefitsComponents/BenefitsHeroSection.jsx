import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRightIcon,
  BENEFIT_ICON_MAP,
  ChevronRightIcon,
  GlobeIcon,
} from './BenefitsIcons';

const HERO_LINE1_WORDS = ['Benefits', 'Working', 'with'];

const BenefitsHeroSection = ({
  benefits = [],
  activeIndex = 0,
  onSelectBenefit,
}) => {
  const heroRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const progressPct =
    benefits.length > 1 ? (activeIndex / (benefits.length - 1)) * 100 : 0;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const parallaxGlowY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 48]
  );
  const parallaxGeoY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -36]
  );
  const parallaxGeoRotate = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 16]
  );

  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] },
        };

  return (
    <header ref={heroRef} className="TW-BenHero-section">
      {/* Subtle White & Light-Blue Background Depth + Scroll Parallax */}
      <div className="TW-BenHero-bgGrid" aria-hidden="true" />
      <motion.div
        className="TW-BenHero-radialGlow"
        style={{ y: parallaxGlowY }}
        aria-hidden="true"
      />
      <motion.div
        className="TW-BenHero-floatBlur TW-BenHero-floatBlur--a"
        style={{ y: parallaxGlowY }}
        aria-hidden="true"
      />
      <motion.div
        className="TW-BenHero-floatBlur TW-BenHero-floatBlur--b"
        style={{ y: parallaxGeoY }}
        aria-hidden="true"
      />

      {/* Subtle Geometric Architecture Trace Top-Right */}
      <motion.svg
        viewBox="0 0 260 260"
        className="TW-BenHero-geoAccent"
        style={{ y: parallaxGeoY, rotate: parallaxGeoRotate }}
        aria-hidden="true"
      >
        <circle
          cx="130"
          cy="130"
          r="98"
          fill="none"
          stroke="rgba(21, 81, 209, 0.08)"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <circle
          cx="130"
          cy="130"
          r="62"
          fill="none"
          stroke="rgba(21, 81, 209, 0.1)"
          strokeWidth="1"
        />
        <line
          x1="20"
          y1="240"
          x2="240"
          y2="20"
          stroke="rgba(21, 81, 209, 0.07)"
          strokeWidth="1"
        />
      </motion.svg>

      <div className="TW-Life-container TW-BenHero-inner">
        {/* Top Typography-Led Composition */}
        <div className="TW-BenHero-topBlock">
          <motion.div className="TW-SectionPill TW-LifeHero-pill" {...reveal(0)}>
            <span className="TW-LifeHero-pulseIndicator" aria-hidden="true" />
            <span>LIFE AT THINKWIRES • BENEFITS</span>
          </motion.div>

          <h1 className="TW-BenHero-title">
            <span className="TW-BenHero-line">
              {HERO_LINE1_WORDS.map((word, idx) => (
                <React.Fragment key={word}>
                  <span className="TW-BenHero-wordClip">
                    <motion.span
                      className="TW-BenHero-word"
                      {...(prefersReducedMotion
                        ? {}
                        : {
                            initial: { opacity: 0, y: 24 },
                            animate: { opacity: 1, y: 0 },
                            transition: {
                              duration: 0.6,
                              delay: 0.08 + idx * 0.07,
                              ease: [0.16, 1, 0.3, 1],
                            },
                          })}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {idx < HERO_LINE1_WORDS.length - 1 ? ' ' : ''}
                </React.Fragment>
              ))}
            </span>{' '}
            <span className="TW-BenHero-line">
              <span className="TW-BenHero-wordClip">
                <motion.span
                  className="TW-BenHero-word TW-LifeHero-gradientText TW-BenHero-brandReveal"
                  {...(prefersReducedMotion
                    ? {}
                    : {
                        initial: { opacity: 0, y: 26, backgroundPosition: '100% 50%' },
                        animate: { opacity: 1, y: 0, backgroundPosition: '0% 50%' },
                        transition: {
                          duration: 0.78,
                          delay: 0.32,
                          ease: [0.16, 1, 0.3, 1],
                        },
                      })}
                >
                  ThinkWires
                </motion.span>
              </span>
            </span>
          </h1>

          <motion.p className="TW-BenHero-subtitle" {...reveal(0.38)}>
            We believe great careers thrive on financial stability, work-life harmony,
            statutory security, and continuous learning. Discover how we support our
            people across India and international organizations.
          </motion.p>

          <div className="TW-BenHero-actions">
            <motion.div
              {...(prefersReducedMotion
                ? {}
                : {
                    initial: { opacity: 0, y: 14 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.55, delay: 0.44, ease: [0.16, 1, 0.3, 1] },
                    whileTap: { scale: 0.975 },
                  })}
            >
              <Link to="/jobs" className="TW-Life-primaryBtn TW-BenHero-ctaBtn">
                <span>Explore Open Positions</span>
                <span className="TW-BenHero-ctaArrow" aria-hidden="true">
                  <ArrowRightIcon size={16} />
                </span>
              </Link>
            </motion.div>

            <motion.div
              {...(prefersReducedMotion
                ? {}
                : {
                    initial: { opacity: 0, y: 14 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.55, delay: 0.51, ease: [0.16, 1, 0.3, 1] },
                    whileTap: { scale: 0.975 },
                  })}
            >
              <Link to="/life-at-thinkwires" className="TW-Life-secondaryBtn TW-BenHero-ctaBtn">
                <span>Life at Thinkwires</span>
                <span className="TW-BenHero-ctaArrow" aria-hidden="true">
                  <ChevronRightIcon size={15} />
                </span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Distinctive Horizontal Connected 7-Benefit Preview Strip */}
        {benefits.length > 0 && (
          <motion.div
            className="TW-BenHero-stripWrap"
            {...(prefersReducedMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 20 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.68, delay: 0.48, ease: [0.16, 1, 0.3, 1] },
                })}
          >
            <div className="TW-BenHero-stripRail" aria-label="Seven benefit indicators preview">
              {/* Fine progressive connecting trace behind 01..07 markers */}
              <motion.div
                className="TW-BenHero-traceBase"
                aria-hidden="true"
                {...(prefersReducedMotion
                  ? {}
                  : {
                      initial: { scaleX: 0, transformOrigin: 'left center' },
                      animate: { scaleX: 1 },
                      transition: { duration: 0.8, delay: 0.56, ease: [0.16, 1, 0.3, 1] },
                    })}
              >
                <motion.div
                  className="TW-BenHero-traceFill"
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
                  }
                />
              </motion.div>

              <div className="TW-BenHero-markersRow">
                {benefits.map((benefit, idx) => {
                  const num = String(idx + 1).padStart(2, '0');
                  const IconComp = BENEFIT_ICON_MAP[benefit.icon] || GlobeIcon;
                  const isActive = idx === activeIndex;

                  return (
                    <motion.button
                      key={benefit.id}
                      type="button"
                      onClick={() => onSelectBenefit?.(idx)}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.48, delay: 0.52 + idx * 0.045, ease: [0.16, 1, 0.3, 1] }
                      }
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      className={`TW-BenHero-markerBtn ${isActive ? 'is-active' : ''}`}
                      aria-label={`${num} ${benefit.tag}`}
                      aria-pressed={isActive}
                    >
                      <span className="TW-BenHero-markerTop">
                        <motion.span
                          className="TW-BenHero-markerNum"
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { scale: isActive ? 1.1 : 1 }
                          }
                          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                        >
                          {num}
                        </motion.span>
                        <span className="TW-BenHero-markerIcon">
                          <IconComp size={15} />
                        </span>
                      </span>
                      <span className="TW-BenHero-markerDot" aria-hidden="true">
                        {isActive && (
                          <motion.span
                            layoutId="twHeroMarkerActiveDot"
                            className="TW-BenHero-markerDotInner"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 360, damping: 28 }
                            }
                          />
                        )}
                      </span>
                      <span className="TW-BenHero-markerLabel">{benefit.tag}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </header>
  );
};

export default BenefitsHeroSection;
