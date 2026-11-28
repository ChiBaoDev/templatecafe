import React, { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { useCms } from '../../context/CmsContext';

const PHOTO_POSES = [
  { x: 0, y: 0, scale: 1, rotate: 5.5 },
  { x: -23.4, y: 5.76, scale: 0.994, rotate: -6.05 },
  { x: 24.44, y: -3.84, scale: 0.988, rotate: 9.9 },
  { x: -14.56, y: -8.64, scale: 0.982, rotate: -11 },
  { x: 11.44, y: 10.56, scale: 0.976, rotate: 2.2 },
];

export const PhotoStack: React.FC = () => {
  const { cms } = useCms();
  const photos = cms.photoStack;
  const [order, setOrder] = useState<number[]>(() => photos.map((_, i) => i));
  const dragX = useMotionValue(0);
  const frontDragRotate = useTransform(dragX, [-160, 0, 160], [-8, 5.5, 18]);

  React.useEffect(() => {
    setOrder(photos.map((_, i) => i));
  }, [photos.length]);

  const cyclePhoto = () => {
    dragX.set(0);
    setOrder((prev) => {
      if (prev.length <= 1) return prev;
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '520px',
        aspectRatio: '1 / 1',
        margin: '0 auto',
      }}
    >
      {/* Large hand-drawn coffee bag/cup line-art watermark positioned completely outside card edges */}
      {cms.uiIcons.photoWatermarkIcon && (
        <img
          src={cms.uiIcons.photoWatermarkIcon}
          alt=""
          aria-hidden="true"
          className="photostack-watermark"
          style={{
            position: 'absolute',
            right: '-250px',
            bottom: '-30px',
            width: '320px',
            height: '320px',
            objectFit: 'contain',
            opacity: 0.055,
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />
      )}

      {order.map((photoIdx, stackPos) => {
        const photo = photos[photoIdx];
        if (!photo) return null;
        const isFront = stackPos === 0;
        const pose = PHOTO_POSES[Math.min(stackPos, PHOTO_POSES.length - 1)];

        return (
          <motion.button
            key={photo.id}
            type="button"
            data-stack-card="true"
            onClick={isFront ? cyclePhoto : undefined}
            aria-label={isFront ? `Ảnh tiếp theo: ${photo.caption}` : photo.caption}
            style={{
              position: 'absolute',
              left: '14%',
              top: '11%',
              width: '72%',
              height: '78%',
              padding: '6px',
              borderRadius: '16px',
              border: 'none',
              backgroundColor: 'var(--token-warm-cream)',
              boxShadow: 'var(--shadow-polaroid)',
              cursor: isFront ? 'grab' : 'default',
              touchAction: 'pan-y',
              userSelect: 'none',
              zIndex: order.length - stackPos,
              pointerEvents: isFront ? 'auto' : 'none',
              x: isFront ? dragX : undefined,
              rotate: isFront ? frontDragRotate : undefined,
            }}
            animate={{
              x: isFront ? undefined : pose.x,
              y: pose.y,
              scale: pose.scale,
              rotate: isFront ? undefined : pose.rotate,
            }}
            whileHover={isFront ? { scale: 1.025, y: -4 } : undefined}
            whileTap={isFront ? { scale: 0.98, cursor: 'grabbing' } : undefined}
            drag={isFront ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.48}
            dragTransition={{ bounceStiffness: 310, bounceDamping: 22 }}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 45 || Math.abs(info.velocity.x) > 250) {
                cyclePhoto();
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
            <img
              src={photo.image}
              alt={photo.caption}
              draggable={false}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '11px',
              }}
            />
          </motion.button>
        );
      })}
      <style>{`
        @media (max-width: 1199.98px) {
          .photostack-watermark {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
