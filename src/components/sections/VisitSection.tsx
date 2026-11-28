import React from 'react';
import { motion } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import { ScallopedButton } from '../common/ScallopedButton';

export const VisitSection: React.FC = () => {
  const { cms } = useCms();

  const weekdayTime = cms.brand.hoursWeekdays.replace(/^(Thứ 3\s*[–-]\s*Thứ 6:|Tue-Fri|Mon-Fri)\s*/i, '') || cms.brand.hoursWeekdays;
  const weekendTime = cms.brand.hoursWeekend.replace(/^(Thứ 7\s*[–-]\s*Chủ Nhật:|Sat-Sun)\s*/i, '') || cms.brand.hoursWeekend;
  const closedTime = cms.brand.hoursClosed.replace(/^(Thứ 2:|Mon)\s*/i, '') || cms.brand.hoursClosed;

  return (
    <section id="visit-section" className="section-band section-cream surface-cream">
      <div
        className="section-inner"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '48px',
        }}
      >
        <motion.h2
          className="text-h1"
          style={{ color: 'var(--token-royal-blue)', textAlign: 'center' }}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.5 }}
        >
          {cms.copy.homeVisitTitle}
        </motion.h2>

        <div className="visit-split">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.55 }}
            className="visit-photo-wrap"
          >
            <img
              src={cms.assets.storefrontPhoto}
              alt={`Mặt tiền quán ${cms.brand.name}`}
              className="visit-hero-img"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="visit-info-card"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3
                className="font-display"
                style={{
                  margin: 0,
                  fontSize: 'clamp(28px, 3vw, 40px)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.025em',
                  color: 'var(--token-royal-blue)',
                }}
              >
                {cms.brand.address}
              </h3>
              <p className="text-body" style={{ color: 'var(--token-deep-navy)' }}>
                Ghé thưởng thức espresso buổi sáng, pour over pha chậm và không gian ấm áp ngay góc phố quen.
              </p>
            </div>

            <div className="visit-hours-list">
              <div className="visit-hour-row">
                <span className="text-body" style={{ color: 'var(--token-deep-navy)' }}>Thứ 3 – Thứ 6</span>
                <span className="font-display visit-hour-val">{weekdayTime}</span>
              </div>
              <div className="visit-hour-row">
                <span className="text-body" style={{ color: 'var(--token-deep-navy)' }}>Thứ 7 – Chủ Nhật</span>
                <span className="font-display visit-hour-val">{weekendTime}</span>
              </div>
              <div className="visit-hour-row">
                <span className="text-body" style={{ color: 'var(--token-deep-navy)' }}>Thứ 2</span>
                <span className="font-display visit-hour-val">{closedTime}</span>
              </div>
            </div>

            <div>
              <ScallopedButton href={cms.brand.mapsUrl} variant="blue">
                Chỉ đường Google Maps
              </ScallopedButton>
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .visit-split {
          width: 100%;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 28px;
          align-items: stretch;
        }
        .visit-photo-wrap {
          border-radius: 16px;
          overflow: hidden;
          min-height: 540px;
          height: 540px;
        }
        .visit-info-card {
          width: 100%;
          min-height: 540px;
          background-color: var(--token-warm-cream);
          border: 1px solid var(--token-border-blue);
          border-radius: 16px;
          padding: 40px 44px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 24px;
        }
        .visit-hours-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          border-top: 1px solid rgba(129, 168, 209, 0.35);
          border-bottom: 1px solid rgba(129, 168, 209, 0.35);
          padding: 20px 0;
        }
        .visit-hour-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
        }
        .visit-hour-val {
          font-size: clamp(20px, 2vw, 26px);
          color: var(--token-royal-blue);
          letter-spacing: -0.02em;
        }
        @media (max-width: 900px) {
          .visit-split {
            grid-template-columns: 1fr;
          }
          .visit-photo-wrap {
            min-height: 320px;
            height: 320px;
          }
          .visit-info-card {
            min-height: auto;
            padding: 28px 24px;
          }
        }
      `}</style>
    </section>
  );
};
