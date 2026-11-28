import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';

interface LayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, hideFooter = false }) => {
  const location = useLocation();
  const isCmsPage = location.pathname === '/cms';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <main style={{ flex: 1 }}>{children}</main>
      {!hideFooter && <Footer />}

      {!isCmsPage && (
        <Link
          to="/cms"
          aria-label="Chỉnh sửa hình ảnh và nội dung trong CMS"
          style={{
            position: 'fixed',
            right: '20px',
            bottom: '20px',
            zIndex: 60,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#ffffff',
            color: 'var(--token-deep-navy)',
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            boxShadow:
              '0px 0.6px 1.6px -1.5px rgba(0,0,0,0.17), 0px 2.3px 6px -3px rgba(0,0,0,0.14), 0px 10px 26px -4.5px rgba(0,0,0,0.12)',
            border: '1px solid rgba(16, 42, 86, 0.08)',
          }}
        >
          <SlidersHorizontal size={14} color="#0944ba" />
          <span>Sửa ảnh (CMS)</span>
        </Link>
      )}
    </div>
  );
};
