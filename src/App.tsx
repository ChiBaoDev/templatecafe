import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';
import { CmsProvider } from './context/CmsContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { OurCafePage } from './pages/OurCafePage';
import { CateringPage } from './pages/CateringPage';
import { LegalPage } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { CmsPage } from './pages/CmsPage';

const LenisSmoothScrollController: React.FC = () => {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const isTestEnv = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
    if (typeof window === 'undefined' || isTestEnv) return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        if (lenis) {
          lenis.scrollTo(target, { offset: -40 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
    }
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
};

export const AppRoutes: React.FC = () => (
  <>
    <LenisSmoothScrollController />
    <Routes>
      <Route
        path="/"
        element={
          <Layout>
            <HomePage />
          </Layout>
        }
      />
      <Route
        path="/menu"
        element={
          <Layout>
            <MenuPage />
          </Layout>
        }
      />
      <Route
        path="/our-cafe"
        element={
          <Layout>
            <OurCafePage />
          </Layout>
        }
      />
      <Route path="/our-bakery" element={<Navigate to="/our-cafe" replace />} />
      <Route
        path="/catering"
        element={
          <Layout>
            <CateringPage />
          </Layout>
        }
      />
      <Route
        path="/privacy-policy"
        element={
          <Layout>
            <LegalPage mode="privacy" />
          </Layout>
        }
      />
      <Route
        path="/terms-and-conditions"
        element={
          <Layout>
            <LegalPage mode="terms" />
          </Layout>
        }
      />
      <Route
        path="/cms"
        element={
          <Layout hideFooter>
            <CmsPage />
          </Layout>
        }
      />
      <Route
        path="*"
        element={
          <Layout>
            <NotFoundPage />
          </Layout>
        }
      />
    </Routes>
  </>
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CmsProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </CmsProvider>
    </MotionConfig>
  );
}

export default App;
