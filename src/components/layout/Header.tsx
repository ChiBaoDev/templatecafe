import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useCms } from '../../context/CmsContext';
import { ScallopedButton } from '../common/ScallopedButton';
import { EditableIcon } from '../common/EditableIcon';

export const Header: React.FC = () => {
  const { cms } = useCms();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isBlueHeroPage = [
    '/',
    '/menu',
    '/our-cafe',
    '/our-bakery',
    '/catering',
    '/privacy-policy',
    '/terms-and-conditions',
  ].includes(location.pathname);

  const solidHeader = scrolled || mobileOpen || !isBlueHeroPage;

  const navItems = [
    { label: 'Thực đơn', to: '/menu' },
    { label: 'Về quán', to: '/our-cafe' },
    { label: 'Đặt tiệc', to: '/catering' },
  ];

  return (
    <header
      role="banner"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: solidHeader ? 'var(--token-royal-blue)' : 'rgba(9, 68, 186, 0)',
        transition: 'background-color 0.25s ease, box-shadow 0.25s ease',
        boxShadow: solidHeader ? '0 6px 24px rgba(7, 19, 35, 0.14)' : 'none',
        color: 'var(--token-warm-cream)',
      }}
    >
      <div className="header-bar">
        {/* Brand Wordmark */}
        <div style={{ flex: '1 0 0', display: 'flex', alignItems: 'center' }}>
          <Link
            to="/"
            aria-label={`Trang chủ ${cms.brand.name}`}
            style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
          >
            <img
              src={cms.assets.brandLogo}
              alt={cms.brand.name}
              className="header-logo-img"
              style={{
                height: '26px',
                width: 'auto',
                maxWidth: '185px',
                objectFit: 'contain',
              }}
            />
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav aria-label="Điều hướng chính" className="desktop-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `header-nav-link ${isActive ? 'is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right CTA */}
        <div className="desktop-cta">
          <ScallopedButton
            to={cms.brand.headerCtaHref.startsWith('/') ? cms.brand.headerCtaHref : undefined}
            href={cms.brand.headerCtaHref.startsWith('http') ? cms.brand.headerCtaHref : undefined}
            variant="citron"
          >
            {cms.brand.headerCtaLabel}
          </ScallopedButton>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <EditableIcon
            src={mobileOpen ? cms.uiIcons.mobileCloseIcon : cms.uiIcons.mobileMenuIcon}
            size={24}
          />
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Điều hướng di động"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mobile-drawer"
          >
            <div className="mobile-drawer-inner">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `mobile-nav-link ${isActive ? 'is-active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/cms"
                className={({ isActive }) =>
                  `mobile-nav-link ${isActive ? 'is-active' : ''}`
                }
              >
                Quản trị CMS
              </NavLink>
              <div style={{ paddingTop: '8px' }}>
                <ScallopedButton
                  to={cms.brand.headerCtaHref.startsWith('/') ? cms.brand.headerCtaHref : undefined}
                  href={cms.brand.headerCtaHref.startsWith('http') ? cms.brand.headerCtaHref : undefined}
                  variant="citron"
                >
                  {cms.brand.headerCtaLabel}
                </ScallopedButton>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <style>{`
        .header-bar {
          max-width: 1440px;
          margin: 0 auto;
          height: 91px;
          padding: 16px 72px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }
        .desktop-nav {
          display: flex;
          flex: 1 0 0;
          justify-content: center;
          align-items: center;
          gap: 0;
        }
        .header-nav-link {
          min-height: 48px;
          padding: 12px 16px;
          display: inline-flex;
          align-items: center;
          font-size: 16px;
          line-height: 25px;
          font-weight: 400;
          color: #ffffff;
          white-space: nowrap;
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .header-nav-link:hover {
          opacity: 0.82;
          transform: translateY(-1px);
        }
        .header-nav-link.is-active {
          font-weight: 600;
        }
        .desktop-cta {
          flex: 1 0 0;
          display: flex;
          justify-content: flex-end;
          align-items: center;
        }
        .mobile-menu-btn {
          display: none;
          background: transparent;
          border: 1px solid rgba(255, 249, 236, 0.28);
          border-radius: 12px;
          width: 44px;
          height: 44px;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: var(--token-warm-cream);
        }
        .mobile-drawer {
          overflow: hidden;
          background: var(--token-royal-blue);
          border-bottom-left-radius: 16px;
          border-bottom-right-radius: 16px;
        }
        .mobile-drawer-inner {
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 8px 20px 24px;
        }
        .mobile-nav-link {
          height: 52px;
          padding: 8px 12px;
          display: flex;
          align-items: center;
          font-size: 16px;
          font-weight: 500;
          border-radius: 12px;
          color: var(--token-warm-cream);
        }
        .mobile-nav-link.is-active {
          color: var(--token-citron);
        }
        @media (max-width: 1199.98px) {
          .header-bar {
            padding: 16px 40px;
          }
        }
        @media (max-width: 809.98px) {
          .header-bar {
            height: 72px;
            padding: 12px 20px;
          }
          .header-logo-img {
            max-width: 155px !important;
            height: 24px !important;
          }
          .desktop-nav,
          .desktop-cta {
            display: none !important;
          }
          .mobile-menu-btn {
            display: inline-flex;
          }
        }
      `}</style>
    </header>
  );
};
