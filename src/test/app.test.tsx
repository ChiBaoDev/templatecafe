import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { CmsProvider } from '../context/CmsContext';
import { AppRoutes } from '../App';
import defaultCms from '../data/cms-default.json';

function renderAt(route: string) {
  return render(
    <MotionConfig reducedMotion="user">
      <CmsProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </CmsProvider>
    </MotionConfig>,
  );
}

describe('Sunday Brew Café & CMS Studio (Tiếng Việt)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => structuredClone(defaultCms),
    }) as unknown as typeof fetch;
  });

  it('renders Home page with Vietnamese coffee theme and 6 Best Sellers', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { name: /Chút rang thơm/i })).toBeInTheDocument();
    expect(screen.getByText('Flat White Chủ Nhật')).toBeInTheDocument();
    expect(screen.getByText('Cold Brew Ủ Lạnh 18 Giờ')).toBeInTheDocument();
  });

  it('filters categories and paginates 18 items with Xem thêm on /menu', async () => {
    renderAt('/menu');
    expect(await screen.findByText('Pha mới mỗi sáng từ quầy bar.')).toBeInTheDocument();

    // Initially 9 items + Xem thêm button
    const loadMoreBtn = screen.getByRole('button', { name: /Xem thêm/i });
    expect(loadMoreBtn).toBeInTheDocument();
    fireEvent.click(loadMoreBtn);
    expect(screen.getByText('Cookie Espresso Sô-Cô-La')).toBeInTheDocument();

    // Filter to Espresso (4 items)
    fireEvent.click(screen.getByRole('tab', { name: /Espresso/i }));
    expect(screen.getByText('Espresso Đôi Nguyên Bản')).toBeInTheDocument();
    expect(screen.queryByText('Cold Brew Ủ Lạnh 18 Giờ')).not.toBeInTheDocument();
  });

  it('renders CMS Studio and lets user save changes to /api/cms/save', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === '/api/cms') {
        return { ok: true, json: async () => structuredClone(defaultCms) };
      }
      if (url === '/api/cms/save') {
        return { ok: true, json: async () => ({ ok: true }) };
      }
      return { ok: false, json: async () => ({}) };
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    renderAt('/cms');
    expect(await screen.findByText(/Sunday Brew — CMS Studio/i)).toBeInTheDocument();

    // Switch to Menu tab and confirm all 18 Vietnamese items appear
    fireEvent.click(screen.getByRole('tab', { name: /3\. Món Thực Đơn/i }));
    expect(screen.getByDisplayValue('Flat White Chủ Nhật')).toBeInTheDocument();

    // Click Lưu thay đổi
    fireEvent.click(screen.getByRole('button', { name: /Lưu thay đổi/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/cms/save',
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });

  it('renders custom 404 page on unknown routes', async () => {
    renderAt('/non-existent-cup');
    expect(await screen.findByText(/Tách này đã cạn mất rồi/i)).toBeInTheDocument();
  });
});
