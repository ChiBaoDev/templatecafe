import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { Link } from 'react-router-dom';
import { useCms } from '../context/CmsContext';
import { ScallopedWave } from '../components/common/ScallopedWave';
import { ScallopedButton } from '../components/common/ScallopedButton';
import { HeroRibbon } from '../components/common/HeroRibbon';
import { CardStack } from '../components/interactive/CardStack';
import { FollowCrumbsSection } from '../components/sections/FollowCrumbsSection';

export const CateringPage: React.FC = () => {
  const { cms } = useCms();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.4 });
  const stageParallaxY = useTransform(smoothProgress, [0, 1], [0, -30]);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    date: '',
    guests: '',
    boxSize: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const firstInvalidRef = useRef<HTMLInputElement | null>(null);

  const rightSticker = cms.stickers.heroCateringRight ?? cms.stickers.heroMenuRight;

  const validateField = (key: string, value: string): string => {
    if (key === 'name' && !value.trim()) return 'Vui lòng nhập họ và tên.';
    if (key === 'email') {
      if (!value.trim()) return 'Vui lòng nhập địa chỉ email.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Vui lòng nhập email hợp lệ.';
    }
    if (key === 'date' && !value.trim()) return 'Vui lòng chọn ngày nhận hộp.';
    if (key === 'guests' && (!value.trim() || Number(value) < 1)) return 'Vui lòng nhập số lượng khách dự kiến.';
    if (key === 'boxSize' && !value.trim()) return 'Vui lòng cho biết loại hộp hoặc số lượng mong muốn.';
    return '';
  };

  const handleChange = (key: keyof typeof formState, value: string) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleBlur = (key: keyof typeof formState) => {
    if (formState[key].trim()) {
      const err = validateField(key, formState[key]);
      setErrors((prev) => ({ ...prev, [key]: err }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    (['name', 'email', 'date', 'guests', 'boxSize'] as const).forEach((k) => {
      const msg = validateField(k, formState[k]);
      if (msg) nextErrors[k] = msg;
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitted(false);
      firstInvalidRef.current?.focus();
      return;
    }

    setErrors({});
    setSubmitted(true);
    setFormState({ name: '', email: '', date: '', guests: '', boxSize: '', notes: '' });
  };

  return (
    <>
      {/* 1. HERO */}
      <section
        ref={heroRef}
        className="section-blue subpage-hero"
        style={{
          position: 'relative',
          minHeight: '820px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: '132px',
          paddingBottom: '48px',
          paddingInline: 'var(--section-pad-x)',
          textAlign: 'center',
          overflow: 'visible',
        }}
      >
        <div className="hero-bg-image-wrap" aria-hidden="true">
          <img src={cms.assets.heroTexture} alt="" />
        </div>
        <div className="hero-bg-shade" aria-hidden="true" />

        <HeroRibbon variant="subpage-back" />

        <div className="section-inner" style={{ position: 'relative', zIndex: 4 }}>
          <motion.h1
            className="text-h1"
            style={{ color: 'var(--token-warm-cream)', maxWidth: '820px', margin: '0 auto', whiteSpace: 'pre-line' }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            {cms.copy.cateringHeroTitle}
          </motion.h1>
        </div>

        {/* Flanking stickers strictly clear of ribbon & H1 */}
        <img
          src={cms.stickers.heroCateringLeft.image}
          alt={cms.stickers.heroCateringLeft.label}
          className="subpage-sticker subpage-sticker-left"
          style={{
            transform: `rotate(${cms.stickers.heroCateringLeft.rotation ?? -8}deg)`,
          }}
        />
        {rightSticker && (
          <img
            src={rightSticker.image}
            alt={rightSticker.label}
            className="subpage-sticker subpage-sticker-right"
            style={{
              transform: `rotate(${rightSticker.rotation ?? 9}deg)`,
            }}
          />
        )}

        <motion.div className="subpage-hero-stage" style={{ y: stageParallaxY }}>
          <div className="cutout-shadow" style={{ width: '74%', height: '15%', bottom: '7%' }} />
          <motion.img
            src={cms.assets.heroCateringCutout}
            alt="Bánh sừng bò và phần cà phê cho buổi tiệc"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            style={{
              position: 'relative',
              zIndex: 2,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transformOrigin: '50% 82%',
            }}
          />
        </motion.div>

        <HeroRibbon variant="subpage-front" />
        <ScallopedWave position="bottom" fillColor="var(--token-royal-blue)" />
      </section>

      {/* 2. BOX OPTIONS (Horizontal Cream Cards with Thin Blue Border) */}
      <section className="section-band section-cream surface-cream">
        <div className="section-inner" style={{ maxWidth: '900px' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2
              className="text-h1"
              style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}
            >
              {cms.copy.cateringBoxesTitle}
            </h2>
            <p className="text-intro" style={{ color: 'var(--token-deep-navy)', maxWidth: '560px', margin: '0 auto' }}>
              Chọn kích cỡ hộp phù hợp, chốt hương vị hạt trong ngày và gửi yêu cầu cho quán nhé.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {[
              {
                title: 'Hộp 6 Ly',
                desc: 'Lý tưởng cho buổi họp sáng studio hoặc nhóm nhỏ. Gồm 6 ly latte nóng hoặc pour over giữ nhiệt kèm sữa yến mạch, sữa tươi và ly đầy đủ.',
                image: cms.assets.cateringBox6Photo,
              },
              {
                title: 'Hộp 12 Ly',
                desc: 'Thiết kế cho họp công ty hoặc tiệc brunch cuối tuần. Phối hợp linh hoạt cold brew đóng chai, flat white yến mạch và bánh ăn kèm.',
                image: cms.assets.cateringBox12Photo,
              },
            ].map((box) => (
              <div key={box.title} className="catering-horizontal-card">
                <div className="catering-card-img-wrap">
                  <img
                    src={box.image}
                    alt={box.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '14px',
                  }}
                >
                  <h3 className="text-h3" style={{ color: 'var(--token-royal-blue)', fontSize: '32px' }}>
                    {box.title}
                  </h3>
                  <p className="text-body" style={{ color: 'var(--token-deep-navy)' }}>
                    {box.desc}
                  </p>
                  <div style={{ marginTop: '4px' }}>
                    <ScallopedButton to="/menu" variant="citron">
                      Khám phá thực đơn
                    </ScallopedButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CATERING PROCESS (CARD STACK) */}
      <section className="section-band section-blue" style={{ position: 'relative' }}>
        <ScallopedWave position="top" fillColor="var(--token-royal-blue)" />
        <div
          className="section-inner"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '44px',
          }}
        >
          <h2 className="text-h1" style={{ color: 'var(--token-warm-cream)' }}>
            {cms.copy.cateringProcessTitle}
          </h2>
          <CardStack cards={cms.cardStacks.cateringProcess} ariaLabel="Quy trình đặt hộp tiệc" />
        </div>
        <ScallopedWave position="bottom" fillColor="var(--token-royal-blue)" />
      </section>

      {/* 4. CATERING ENQUIRY FORM */}
      <section className="section-band section-cream surface-cream" style={{ paddingBottom: '36px' }}>
        <div className="section-inner" style={{ maxWidth: '640px' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h2 className="text-h1" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
              {cms.copy.cateringFormTitle}
            </h2>
            <p className="text-intro" style={{ color: 'var(--token-deep-navy)' }}>
              {cms.copy.cateringFormSubtitle}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            aria-label="Biểu mẫu đặt hộp tiệc cà phê"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {[
              { key: 'name' as const, label: 'Họ và tên', type: 'text', autoComplete: 'name', required: true },
              { key: 'email' as const, label: 'Email', type: 'email', autoComplete: 'email', required: true },
              { key: 'date' as const, label: 'Ngày nhận hộp', type: 'date', autoComplete: 'off', required: true },
              { key: 'guests' as const, label: 'Số lượng khách', type: 'number', autoComplete: 'off', required: true },
              { key: 'boxSize' as const, label: 'Loại hộp hoặc số lượng', type: 'text', autoComplete: 'off', required: true },
            ].map((field) => {
              const hasErr = Boolean(errors[field.key]);
              const isFirstErr = hasErr && Object.keys(errors)[0] === field.key;
              return (
                <div key={field.key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label
                    htmlFor={`cat-${field.key}`}
                    style={{ fontWeight: 600, color: 'var(--token-royal-blue)', fontSize: '15px' }}
                  >
                    {field.label} <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={isFirstErr ? firstInvalidRef : undefined}
                    id={`cat-${field.key}`}
                    name={field.key}
                    type={field.type}
                    required={field.required}
                    autoComplete={field.autoComplete}
                    value={formState[field.key]}
                    aria-invalid={hasErr ? 'true' : undefined}
                    aria-describedby={hasErr ? `err-${field.key}` : undefined}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    onBlur={() => handleBlur(field.key)}
                    style={{
                      minHeight: '52px',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: hasErr ? '1.5px solid var(--token-burnt-orange)' : '1px solid var(--token-border-blue)',
                      backgroundColor: '#ffffff',
                      color: 'var(--token-deep-navy)',
                      fontSize: '16px',
                    }}
                  />
                  {hasErr && (
                    <span id={`err-${field.key}`} style={{ color: 'var(--token-burnt-orange)', fontSize: '14px' }}>
                      {errors[field.key]}
                    </span>
                  )}
                </div>
              );
            })}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label
                htmlFor="cat-notes"
                style={{ fontWeight: 600, color: 'var(--token-royal-blue)', fontSize: '15px' }}
              >
                Dịp tổ chức &amp; ghi chú sữa hạt / ăn kiêng
              </label>
              <textarea
                id="cat-notes"
                name="notes"
                rows={4}
                value={formState.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="Ví dụ: 50% sữa yến mạch, có cà phê decaf, giao trước 9h sáng..."
                style={{
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: '1px solid var(--token-border-blue)',
                  backgroundColor: '#ffffff',
                  color: 'var(--token-deep-navy)',
                  fontSize: '16px',
                  resize: 'vertical',
                }}
              />
            </div>

            <p className="text-small" style={{ margin: 0, opacity: 0.85 }}>
              Khi gửi yêu cầu, bạn đồng ý với{' '}
              <Link to="/privacy-policy" style={{ color: 'var(--token-royal-blue)', textDecoration: 'underline' }}>
                Chính sách bảo mật của quán.
              </Link>
            </p>

            <div>
              <ScallopedButton type="submit" variant="blue">
                Gửi yêu cầu đặt hộp
              </ScallopedButton>
            </div>

            <div role="status" aria-live="polite" style={{ minHeight: '22px' }}>
              {submitted && (
                <p style={{ margin: 0, color: 'var(--token-royal-blue)', fontWeight: 600 }}>
                  Đã nhận yêu cầu! Barista trưởng sẽ phản hồi xác nhận đơn hộp cà phê trong vòng 24 giờ.
                </p>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* 5. PHOTO STACK */}
      <FollowCrumbsSection />

      <style>{`
        .subpage-hero-stage {
          position: relative;
          width: 100%;
          max-width: 480px;
          height: 430px;
          margin: 16px auto 0;
          z-index: 2;
        }
        .subpage-sticker {
          position: absolute;
          top: 23%;
          width: 124px;
          height: 124px;
          object-fit: contain;
          z-index: 4;
          pointer-events: none;
        }
        .subpage-sticker-left {
          left: 8%;
        }
        .subpage-sticker-right {
          right: 8%;
        }
        .catering-horizontal-card {
          background-color: var(--token-warm-cream);
          border: 1px solid var(--token-border-blue);
          border-radius: 16px;
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 32px;
        }
        .catering-card-img-wrap {
          width: 260px;
          height: 260px;
          flex-shrink: 0;
          border-radius: 12px;
          overflow: hidden;
        }
        @media (max-width: 1120px) {
          .subpage-sticker {
            width: 100px;
            height: 100px;
          }
        }
        @media (max-width: 809.98px) {
          .subpage-hero {
            min-height: 620px !important;
          }
          .subpage-hero-stage {
            max-width: 300px;
            height: 290px;
          }
          .subpage-sticker {
            display: none;
          }
          .catering-horizontal-card {
            flex-direction: column;
            align-items: flex-start;
            gap: 20px;
          }
          .catering-card-img-wrap {
            width: 100%;
            height: 220px;
          }
        }
      `}</style>
    </>
  );
};
