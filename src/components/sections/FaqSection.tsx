import React from 'react';
import { motion } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import { FaqAccordion } from '../interactive/FaqAccordion';
import { ScallopedButton } from '../common/ScallopedButton';

interface FaqSectionProps {
  variant?: 'cream' | 'blue';
}

export const FaqSection: React.FC<FaqSectionProps> = ({ variant = 'cream' }) => {
  const { cms } = useCms();
  const isBlue = variant === 'blue';

  return (
    <section
      className={`section-band ${isBlue ? 'section-blue' : 'section-cream surface-cream'}`}
      style={{ position: 'relative', paddingTop: '96px', paddingBottom: '96px' }}
    >
      <div className="section-inner faq-layout">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.5 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '24px',
          }}
        >
          <h2
            id="faq-section-heading"
            className="text-h2"
            style={{ color: isBlue ? 'var(--token-warm-cream)' : 'var(--token-royal-blue)' }}
          >
            {cms.copy.homeFaqTitle}
          </h2>
          <ScallopedButton
            href={`mailto:${cms.brand.email}`}
            variant={isBlue ? 'citron' : 'blue'}
          >
            Liên hệ ngay
          </ScallopedButton>
        </motion.div>

        <FaqAccordion items={cms.faqs} headingId="faq-section-heading" />
      </div>

      <style>{`
        .faq-layout {
          display: grid;
          grid-template-columns: 0.8fr 1.2fr;
          gap: 80px;
          align-items: start;
        }
        @media (max-width: 1024px) {
          .faq-layout {
            grid-template-columns: 42% 1fr;
            gap: 40px;
          }
        }
        @media (max-width: 809.98px) {
          .faq-layout {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }
      `}</style>
    </section>
  );
};
