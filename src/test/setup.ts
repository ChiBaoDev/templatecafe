import '@testing-library/jest-dom/vitest';

// Mock IntersectionObserver for Motion's whileInView in jsdom
class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds = [];
  disconnect() {}
  observe() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  unobserve() {}
}

globalThis.IntersectionObserver = MockIntersectionObserver;

// Mock scrollTo for jsdom
window.scrollTo = () => {};
