import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import BenefitsHeroSection from '../components/BenefitsComponents/BenefitsHeroSection';
import BenefitsShowcase from '../components/BenefitsComponents/BenefitsShowcase';
import '../components/BenefitsComponents/benefits.css';
import { EMPLOYEE_BENEFITS } from '../data/teamData';

const BenefitsPage = () => {
  const [activeBenefitIndex, setActiveBenefitIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSelectFromHero = (idx) => {
    setActiveBenefitIndex(idx);
    const el = document.getElementById('benefits-showcase');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
        <section id="benefits-page" className="TW-LifePage-root TW-Benefits-brandPage">
          <div className="TW-Life-ambientBloom TW-Life-ambientBloom--top" aria-hidden="true" />
          <div className="TW-Life-ambientBloom TW-Life-ambientBloom--mid" aria-hidden="true" />

          <BenefitsHeroSection
            benefits={EMPLOYEE_BENEFITS}
            activeIndex={activeBenefitIndex}
            onSelectBenefit={handleSelectFromHero}
          />
          <BenefitsShowcase
            benefits={EMPLOYEE_BENEFITS}
            activeIndex={activeBenefitIndex}
            onChangeActiveIndex={setActiveBenefitIndex}
          />
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BenefitsPage;
