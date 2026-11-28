import React, { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { ScallopedWave } from '../components/common/ScallopedWave';
import { ScallopedButton } from '../components/common/ScallopedButton';
import { HeroRibbon } from '../components/common/HeroRibbon';
import { ProductCard } from '../components/menu/ProductCard';
import { CardStack } from '../components/interactive/CardStack';
import { StickerMarquee } from '../components/interactive/StickerMarquee';
import { VisitSection } from '../components/sections/VisitSection';
import { FaqSection } from '../components/sections/FaqSection';
import { FollowCrumbsSection } from '../components/sections/FollowCrumbsSection';

export const HomePage: React.FC = () => {
  const { cms } = useCms();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    mass: 0.4,
  });
  const cupParallaxY = useTransform(smoothProgress, [0, 1], [0, -34]);
  const badgeParallaxY = useTransform(smoothProgress, [0, 1], [0, -52]);
  const floatParallaxY = useTransform(smoothProgress, [0, 1], [0, -24]);
  const bgScale = useTransform(smoothProgress, [0, 1], [1.03, 1]);

  const bestSellers = useMemo(
    () => cms.menuItems.filter((m) => m.bestSeller).slice(0, 6),
    [cms.menuItems],
  );
  const aboutBadge = cms.stickers.aboutSticker ?? cms.stickers.heroHomeFloat;

  return (
    <>
      {/* 1. HERO BAND (Exact 100vh 4-Corner Poster Layout + 3D Studio Wooden Board + Interlocking Ribbon) */}
      <section
        ref={heroRef}
        id="hero"
        className="section-blue"
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflowX: 'clip',
          overflowY: 'visible',
        }}
      >
        {/* Studio Sunlight & Oak Board Backdrop with Subtle Parallax */}
        <div className="hero-bg-image-wrap" aria-hidden="true">
          <motion.img
            src={cms.assets.heroTexture}
            alt=""
            style={{ scale: bgScale }}
          />
        </div>
        <div className="hero-bg-shade" aria-hidden="true" />

        {/* Layer 4: 4-Corner Typography & CTA Overlay (with Responsive Hero Visual Stage) */}
        <div className="hero-inner-4corner">
          <motion.h1
            className="text-h1 hero-h1-left"
            style={{ color: 'var(--token-warm-cream)', position: 'relative', zIndex: 5, whiteSpace: 'pre-line' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {cms.copy.homeHeroTitle}
          </motion.h1>

          {/* Visual Stage: Full-bleed absolute canvas on desktop; flow-centered stage on mobile */}
          <div className="hero-visual-stage">
            {/* Layer 1: Full-Viewport Ribbon Behind Cup */}
            <HeroRibbon variant="home-back" />

            {/* Layer 2: Centered Cutout Cup Seated Directly on Wooden Serving Board */}
            <div className="hero-centerpiece">
              <motion.div style={{ y: cupParallaxY, position: 'relative', width: '100%', height: '100%' }}>
                <div className="cutout-shadow" style={{ width: '74%', height: '15%', bottom: '7%' }} />
                <motion.img
                  src={cms.assets.heroHomeCutout}
                  alt="Tách latte gốm đặc trưng Sunday Brew"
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
            </div>

            {/* Layer 3: Foreground Interlocking Ribbon Loop Over Cup */}
            <HeroRibbon variant="home-front" />

            {/* Stickers placed strictly clear of H1, cup, and ribbon */}
            <motion.img
              src={cms.stickers.heroHomeBadge.image}
              alt={cms.stickers.heroHomeBadge.label}
              className="hero-sticker-badge"
              style={{ y: badgeParallaxY }}
              initial={{ opacity: 0, scale: 0.65, rotate: -14 }}
              animate={{
                opacity: 1,
                scale: 1,
                rotate: cms.stickers.heroHomeBadge.rotation ?? -6,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.22 }}
            />

            <motion.img
              src={cms.stickers.heroHomeFloat.image}
              alt={cms.stickers.heroHomeFloat.label}
              className="hero-sticker-float"
              style={{ y: floatParallaxY }}
              animate={{
                rotate: [
                  cms.stickers.heroHomeFloat.rotation ?? -10,
                  (cms.stickers.heroHomeFloat.rotation ?? -10) + 4,
                  cms.stickers.heroHomeFloat.rotation ?? -10,
                ],
              }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          <div className="hero-bottom-row" style={{ position: 'relative', zIndex: 5 }}>
            <div style={{ pointerEvents: 'auto' }}>
              <ScallopedButton to="/menu" variant="citron">
                Khám phá thực đơn
              </ScallopedButton>
            </div>

            <motion.p
              className="text-body hero-sub-right"
              style={{ color: 'var(--token-warm-cream)', opacity: 0.96 }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 0.96, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
            >
              {cms.copy.homeHeroSubtitle}
            </motion.p>
          </div>
        </div>

        <ScallopedWave position="bottom" fillColor="var(--token-royal-blue)" />
      </section>

      {/* 2. ABOUT BAND (Centered H2 + Photo Left + Sticker & Copy Right) */}
      <section id="about-section" className="section-band section-cream surface-cream">
        <div className="section-inner">
          <motion.h2
            className="text-h1"
            style={{
              color: 'var(--token-royal-blue)',
              textAlign: 'center',
              maxWidth: '780px',
              margin: '0 auto 56px',
              whiteSpace: 'pre-line',
            }}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
          >
            {cms.copy.homeAboutTitle}
          </motion.h2>

          <div className="about-split">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.55 }}
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                aspectRatio: '4 / 3',
              }}
            >
              <img
                src={cms.assets.aboutHomePhoto}
                alt="Barista phục vụ những tách latte vừa rót"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '24px',
              }}
            >
              <img
                src={aboutBadge.image}
                alt={aboutBadge.label}
                style={{
                  width: '130px',
                  height: '130px',
                  objectFit: 'contain',
                  transform: `rotate(${aboutBadge.rotation ?? 6}deg)`,
                }}
              />

              <p
                className="text-intro"
                style={{ color: 'var(--token-royal-blue)', fontWeight: 500 }}
              >
                {cms.copy.homeAboutBody}
              </p>

              <p className="text-body" style={{ color: 'var(--token-deep-navy)' }}>
                Tụi mình rang hạt theo từng mẻ nhỏ hằng tuần, đánh sữa yến mạch và sữa tươi mịn mượt, và luôn dành sẵn bánh nướng nóng hổi ngay quầy bar.
              </p>

              <ScallopedButton to="/our-cafe" variant="blue">
                Về quán chúng mình
              </ScallopedButton>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. OUR BEST SELLERS (Centered H2 + Subtitle + Full-Bleed Carousel + Centered Blue CTA) */}
      <section
        id="best-seller"
        className="section-band section-cream surface-cream"
        style={{ paddingTop: '48px', paddingInline: 0 }}
      >
        <div
          className="section-inner"
          style={{ paddingInline: 'var(--section-pad-x)', marginBottom: '40px', textAlign: 'center' }}
        >
          <motion.h2
            className="text-h1"
            style={{ color: 'var(--token-royal-blue)', textAlign: 'center' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
          >
            {cms.copy.homeBestSellerTitle}
          </motion.h2>
          <p
            className="text-body"
            style={{
              maxWidth: '460px',
              margin: '16px auto 0',
              color: 'var(--token-deep-navy)',
            }}
          >
            Những ly cà phê được yêu thích nhất tại quầy — pha mới mỗi sáng từ hạt rang mẻ nhỏ.
          </p>
        </div>

        <div className="bestsellers-row">
          {bestSellers.map((item) => (
            <ProductCard key={item.id} item={item} fixedWidth />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '36px' }}>
          <ScallopedButton to="/menu" variant="blue">
            Khám phá thực đơn
          </ScallopedButton>
        </div>
      </section>

      {/* 4. HOW TO ORDER (BLUE BAND + SUBTITLE + CARD STACK) */}
      <section id="ordering-section" className="section-band section-blue" style={{ position: 'relative' }}>
        <ScallopedWave position="top" fillColor="var(--token-royal-blue)" />

        <div
          className="section-inner"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '32px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <motion.h2
              className="text-h1"
              style={{ color: 'var(--token-warm-cream)' }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.5 }}
            >
              {cms.copy.homeHowToOrderTitle}
            </motion.h2>
            <p
              className="text-body"
              style={{
                maxWidth: '440px',
                color: 'var(--token-warm-cream)',
                opacity: 0.92,
              }}
            >
              Ghé nhâm nhi tại quán mỗi sáng hoặc đặt trước hộp cà phê giữ nhiệt cho cả đội ngũ.
            </p>
          </div>

          <CardStack cards={cms.cardStacks.howToOrder} ariaLabel="Hướng dẫn cách đặt món" />
        </div>

        <ScallopedWave position="bottom" fillColor="var(--token-royal-blue)" />
      </section>

      {/* 5. COME ON IN (2-COLUMN VISIT SECTION) */}
      <VisitSection />

      {/* 6. STICKER TICKER MARQUEE */}
      <section className="section-cream surface-cream">
        <StickerMarquee stickers={cms.stickers.marquee} />
      </section>

      {/* 7. FAQ SECTION (CREAM SURFACE) */}
      <FaqSection variant="cream" />

      {/* 8. FOLLOW THE CREMA (5-PHOTO STACK) */}
      <FollowCrumbsSection />

      <style>{`
        .hero-inner-4corner {
          width: 100%;
          max-width: 1440px;
          min-height: 100vh;
          margin: 0 auto;
          padding: 120px 72px 56px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }
        .hero-visual-stage {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .hero-h1-left {
          font-size: clamp(62px, 5.2vw, 76px);
          max-width: 680px;
          text-align: left;
        }
        .hero-bottom-row {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 32px;
        }
        .hero-sub-right {
          width: 401px;
          max-width: 100%;
          text-align: left;
        }
        .hero-centerpiece {
          position: absolute;
          left: 50%;
          top: 52%;
          width: 410px;
          height: 372px;
          transform: translate(-50%, -50%);
          z-index: 2;
          pointer-events: none;
        }
        .hero-sticker-badge {
          position: absolute;
          right: 9%;
          top: 24%;
          width: 164px;
          height: 164px;
          object-fit: contain;
          z-index: 4;
          pointer-events: none;
        }
        .hero-sticker-float {
          position: absolute;
          left: 11%;
          bottom: 20%;
          top: auto;
          width: 132px;
          height: 132px;
          object-fit: contain;
          z-index: 4;
          pointer-events: none;
        }
        .about-split {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 72px;
          align-items: center;
        }
        @media (max-width: 1199.98px) {
          .hero-inner-4corner {
            padding: 108px 40px 48px;
          }
          .hero-h1-left {
            font-size: clamp(50px, 5.4vw, 64px);
            max-width: 560px;
          }
          .hero-centerpiece {
            width: 360px;
            height: 328px;
          }
          .hero-sticker-badge {
            right: 5%;
            top: 24%;
            width: 132px;
            height: 132px;
          }
          .hero-sticker-float {
            left: 7%;
            bottom: 19%;
            width: 108px;
            height: 108px;
          }
          .about-split {
            gap: 48px;
          }
        }
        @media (max-width: 809.98px) {
          .hero-inner-4corner {
            min-height: 100svh;
            padding: 92px 20px 64px;
            justify-content: space-between;
            gap: 12px;
          }
          .hero-h1-left {
            font-size: var(--h1-size);
            max-width: 350px;
          }
          .hero-visual-stage {
            position: relative;
            inset: auto;
            width: 100%;
            height: 270px;
            margin: 4px 0;
            flex-shrink: 0;
            overflow: visible;
          }
          .hero-centerpiece {
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            width: 240px;
            height: 218px;
          }
          .hero-bottom-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 18px;
          }
          .hero-sub-right {
            width: 100%;
          }
          .hero-sticker-badge {
            right: 8px;
            top: 0;
            width: 88px;
            height: 88px;
          }
          .hero-sticker-float {
            left: 8px;
            top: auto;
            bottom: 0;
            width: 76px;
            height: 76px;
          }
          .about-split {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }
      `}</style>
    </>
  );
};
