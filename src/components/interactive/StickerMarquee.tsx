import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { StickerSlot } from '../../types/cms';

interface StickerMarqueeProps {
  stickers: StickerSlot[];
}

export const StickerMarquee: React.FC<StickerMarqueeProps> = ({ stickers }) => {
  const [paused, setPaused] = useState(false);

  if (stickers.length === 0) return null;

  const renderGroup = (prefix: string, ariaHidden?: boolean) => (
    <ul
      aria-hidden={ariaHidden}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: '64px',
        margin: 0,
        padding: '0 32px',
        listStyle: 'none',
      }}
    >
      {stickers.map((item) => (
        <li
          key={`${prefix}-${item.id}`}
          className="ticker-item"
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `rotate(${item.rotation ?? -6}deg)`,
          }}
        >
          <img
            src={item.image}
            alt={ariaHidden ? '' : item.label}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Minh họa sticker Sunday Brew"
      className="sticker-marquee-section"
      style={{ position: 'relative', width: '100%', padding: '96px 0' }}
    >
      <div className="ticker-viewport">
        <div className={`ticker-track is-playing ${paused ? 'is-paused' : ''}`}>
          {renderGroup('a', false)}
          {renderGroup('b', true)}
        </div>
      </div>

      {/* Subtle corner WCAG 2.2.2 Pause/Play control */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Chạy tiếp sticker' : 'Tạm dừng sticker'}
        title={paused ? 'Chạy tiếp sticker' : 'Tạm dừng sticker'}
        className="ticker-pause-btn"
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>

      <style>{`
        .ticker-item {
          width: 148px;
          height: 148px;
        }
        .ticker-pause-btn {
          position: absolute;
          right: 24px;
          bottom: 18px;
          width: 34px;
          height: 34px;
          border-radius: 999px;
          border: 1px solid rgba(9, 68, 186, 0.22);
          background: rgba(255, 249, 236, 0.85);
          color: var(--token-royal-blue);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          opacity: 0.45;
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .ticker-pause-btn:hover,
        .ticker-pause-btn:focus-visible {
          opacity: 1;
          transform: scale(1.06);
        }
        @media (max-width: 809.98px) {
          .sticker-marquee-section {
            padding: 60px 0 !important;
          }
          .ticker-item {
            width: 106px;
            height: 106px;
          }
        }
      `}</style>
    </section>
  );
};
