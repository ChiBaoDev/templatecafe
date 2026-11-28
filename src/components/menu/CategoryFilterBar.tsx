import React from 'react';
import { motion } from 'motion/react';
import type { MenuCategorySlot } from '../../types/cms';

interface CategoryFilterBarProps {
  categories: MenuCategorySlot[];
  activeId: string;
  onSelect: (id: MenuCategorySlot['id']) => void;
}

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  categories,
  activeId,
  onSelect,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Menu categories"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '16px',
        marginBottom: '48px',
      }}
    >
      {categories.map((cat) => {
        const isActive = cat.id === activeId;
        return (
          <motion.button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(cat.id)}
            whileHover={{ y: -3, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className="category-tile"
            style={{
              width: '112px',
              height: '112px',
              borderRadius: '24px',
              border: isActive
                ? '1px solid rgba(9, 68, 186, 0.14)'
                : '1px solid rgba(9, 68, 186, 0.16)',
              backgroundColor: isActive ? 'var(--token-citron)' : 'var(--token-warm-cream)',
              boxShadow: isActive ? '0 8px 20px rgba(9, 68, 186, 0.12)' : 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '10px 8px',
              cursor: 'pointer',
              color: 'var(--token-deep-navy)',
            }}
          >
            <img
              src={cat.icon}
              alt=""
              aria-hidden="true"
              style={{
                width: '60px',
                height: '60px',
                objectFit: 'contain',
              }}
            />
            <span
              className="font-display"
              style={{
                fontSize: '14px',
                lineHeight: 1.1,
                color: 'var(--token-royal-blue)',
              }}
            >
              {cat.label}
            </span>
          </motion.button>
        );
      })}
      <style>{`
        @media (max-width: 809.98px) {
          .category-tile {
            width: 88px !important;
            height: 88px !important;
            border-radius: 20px !important;
            padding: 8px 6px !important;
          }
          .category-tile img {
            width: 44px !important;
            height: 44px !important;
          }
          .category-tile span {
            font-size: 12px !important;
          }
        }
      `}</style>
    </div>
  );
};
