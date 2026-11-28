import React from 'react';
import { motion } from 'motion/react';

interface HeroRibbonProps {
  variant: 'home-back' | 'home-front' | 'subpage-back' | 'subpage-front';
}

const HOME_RIBBON_BACK =
  'M -171 428.37 C 165.54 537.82 384.32 334.56 689.71 334.56 C 1008.77 334.56 1068.02 432.28 926.73 518.28 C 780.87 612.09 484.6 619.91 484.6 514.37 C 484.6 424.46 794.54 428.37 922.17 549.55 C 1113.6 694.17 1325.25 658.99 1545 647.27';

const HOME_RIBBON_FRONT =
  'M 926.73 518.28 C 780.87 612.09 484.6 619.91 484.6 514.37';

const SUBPAGE_RIBBON_BACK =
  'M -160 568 C 142 664 388 424 686 414 C 986 404 1084 510 924 606 C 756 706 446 700 446 588 C 446 490 778 492 928 624 C 1114 770 1320 730 1560 712';

const SUBPAGE_RIBBON_FRONT =
  'M 924 606 C 756 706 446 700 446 588';

/**
 * Exact Framer 2-layer interlocking SVG hero ribbons:
 * - *-back sits behind the centered cutout image (zIndex: 1)
 * - *-front renders only the foreground loop segment on top of the cutout (zIndex: 3)
 */
export const HeroRibbon: React.FC<HeroRibbonProps> = ({ variant }) => {
  if (variant === 'home-back') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1425 900"
        preserveAspectRatio="xMidYMid slice"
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
          d={HOME_RIBBON_BACK}
          fill="none"
          stroke="#fff9ec"
          strokeWidth={30}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0.12, opacity: 0.85 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    );
  }

  if (variant === 'home-front') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1425 900"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          overflow: 'visible',
          pointerEvents: 'none',
          zIndex: 3,
        }}
      >
        <motion.path
          d={HOME_RIBBON_FRONT}
          fill="none"
          stroke="#fff9ec"
          strokeWidth={30}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    );
  }

  if (variant === 'subpage-back') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1425 820"
        preserveAspectRatio="xMidYMid slice"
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
          d={SUBPAGE_RIBBON_BACK}
          fill="none"
          stroke="#fff9ec"
          strokeWidth={30}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0.12, opacity: 0.85 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1425 820"
      preserveAspectRatio="xMidYMid slice"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 3,
      }}
    >
      <motion.path
        d={SUBPAGE_RIBBON_FRONT}
        fill="none"
        stroke="#fff9ec"
        strokeWidth={30}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
};
