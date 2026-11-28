import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { ScallopedWave } from '../components/common/ScallopedWave';
import { ScallopedButton } from '../components/common/ScallopedButton';
import { HeroRibbon } from '../components/common/HeroRibbon';
import { CardStack } from '../components/interactive/CardStack';
import { FollowCrumbsSection } from '../components/sections/FollowCrumbsSection';

export const OurCafePage: React.FC = () => {
  const { cms } = useCms();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.4 });
  const stageParallaxY = useTransform(smoothProgress, [0, 1], [0, -30]);

  return (
    <>
      {/* 1. HERO */}
      <section
        ref={heroRef}
        className="section-blue subpage-hero"
        style={{
          position: 'relative',
          minHeight: '820px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '132px',
          paddingBottom: '48px',
          paddingInline: 'var(--section-pad-x)',
          textAlign: 'center',
          overflow: 'visible',
        }}
      >
        <div className="hero-bg-image-wrap" aria-hidden="true">
          <img src={cms.assets.heroTexture} alt="" />
        </div>
        <div className="hero-bg-shade" aria-hidden="true" />

        <HeroRibbon variant="subpage-back" />

        <div className="section-inner" style={{ position: 'relative', zIndex: 4 }}>
          <motion.h1
            className="text-h1"
            style={{ color: 'var(--token-warm-cream)', maxWidth: '820px', margin: '0 auto', whiteSpace: 'pre-line' }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            {cms.copy.cafeHeroTitle}
          </motion.h1>
        </div>

        {/* Flanking stickers strictly clear of ribbon & H1 */}
        <img
          src={cms.stickers.heroCafeLeft.image}
          alt={cms.stickers.heroCafeLeft.label}
          className="subpage-sticker subpage-sticker-left"
          style={{
            transform: `rotate(${cms.stickers.heroCafeLeft.rotation ?? -8}deg)`,
          }}
        />
        <img
          src={cms.stickers.heroCafeRight.image}
          alt={cms.stickers.heroCafeRight.label}
          className="subpage-sticker subpage-sticker-right"
          style={{
            transform: `rotate(${cms.stickers.heroCafeRight.rotation ?? 9}deg)`,
          }}
        />

        <motion.div className="subpage-hero-stage" style={{ y: stageParallaxY }}>
          <div className="cutout-shadow" style={{ width: '74%', height: '15%', bottom: '7%' }} />
          <motion.img
            src={cms.assets.heroCafeCutout}
            alt="Tách cà phê nóng cùng bánh quy tại Sunday Brew"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            style={{
              position: 'relative',
              zIndex: 2,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transformOrigin: '50% 82%',
            }}
          />
        </motion.div>

        <HeroRibbon variant="subpage-front" />
        <ScallopedWave position="bottom" fillColor="var(--token-royal-blue)" />
      </section>

      {/* 2. STORY / ABOUT */}
      <section className="section-band section-cream surface-cream">
        <div className="section-inner cafe-story-grid">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
            style={{
              borderRadius: '16px',
              overflow: 'hidden',
              aspectRatio: '4 / 3',
            }}
          >
            <img
              src={cms.assets.ourCafeTeamPhoto}
              alt="Đội ngũ barista pha chế cà phê buổi sáng"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
          >
            <h2 className="text-h2" style={{ color: 'var(--token-royal-blue)' }}>
              {cms.copy.cafeAboutTitle}
            </h2>
            <p className="text-intro" style={{ color: 'var(--token-deep-navy)' }}>
              {cms.copy.cafeAboutBody}
            </p>
          </motion.div>
        </div>
      </section>

      {/* 3. BREWING PROCESS (CARD STACK) */}
      <section className="section-band section-blue" style={{ position: 'relative' }}>
        <ScallopedWave position="top" fillColor="var(--token-royal-blue)" />
        <div
          className="section-inner"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '44px',
          }}
        >
          <h2 className="text-h1" style={{ color: 'var(--token-warm-cream)', maxWidth: '720px' }}>
            {cms.copy.cafeProcessTitle}
          </h2>
          <CardStack cards={cms.cardStacks.ourProcess} ariaLabel="Quy trình rang và pha chế" />
        </div>
        <ScallopedWave position="bottom" fillColor="var(--token-royal-blue)" />
      </section>

      {/* 4. VISIT CTA */}
      <section className="section-band section-cream surface-cream" style={{ paddingBottom: '24px' }}>
        <div
          className="section-inner"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '28px',
          }}
        >
          <h2 className="text-h2" style={{ color: 'var(--token-royal-blue)', maxWidth: '720px' }}>
            {cms.copy.cafeVisitTitle}
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center' }}>
            <ScallopedButton to="/#visit-section" variant="citron">
              Tìm đường đến quán
            </ScallopedButton>
            <ScallopedButton to="/menu" variant="blue">
              Khám phá thực đơn
            </ScallopedButton>
          </div>
        </div>
      </section>

      {/* 5. PHOTO STACK */}
      <FollowCrumbsSection />

      <style>{`
        .subpage-hero-stage {
          position: relative;
          width: 100%;
          max-width: 480px;
          height: 430px;
          margin: 16px auto 0;
          z-index: 2;
        }
        .subpage-sticker {
          position: absolute;
          top: 23%;
          width: 124px;
          height: 124px;
          object-fit: contain;
          z-index: 4;
          pointer-events: none;
        }
        .subpage-sticker-left {
          left: 8%;
        }
        .subpage-sticker-right {
          right: 8%;
        }
        .cafe-story-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 56px;
          align-items: center;
        }
        @media (max-width: 1120px) {
          .subpage-sticker {
            width: 100px;
            height: 100px;
          }
        }
        @media (max-width: 900px) {
          .cafe-story-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }
        @media (max-width: 809.98px) {
          .subpage-hero {
            min-height: 620px !important;
          }
          .subpage-hero-stage {
            max-width: 300px;
            height: 290px;
          }
          .subpage-sticker {
            display: none;
          }
        }
      `}</style>
    </>
  );
};
