import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import { ScallopedWave } from '../common/ScallopedWave';

const NUDGE_DESKTOP_POS = [
  { left: '8%', top: '62%', rotate: -12 },
  { left: '40%', top: '12%', rotate: -6 },
  { left: '58%', top: '10%', rotate: 6 },
  { left: '91%', top: '66%', rotate: 10 },
  { left: '92%', top: '20%', rotate: -10 },
];

export const Footer: React.FC = () => {
  const { cms } = useCms();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const validateEmail = (value: string): string => {
    if (!value.trim()) return 'Vui lòng nhập địa chỉ email của bạn.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      return 'Vui lòng nhập email hợp lệ (ví dụ: ban@example.com).';
    }
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      setSubmitted(false);
      return;
    }
    setEmailError('');
    setSubmitted(true);
    setEmail('');
  };

  return (
    <footer
      role="contentinfo"
      className="section-blue footer-shell"
      style={{ position: 'relative' }}
    >
      <ScallopedWave position="top" fillColor="var(--token-royal-blue)" />

      <div className="footer-inner">
        {/* Top Footer Columns */}
        <div className="footer-grid">
          <div className="footer-cols">
            {/* Navigation */}
            <div>
              <h3
                className="font-display"
                style={{ margin: '0 0 12px', fontSize: '20px', color: 'var(--token-warm-cream)' }}
              >
                Điều hướng
              </h3>
              <ul className="footer-list">
                <li><Link to="/our-cafe">Về quán</Link></li>
                <li><Link to="/catering">Đặt tiệc</Link></li>
                <li><Link to="/menu">Thực đơn</Link></li>
              </ul>
            </div>

            {/* Connect */}
            <div>
              <h3
                className="font-display"
                style={{ margin: '0 0 12px', fontSize: '20px', color: 'var(--token-warm-cream)' }}
              >
                Kết nối
              </h3>
              <ul className="footer-list">
                <li><a href={`mailto:${cms.brand.email}`}>Email</a></li>
                <li><a href={`tel:${cms.brand.phone.replace(/\s+/g, '')}`}>Điện thoại</a></li>
                <li>
                  <a href={cms.brand.instagramUrl} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
              </ul>
            </div>

            {/* Visit Us */}
            <div>
              <h3
                className="font-display"
                style={{ margin: '0 0 12px', fontSize: '20px', color: 'var(--token-warm-cream)' }}
              >
                Ghé quán
              </h3>
              <ul className="footer-list">
                <li>{cms.brand.address}</li>
                <li>{cms.brand.hoursWeekdays}</li>
                <li>{cms.brand.hoursWeekend}</li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="footer-newsletter">
            <h3
              className="font-display"
              style={{ margin: '0 0 12px', fontSize: '22px', color: 'var(--token-warm-cream)' }}
            >
              Đăng ký nhận chút niềm vui.
            </h3>
            <form onSubmit={handleSubmit} noValidate aria-label="Đăng ký nhận bản tin">
              <label htmlFor="footer-newsletter-email" className="visually-hidden">
                Địa chỉ email
              </label>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input
                  id="footer-newsletter-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="ban@example.com"
                  value={email}
                  aria-invalid={emailError ? 'true' : undefined}
                  aria-describedby={emailError ? 'newsletter-err' : 'newsletter-status'}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  onBlur={() => {
                    if (email.trim()) setEmailError(validateEmail(email));
                  }}
                  style={{
                    flex: '1 0 0',
                    minWidth: 0,
                    height: '44px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.35)',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    color: 'var(--token-warm-cream)',
                    fontSize: '15px',
                  }}
                />
                <button
                  type="submit"
                  className="font-display"
                  style={{
                    width: '124px',
                    height: '44px',
                    flexShrink: 0,
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: 'var(--token-warm-cream)',
                    color: 'var(--token-royal-blue)',
                    fontSize: '15px',
                    cursor: 'pointer',
                    letterSpacing: '0.02em',
                  }}
                >
                  ĐĂNG KÝ
                </button>
              </div>
              {emailError && (
                <p
                  id="newsletter-err"
                  role="alert"
                  style={{ margin: '8px 0 0', color: 'var(--token-citron)', fontSize: '14px' }}
                >
                  {emailError}
                </p>
              )}
              <div
                id="newsletter-status"
                role="status"
                aria-live="polite"
                style={{ marginTop: '6px', minHeight: '20px', fontSize: '14px', color: 'var(--token-citron)' }}
              >
                {submitted ? 'Cảm ơn bạn đã gia nhập Hội Cà Phê! Tin rang mới sẽ gửi đến bạn sớm nhé.' : ''}
              </div>
            </form>
          </div>
        </div>

        {/* Giant Interactive Wordmark + Clean Non-Overlapping Framing Stickers */}
        <div
          className="footer-wordmark-stage"
          style={{
            position: 'relative',
            width: '100%',
            padding: '56px 0 40px',
            minHeight: 'clamp(190px, 28vw, 430px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '8px 0 0',
            overflow: 'visible',
          }}
        >
          <span
            className="font-display footer-wordmark"
            style={{
              color: 'var(--token-warm-cream)',
              letterSpacing: '-0.03em',
              lineHeight: 1.04,
              userSelect: 'none',
              whiteSpace: 'pre',
              width: 'max-content',
              textAlign: 'center',
              zIndex: 1,
            }}
          >
            {cms.brand.footerWordmark}
          </span>

          {cms.stickers.footerNudge.map((sticker, idx) => {
            const pos = NUDGE_DESKTOP_POS[idx % NUDGE_DESKTOP_POS.length];
            return (
              <motion.div
                key={sticker.id}
                className="nudge-piece"
                whileHover={{
                  scale: 1.15,
                  rotate: (sticker.rotation ?? pos.rotate) + (idx % 2 === 0 ? 12 : -12),
                  y: -10,
                }}
                whileTap={{ scale: 0.94 }}
                drag
                dragConstraints={{ left: -24, right: 24, top: -24, bottom: 24 }}
                dragElastic={0.35}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                style={{
                  position: 'absolute',
                  left: pos.left,
                  top: pos.top,
                  transform: 'translate(-50%, -50%)',
                  width: 'clamp(52px, 8.2vw, 118px)',
                  height: 'clamp(52px, 8.2vw, 118px)',
                  rotate: sticker.rotation ?? pos.rotate,
                  cursor: 'grab',
                  zIndex: 3,
                }}
              >
                <img
                  src={sticker.image}
                  alt={sticker.label}
                  draggable={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Legal Line (clear of floating bottom-right CMS pill) */}
        <div className="footer-bottom">
          <span className="text-small" style={{ opacity: 0.92 }}>
            {cms.brand.copyrightText}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <Link to="/privacy-policy" className="text-small footer-legal-link">
              Chính sách bảo mật
            </Link>
            <span aria-hidden="true" style={{ opacity: 0.6 }}>·</span>
            <Link to="/terms-and-conditions" className="text-small footer-legal-link">
              Điều khoản sử dụng
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .footer-shell {
          padding: 64px 40px 24px;
        }
        .footer-inner {
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
        }
        .footer-grid {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 80px;
          padding: 0 32px;
        }
        .footer-cols {
          display: grid;
          grid-template-columns: repeat(3, minmax(120px, 1fr));
          gap: 56px;
          flex: 1 0 0;
        }
        .footer-newsletter {
          width: 390px;
          flex-shrink: 0;
        }
        .footer-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 16px;
        }
        .footer-list a:hover,
        .footer-legal-link:hover {
          color: var(--token-citron);
          text-decoration: underline;
        }
        .footer-wordmark {
          font-size: clamp(82px, 21.5vw, 340px);
        }
        .footer-bottom {
          padding: 24px 190px 16px 32px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        @media (max-width: 1080px) {
          .footer-shell {
            padding: 48px 20px 24px;
          }
          .footer-grid {
            flex-direction: column;
            gap: 32px;
            padding: 0 20px;
          }
          .footer-cols {
            width: 100%;
            gap: 24px;
          }
          .footer-newsletter {
            width: 100%;
          }
          .footer-bottom {
            padding: 24px 190px 16px 20px;
          }
        }
        @media (max-width: 809.98px) {
          .footer-shell {
            padding: 36px 20px 24px;
          }
          .footer-grid {
            padding: 0;
          }
          .footer-cols {
            grid-template-columns: 1fr;
            gap: 24px;
            text-align: center;
          }
          .footer-bottom {
            flex-direction: column;
            align-items: center;
            text-align: center;
            padding: 24px 0 64px;
          }
        }
      `}</style>
    </footer>
  );
};
