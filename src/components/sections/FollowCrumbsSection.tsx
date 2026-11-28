import React from 'react';
import { motion } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import { PhotoStack } from '../interactive/PhotoStack';
import { ScallopedButton } from '../common/ScallopedButton';

export const FollowCrumbsSection: React.FC = () => {
  const { cms } = useCms();

  return (
    <section
      className="section-band section-cream surface-cream"
      style={{ paddingTop: '96px', paddingBottom: '120px' }}
    >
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
        <motion.h2
          className="text-h1"
          style={{ color: 'var(--token-royal-blue)' }}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.5 }}
        >
          {cms.copy.followStackTitle}
        </motion.h2>

        <PhotoStack />

        <ScallopedButton href={cms.brand.instagramUrl} variant="blue">
          Theo dõi trên Instagram
        </ScallopedButton>
      </div>
    </section>
  );
};
