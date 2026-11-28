import React, { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { useCms } from '../context/CmsContext';
import type { MenuCategorySlot } from '../types/cms';
import { ScallopedWave } from '../components/common/ScallopedWave';
import { ScallopedButton } from '../components/common/ScallopedButton';
import { HeroRibbon } from '../components/common/HeroRibbon';
import { CategoryFilterBar } from '../components/menu/CategoryFilterBar';
import { ProductCard } from '../components/menu/ProductCard';
import { StickerMarquee } from '../components/interactive/StickerMarquee';
import { FaqSection } from '../components/sections/FaqSection';

const PAGE_SIZE = 9;

export const MenuPage: React.FC = () => {
  const { cms } = useCms();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.4 });
  const stageParallaxY = useTransform(smoothProgress, [0, 1], [0, -30]);
  const [activeCategory, setActiveCategory] = useState<MenuCategorySlot['id']>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return cms.menuItems;
    return cms.menuItems.filter((item) => item.category === activeCategory);
  }, [activeCategory, cms.menuItems]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  const handleCategoryChange = (id: MenuCategorySlot['id']) => {
    setActiveCategory(id);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <>
      {/* 1. MENU HERO */}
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
            {cms.copy.menuHeroTitle}
          </motion.h1>
        </div>

        {/* Flanking stickers strictly clear of ribbon & H1 */}
        <img
          src={cms.stickers.heroMenuLeft.image}
          alt={cms.stickers.heroMenuLeft.label}
          className="subpage-sticker subpage-sticker-left"
          style={{
            transform: `rotate(${cms.stickers.heroMenuLeft.rotation ?? -7}deg)`,
          }}
        />
        <motion.img
          src={cms.stickers.heroMenuRight.image}
          alt={cms.stickers.heroMenuRight.label}
          className="subpage-sticker subpage-sticker-right"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            transform: `rotate(${cms.stickers.heroMenuRight.rotation ?? 10}deg)`,
          }}
        />

        <motion.div className="subpage-hero-stage" style={{ y: stageParallaxY }}>
          <div className="cutout-shadow" style={{ width: '74%', height: '15%', bottom: '7%' }} />
          <motion.img
            src={cms.assets.heroMenuCutout}
            alt="Ly espresso sữa đá Sunday Brew"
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

      {/* 2. MENU FILTER & 3-COLUMN GRID */}
      <section className="section-band section-cream surface-cream">
        <div className="section-inner">
          <h2
            className="text-h1"
            style={{
              color: 'var(--token-royal-blue)',
              textAlign: 'center',
              marginBottom: '40px',
            }}
          >
            {cms.copy.menuSectionTitle}
          </h2>

          <CategoryFilterBar
            categories={cms.categories}
            activeId={activeCategory}
            onSelect={handleCategoryChange}
          />

          <motion.div
            key={activeCategory}
            initial={{ opacity: 0.35, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="menu-grid"
          >
            {visibleItems.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </motion.div>

          {hasMore && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '48px' }}>
              <ScallopedButton
                variant="blue"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                Xem thêm
              </ScallopedButton>
            </div>
          )}
        </div>
      </section>

      {/* 3. STICKER TICKER */}
      <section className="section-cream surface-cream">
        <StickerMarquee stickers={cms.stickers.marquee} />
      </section>

      {/* 4. FAQ (CREAM SURFACE) */}
      <FaqSection variant="cream" />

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
        .menu-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 36px 24px;
          justify-items: center;
        }
        @media (max-width: 1120px) {
          .menu-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .subpage-sticker {
            width: 100px;
            height: 100px;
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
          .menu-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
};
