import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

interface ScallopedButtonProps {
  children: React.ReactNode;
  variant?: 'citron' | 'blue' | 'cream';
  to?: string;
  href?: string;
  type?: 'button' | 'submit';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

const VARIANT_COLORS = {
  citron: { fill: 'var(--token-citron)', text: 'var(--token-deep-navy)' },
  blue: { fill: 'var(--token-royal-blue)', text: 'var(--token-warm-cream)' },
  cream: { fill: 'var(--token-warm-cream)', text: 'var(--token-royal-blue)' },
};

const HOVER_MOTION = {
  y: -2,
  scale: 1.03,
  rotate: -1,
};

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 20,
};

/**
 * Generates an unstretched scalloped cloud path sized to the measured button pixel box.
 * Top and bottom edges receive uniformly proportioned rounded bumps with smooth semicircular caps.
 */
function buildCloudPath(w: number, h: number): string {
  const safeW = Math.max(w, 120);
  const safeH = Math.max(h, 48);
  const padY = 6;
  const capR = (safeH - padY * 2) / 2;
  const xStart = capR + 4;
  const xEnd = safeW - capR - 4;
  const span = Math.max(40, xEnd - xStart);
  const bumps = Math.max(4, Math.round(span / 26));
  const step = span / bumps;

  let d = `M ${xStart} ${padY} `;
  // Top bumps left -> right
  for (let i = 0; i < bumps; i++) {
    const cx = xStart + (i + 0.5) * step;
    const nx = xStart + (i + 1) * step;
    d += `Q ${cx} ${-2} ${nx} ${padY} `;
  }
  // Right semicircular end cap
  d += `C ${safeW + 2} ${padY} ${safeW + 2} ${safeH - padY} ${xEnd} ${safeH - padY} `;
  // Bottom bumps right -> left
  for (let i = bumps - 1; i >= 0; i--) {
    const cx = xStart + (i + 0.5) * step;
    const px = xStart + i * step;
    d += `Q ${cx} ${safeH + 2} ${px} ${safeH - padY} `;
  }
  // Left semicircular end cap
  d += `C ${-2} ${safeH - padY} ${-2} ${padY} ${xStart} ${padY} Z`;
  return d;
}

export const ScallopedButton: React.FC<ScallopedButtonProps> = ({
  children,
  variant = 'citron',
  to,
  href,
  type = 'button',
  onClick,
  disabled,
  className = '',
  ariaLabel,
}) => {
  const colors = VARIANT_COLORS[variant];
  const ref = useRef<HTMLSpanElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 196, h: 58 });

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cloudPath = useMemo(() => buildCloudPath(size.w, size.h), [size.w, size.h]);

  const innerContent = (
    <motion.span
      ref={ref}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '52px',
        padding: '16px 28px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.65 : 1,
        willChange: 'transform',
      }}
      whileHover={disabled ? undefined : HOVER_MOTION}
      whileTap={disabled ? undefined : { scale: 0.96, y: 0, rotate: 0 }}
      transition={SPRING_TRANSITION}
      className={className}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${size.w} ${size.h}`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          overflow: 'visible',
        }}
      >
        <path d={cloudPath} fill={colors.fill} />
      </svg>
      <span
        className="font-display"
        style={{
          position: 'relative',
          zIndex: 1,
          color: colors.text,
          fontSize: 'var(--cta-size)',
          lineHeight: '1.2em',
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
        }}
      >
        {children}
      </span>
    </motion.span>
  );

  if (to) {
    return (
      <Link to={to} aria-label={ariaLabel} style={{ display: 'inline-block' }}>
        {innerContent}
      </Link>
    );
  }

  if (href) {
    const isExternal = href.startsWith('http');
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        aria-label={ariaLabel}
        style={{ display: 'inline-block' }}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      style={{
        background: 'none',
        border: 'none',
        padding: 0,
        display: 'inline-block',
      }}
    >
      {innerContent}
    </button>
  );
};
