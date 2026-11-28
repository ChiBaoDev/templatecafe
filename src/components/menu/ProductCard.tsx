import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import type { MenuItem } from '../../types/cms';

interface ProductCardProps {
  item: MenuItem;
  fixedWidth?: boolean;
}

const CARD_RIBBON_PATH =
  'M -45.84 131.92 C -94 178.57 20 60.28 179.125 60.28 C 345.375 60.28 376.25 133.59 302.625 170.24 C 226.625 210.23 72.25 213.56 72.25 168.58 C 72.25 130.26 233.75 131.92 300.25 183.57 C 400 245.22 355.26 230.22 502 225.22';

/**
 * Replicates Framer .framer-MDffD product card:
 * - Blue studio backdrop box (382x280px, border-radius 16px)
 * - Floating transparent PNG coffee cutout with elliptical ground shadow
 * - Dual cream + citron SVG ribbon drawing around the cup on hover
 * - Centered citron pill price, Lilita One 28px #102a56 title, 2-line centered description
 */
export const ProductCard: React.FC<ProductCardProps> = ({ item, fixedWidth = false }) => {
  const { cms } = useCms();
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      whileTap={{ scale: 0.99 }}
      style={{
        width: fixedWidth ? '382px' : '100%',
        minWidth: fixedWidth ? '382px' : undefined,
        maxWidth: '382px',
        flexShrink: 0,
        background: 'transparent',
        border: 'none',
        padding: 0,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
        cursor: 'pointer',
        scrollSnapAlign: 'start',
      }}
    >
      <figure
        style={{
          margin: 0,
          position: 'relative',
          width: '100%',
          height: '280px',
          borderRadius: '16px',
          overflow: 'hidden',
          backgroundColor: 'var(--token-royal-blue)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Full-opacity Studio Cyclorama Backdrop */}
        <motion.img
          src={cms.assets.cardTexture}
          alt=""
          aria-hidden="true"
          animate={{ scale: hovered ? 1.04 : 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        {/* Hover Dual Swooping Ribbon (viewBox="0 0 382 280") */}
        <svg
          aria-hidden="true"
          viewBox="0 0 382 280"
          fill="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            overflow: 'visible',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <motion.path
            d={CARD_RIBBON_PATH}
            stroke="#fff9ec"
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{
              pathLength: hovered ? 0.92 : 0,
              opacity: hovered ? 1 : 0,
            }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d={CARD_RIBBON_PATH}
            stroke="#e5f36d"
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="160 1200"
            initial={false}
            animate={{
              strokeDashoffset: hovered ? -260 : 160,
              opacity: hovered ? 0.96 : 0,
            }}
            transition={{ duration: 0.56, delay: hovered ? 0.04 : 0, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        {/* Ground Shadow (compresses/expands with hover lift) */}
        <motion.div
          className="cutout-shadow"
          animate={{
            scale: hovered ? 1.08 : 1,
            opacity: hovered ? 0.48 : 0.85,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          style={{ width: '58%', height: '16%', bottom: '12%' }}
        />

        {/* Floating Photographic Cutout Image */}
        <motion.img
          src={item.image}
          alt={item.name}
          animate={{
            y: hovered ? -8 : 0,
            scale: hovered ? 1.06 : 1,
            rotate: hovered ? -2 : 0,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          style={{
            position: 'relative',
            zIndex: 2,
            width: '250px',
            height: '176px',
            objectFit: 'contain',
            transformOrigin: '50% 78%',
            pointerEvents: 'none',
          }}
        />
      </figure>

      {/* Centered Card Metadata */}
      <div
        style={{
          padding: '0 24px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '10px',
        }}
      >
        <span
          className="font-display"
          style={{
            backgroundColor: 'var(--token-citron)',
            color: 'var(--token-deep-navy)',
            padding: '6px 14px',
            borderRadius: '999px',
            fontSize: '15px',
            lineHeight: 1,
          }}
        >
          {item.price}
        </span>

        <h3
          className="font-display"
          style={{
            margin: 0,
            color: 'var(--token-deep-navy)',
            fontSize: '28px',
            lineHeight: 1.1,
            letterSpacing: '-0.04em',
          }}
        >
          {item.name}
        </h3>

        <p
          className="text-small"
          style={{
            margin: 0,
            color: 'var(--token-deep-navy)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textAlign: 'center',
          }}
        >
          {item.description}
        </p>
      </div>
    </motion.button>
  );
};
