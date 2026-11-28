import React from 'react';
import { useCms } from '../context/CmsContext';
import { ScallopedButton } from '../components/common/ScallopedButton';

export const NotFoundPage: React.FC = () => {
  const { cms } = useCms();

  return (
    <section
      style={{
        minHeight: '85vh',
        backgroundColor: 'var(--token-sky-blue)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '132px 24px 96px',
        textAlign: 'center',
        gap: '24px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'clamp(12px, 3vw, 28px)',
        }}
      >
        <span
          className="font-display"
          style={{
            color: 'var(--token-royal-blue)',
            fontSize: 'clamp(120px, 24vw, 293px)',
            lineHeight: 0.85,
            letterSpacing: '-0.04em',
          }}
        >
          4
        </span>
        <img
          src={cms.assets.notFoundIllustration}
          alt="Minh họa đĩa cà phê trống"
          style={{
            width: 'clamp(120px, 20vw, 220px)',
            height: 'auto',
            objectFit: 'contain',
          }}
        />
        <span
          className="font-display"
          style={{
            color: 'var(--token-royal-blue)',
            fontSize: 'clamp(120px, 24vw, 293px)',
            lineHeight: 0.85,
            letterSpacing: '-0.04em',
          }}
        >
          4
        </span>
      </div>

      <h1 className="text-h2" style={{ color: 'var(--token-royal-blue)' }}>
        Tách này đã cạn mất rồi.
      </h1>
      <p className="text-intro" style={{ color: 'var(--token-deep-navy)', maxWidth: '480px' }}>
        Có vẻ trang bạn tìm đã được nhâm nhi hết sạch. Quay lại quầy pha chế cùng tụi mình nhé.
      </p>

      <ScallopedButton to="/" variant="blue">
        Về trang chủ
      </ScallopedButton>
    </section>
  );
};
