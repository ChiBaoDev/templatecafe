import React, { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import type { CardStackItem } from '../../types/cms';
import { ScallopedButton } from '../common/ScallopedButton';

interface CardStackProps {
  cards: CardStackItem[];
  ariaLabel?: string;
}

const STACK_TRANSFORMS = [
  { x: 0, y: 0, scale: 1, rotate: 2 },
  { x: -31.5, y: 3.936, scale: 0.994, rotate: -2.2 },
  { x: 24, y: 8, scale: 0.986, rotate: 3.1 },
];

export const CardStack: React.FC<CardStackProps> = ({
  cards,
  ariaLabel = 'Card stack',
}) => {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const dragX = useMotionValue(0);
  const frontDragRotate = useTransform(dragX, [-180, 0, 180], [-10, 2, 14]);

  React.useEffect(() => {
    setOrder(cards.map((_, i) => i));
  }, [cards.length]);

  const cycleNext = () => {
    dragX.set(0);
    setOrder((prev) => {
      if (prev.length <= 1) return prev;
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  const bringToFront = (cardIdx: number) => {
    setOrder((prev) => {
      const pos = prev.indexOf(cardIdx);
      if (pos <= 0) return prev;
      return [...prev.slice(pos), ...prev.slice(0, pos)];
    });
  };

  return (
    <>
      {/* Desktop & Tablet Interactive Draggable Stack */}
      <div
        role="region"
        aria-label={ariaLabel}
        className="card-stack-desktop"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '720px',
          minHeight: '348px',
          margin: '0 auto',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <AnimatePresence initial={false}>
          {order.map((cardIdx, stackPos) => {
            const card = cards[cardIdx];
            if (!card) return null;
            const isFront = stackPos === 0;
            const pose = STACK_TRANSFORMS[Math.min(stackPos, STACK_TRANSFORMS.length - 1)];

            return (
              <motion.div
                key={card.id}
                role="button"
                tabIndex={isFront ? 0 : -1}
                aria-label={`${card.title} — nhấn hoặc kéo để xem thẻ tiếp theo`}
                onClick={() => (isFront ? cycleNext() : bringToFront(cardIdx))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    cycleNext();
                  }
                }}
                style={{
                  gridArea: '1 / 1',
                  width: '100%',
                  maxWidth: '700px',
                  backgroundColor: 'var(--token-warm-cream)',
                  border: '1px solid var(--token-royal-blue)',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: 'var(--shadow-card)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '24px',
                  cursor: isFront ? 'grab' : 'pointer',
                  touchAction: 'pan-y',
                  userSelect: 'none',
                  zIndex: order.length - stackPos,
                  pointerEvents: 'auto',
                  x: isFront ? dragX : undefined,
                  rotate: isFront ? frontDragRotate : undefined,
                }}
                initial={false}
                animate={{
                  x: isFront ? undefined : pose.x,
                  y: pose.y,
                  scale: pose.scale,
                  rotate: isFront ? undefined : pose.rotate,
                  opacity: stackPos > 2 ? 0 : 1,
                }}
                whileHover={isFront ? { y: -4 } : undefined}
                whileTap={isFront ? { cursor: 'grabbing', scale: 0.985 } : undefined}
                drag={isFront ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                dragTransition={{ bounceStiffness: 320, bounceDamping: 22 }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 55 || Math.abs(info.velocity.x) > 280) {
                    cycleNext();
                  } else {
                    dragX.set(0);
                  }
                }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 24,
                }}
              >
                <div
                  style={{
                    width: '265px',
                    height: '280px',
                    flexShrink: 0,
                    borderRadius: '15px',
                    overflow: 'hidden',
                    backgroundColor: '#e8efff',
                  }}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    draggable={false}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>

                <div
                  style={{
                    flex: 1,
                    maxWidth: '400px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '14px',
                    textAlign: 'left',
                  }}
                >
                  <h3
                    className="text-h3"
                    style={{ color: 'var(--token-royal-blue)' }}
                  >
                    {card.title}
                  </h3>
                  <p
                    className="text-body"
                    style={{ color: 'var(--token-deep-navy)' }}
                  >
                    {card.body}
                  </p>
                  {card.ctaLabel && card.ctaHref && (
                    <div
                      style={{ marginTop: '6px' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ScallopedButton to={card.ctaHref} variant="citron">
                        {card.ctaLabel}
                      </ScallopedButton>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Mobile Stacked Vertical Layout (<=809.98px) */}
      <div className="card-stack-mobile">
        {cards.map((card) => (
          <div
            key={card.id}
            style={{
              width: '100%',
              backgroundColor: 'var(--token-warm-cream)',
              border: '1px solid var(--token-royal-blue)',
              borderRadius: '16px',
              padding: '20px',
              boxShadow: 'var(--shadow-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                width: '100%',
                aspectRatio: '16 / 11',
                borderRadius: '12px',
                overflow: 'hidden',
              }}
            >
              <img
                src={card.image}
                alt={card.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <h3 className="text-h3" style={{ color: 'var(--token-royal-blue)' }}>
              {card.title}
            </h3>
            <p className="text-body" style={{ color: 'var(--token-deep-navy)' }}>
              {card.body}
            </p>
            {card.ctaLabel && card.ctaHref && (
              <div>
                <ScallopedButton to={card.ctaHref} variant="citron">
                  {card.ctaLabel}
                </ScallopedButton>
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{`
        .card-stack-mobile {
          display: none;
        }
        @media (max-width: 809.98px) {
          .card-stack-desktop {
            display: none !important;
          }
          .card-stack-mobile {
            display: flex;
            flex-direction: column;
            gap: 20px;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
};
