import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Save,
  RotateCcw,
  Download,
  Upload,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { AssetSlotCard, getDefaultAssetValue } from '../components/cms/AssetSlotCard';
import type { MenuCategoryId, MenuItem } from '../types/cms';

type CmsTab = 'brand' | 'photos' | 'menu' | 'stickers' | 'copy';

export const CmsPage: React.FC = () => {
  const { cms, saving, lastSavedAt, error, updateCms, saveCms, resetCms, importCmsJson } = useCms();
  const [activeTab, setActiveTab] = useState<CmsTab>('brand');
  const [toast, setToast] = useState<string>('');
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const handleSave = async () => {
    const ok = await saveCms();
    if (ok) notify('Đã lưu toàn bộ hình ảnh, icon & nội dung xuống project!');
  };

  const handleResetAll = async () => {
    const ok = await resetCms();
    if (ok) notify('Đã khôi phục toàn bộ về mặc định Sunday Brew!');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sunday-brew-cms-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddMenuItem = () => {
    const nextItem: MenuItem = {
      id: `m-${Date.now()}`,
      name: 'Món Đặc Biệt Mới',
      price: '55.000đ',
      category: 'espresso',
      description: 'Thức uống cà phê đặc sản pha mới mỗi ngày.',
      image: '/assets/cafe/item-02-flatwhite.png',
      bestSeller: false,
    };
    updateCms((prev) => ({ ...prev, menuItems: [nextItem, ...prev.menuItems] }));
    notify('Đã thêm món mới — hãy tải ảnh tách cà phê và nhấn Lưu thay đổi.');
  };

  return (
    <div
      className="surface-cream"
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--token-warm-cream)',
        paddingTop: '112px',
        paddingBottom: '80px',
        paddingInline: 'clamp(16px, 4vw, 48px)',
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Sticky CMS Header Bar */}
        <div
          style={{
            backgroundColor: '#fff',
            border: '1px solid rgba(9, 68, 186, 0.2)',
            borderRadius: '16px',
            padding: '20px 24px',
            marginBottom: '24px',
            boxShadow: '0 8px 30px rgba(9, 68, 186, 0.08)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <h1 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '4px' }}>
              Sunday Brew — CMS Studio
            </h1>
            <p className="text-small" style={{ margin: 0, color: 'rgba(16, 42, 86, 0.78)' }}>
              Thay thế mọi hình ảnh, tách cà phê PNG, SVG icon, sticker, nền texture và nội dung toàn web.
              {lastSavedAt ? ` (Lưu gần nhất: ${lastSavedAt})` : ''}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(9, 68, 186, 0.28)',
                color: 'var(--token-royal-blue)',
                fontWeight: 600,
                fontSize: '14px',
              }}
            >
              <ExternalLink size={15} />
              Xem Web
            </Link>

            <button
              type="button"
              onClick={handleExport}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(9, 68, 186, 0.25)',
                background: '#fff',
                color: 'var(--token-deep-navy)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              <Download size={15} />
              Export JSON
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              className="visually-hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                const ok = await importCmsJson(text);
                if (ok) notify('Đã import cấu hình CMS thành công!');
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(9, 68, 186, 0.25)',
                background: '#fff',
                color: 'var(--token-deep-navy)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              <Upload size={15} />
              Nhập JSON
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(218, 68, 13, 0.35)',
                background: '#fff5f0',
                color: 'var(--token-burnt-orange)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={15} />
              Khôi phục mặc định
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: 'var(--token-royal-blue)',
                color: 'var(--token-warm-cream)',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(9, 68, 186, 0.25)',
              }}
            >
              <Save size={16} />
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>

        {/* Status / Toast Banner */}
        {(toast || error) && (
          <div
            role="status"
            aria-live="polite"
            style={{
              marginBottom: '20px',
              padding: '12px 18px',
              borderRadius: '12px',
              backgroundColor: error ? '#fff1eb' : '#edf8e6',
              border: error ? '1px solid var(--token-burnt-orange)' : '1px solid #3c8d2f',
              color: error ? 'var(--token-burnt-orange)' : '#1d5e14',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={18} />
            <span>{error || toast}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="CMS sections"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '28px' }}
        >
          {[
            { id: 'brand' as const, label: '1. Thương hiệu, Nền & UI Icon' },
            { id: 'photos' as const, label: '2. Ảnh Hero & Ảnh Không gian' },
            { id: 'menu' as const, label: `3. Món Thực Đơn (${cms.menuItems.length})` },
            { id: 'stickers' as const, label: '4. Icon Danh mục & Sticker' },
            { id: 'copy' as const, label: '5. Tiêu đề Trang & Hỏi đáp' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 18px',
                  borderRadius: '12px',
                  border: active ? '2px solid var(--token-royal-blue)' : '1px solid rgba(9, 68, 186, 0.2)',
                  backgroundColor: active ? 'var(--token-citron)' : '#fff',
                  color: 'var(--token-royal-blue)',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: BRAND, TEXTURES & UI ICONS */}
        {activeTab === 'brand' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Logo, Textured Backdrops &amp; UI Icons
              </h2>
              <div className="cms-grid">
                <AssetSlotCard
                  slotId="brand-logo"
                  title="Header Brand Logo"
                  hint="Recommended SVG or transparent PNG (574×89)"
                  darkPreview
                  value={cms.assets.brandLogo}
                  defaultValue={getDefaultAssetValue('assets.brandLogo')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, brandLogo: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="hero-texture"
                  title="Hero Royal Blue Texture"
                  hint="Background overlay texture across all heroes"
                  darkPreview
                  value={cms.assets.heroTexture}
                  defaultValue={getDefaultAssetValue('assets.heroTexture')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, heroTexture: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="card-texture"
                  title="Menu Card Blue Texture"
                  hint="Background behind all 18 coffee cups"
                  darkPreview
                  value={cms.assets.cardTexture}
                  defaultValue={getDefaultAssetValue('assets.cardTexture')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, cardTexture: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="not-found-art"
                  title="404 Page Center Illustration"
                  hint="Shown between the two large 4s on 404"
                  value={cms.assets.notFoundIllustration}
                  defaultValue={getDefaultAssetValue('assets.notFoundIllustration')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, notFoundIllustration: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="ui-faq-plus"
                  title="UI Icon: FAQ Plus (+)"
                  hint="Icon shown on closed FAQ rows"
                  value={cms.uiIcons.faqPlusIcon}
                  defaultValue={getDefaultAssetValue('uiIcons.faqPlusIcon')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, uiIcons: { ...p.uiIcons, faqPlusIcon: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="ui-faq-close"
                  title="UI Icon: FAQ Close"
                  hint="Optional alternate FAQ icon"
                  value={cms.uiIcons.faqCloseIcon}
                  defaultValue={getDefaultAssetValue('uiIcons.faqCloseIcon')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, uiIcons: { ...p.uiIcons, faqCloseIcon: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="ui-mobile-menu"
                  title="UI Icon: Mobile Hamburger"
                  hint="Header drawer trigger icon on mobile"
                  darkPreview
                  value={cms.uiIcons.mobileMenuIcon}
                  defaultValue={getDefaultAssetValue('uiIcons.mobileMenuIcon')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, uiIcons: { ...p.uiIcons, mobileMenuIcon: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="ui-mobile-close"
                  title="UI Icon: Mobile Drawer Close"
                  hint="Close icon when mobile drawer opens"
                  darkPreview
                  value={cms.uiIcons.mobileCloseIcon}
                  defaultValue={getDefaultAssetValue('uiIcons.mobileCloseIcon')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, uiIcons: { ...p.uiIcons, mobileCloseIcon: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="ui-photo-watermark"
                  title="UI Icon: Photo Stack Watermark"
                  hint="Subtle line art behind 5-photo stack"
                  value={cms.uiIcons.photoWatermarkIcon}
                  defaultValue={getDefaultAssetValue('uiIcons.photoWatermarkIcon')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, uiIcons: { ...p.uiIcons, photoWatermarkIcon: url } }))
                  }
                />
              </div>
            </section>

            {/* Brand Info Editor */}
            <section
              style={{
                backgroundColor: '#fff',
                borderRadius: '16px',
                padding: '24px',
                border: '1px solid rgba(9, 68, 186, 0.16)',
              }}
            >
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Brand Details, Address &amp; Footer Wordmark
              </h2>
              <div className="cms-form-grid">
                {(
                  [
                    ['name', 'Café Name'],
                    ['footerWordmark', 'Giant Footer Wordmark (e.g. BREW)'],
                    ['address', 'Street Address'],
                    ['hoursWeekdays', 'Weekday Hours'],
                    ['hoursWeekend', 'Weekend Hours'],
                    ['hoursClosed', 'Closed Notice'],
                    ['email', 'Contact Email'],
                    ['phone', 'Phone'],
                    ['instagramUrl', 'Instagram URL'],
                    ['mapsUrl', 'Google Maps Directions URL'],
                    ['headerCtaLabel', 'Header CTA Button Label'],
                    ['headerCtaHref', 'Header CTA Link'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--token-royal-blue)' }}>
                      {label}
                    </label>
                    <input
                      type="text"
                      value={cms.brand[field]}
                      onChange={(e) =>
                        updateCms((p) => ({ ...p, brand: { ...p.brand, [field]: e.target.value } }))
                      }
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid rgba(9, 68, 186, 0.25)',
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: HERO & EDITORIAL PHOTOS */}
        {activeTab === 'photos' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Page Hero Cutouts (Transparent PNG / SVG) &amp; Section Photos
              </h2>
              <div className="cms-grid">
                <AssetSlotCard
                  slotId="hero-home-cutout"
                  title="Home Hero Coffee Cup (/)"
                  hint="Transparent PNG/SVG over ribbon"
                  darkPreview
                  value={cms.assets.heroHomeCutout}
                  defaultValue={getDefaultAssetValue('assets.heroHomeCutout')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, heroHomeCutout: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="hero-menu-cutout"
                  title="Menu Hero Drink (/menu)"
                  hint="Transparent PNG/SVG over dual ribbon"
                  darkPreview
                  value={cms.assets.heroMenuCutout}
                  defaultValue={getDefaultAssetValue('assets.heroMenuCutout')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, heroMenuCutout: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="hero-cafe-cutout"
                  title="Our Café Hero (/our-cafe)"
                  hint="Pour-over / coffee bean bag cutout"
                  darkPreview
                  value={cms.assets.heroCafeCutout}
                  defaultValue={getDefaultAssetValue('assets.heroCafeCutout')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, heroCafeCutout: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="hero-catering-cutout"
                  title="Catering Hero Box (/catering)"
                  hint="Coffee carrier tasting box cutout"
                  darkPreview
                  value={cms.assets.heroCateringCutout}
                  defaultValue={getDefaultAssetValue('assets.heroCateringCutout')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, heroCateringCutout: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="about-home-photo"
                  title="Home About Section Photo"
                  value={cms.assets.aboutHomePhoto}
                  defaultValue={getDefaultAssetValue('assets.aboutHomePhoto')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, aboutHomePhoto: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="storefront-photo"
                  title="Visit Us Storefront Photo"
                  value={cms.assets.storefrontPhoto}
                  defaultValue={getDefaultAssetValue('assets.storefrontPhoto')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, storefrontPhoto: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="our-cafe-team-photo"
                  title="Our Café Baristas Photo"
                  value={cms.assets.ourCafeTeamPhoto}
                  defaultValue={getDefaultAssetValue('assets.ourCafeTeamPhoto')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, ourCafeTeamPhoto: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="catering-box6"
                  title="Catering Box of 6 Photo"
                  value={cms.assets.cateringBox6Photo}
                  defaultValue={getDefaultAssetValue('assets.cateringBox6Photo')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, cateringBox6Photo: url } }))
                  }
                />
                <AssetSlotCard
                  slotId="catering-box12"
                  title="Catering Box of 12 Photo"
                  value={cms.assets.cateringBox12Photo}
                  defaultValue={getDefaultAssetValue('assets.cateringBox12Photo')}
                  onChange={(url) =>
                    updateCms((p) => ({ ...p, assets: { ...p.assets, cateringBox12Photo: url } }))
                  }
                />
              </div>
            </section>

            {/* 5-Photo Stack */}
            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                5-Photo Polaroid Stack (“Follow the crema.”)
              </h2>
              <div className="cms-grid">
                {cms.photoStack.map((photo, idx) => (
                  <div key={photo.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <AssetSlotCard
                      slotId={`photostack-${photo.id}`}
                      title={`Polaroid #${idx + 1}`}
                      value={photo.image}
                      onChange={(url) =>
                        updateCms((p) => ({
                          ...p,
                          photoStack: p.photoStack.map((it, i) =>
                            i === idx ? { ...it, image: url } : it,
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      aria-label={`Polaroid #${idx + 1} caption`}
                      value={photo.caption}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          photoStack: p.photoStack.map((it, i) =>
                            i === idx ? { ...it, caption: e.target.value } : it,
                          ),
                        }))
                      }
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(9, 68, 186, 0.22)',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Card Stack Photos */}
            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Card Stack Photos (How to order / Our Process / Catering Process)
              </h2>
              {(['howToOrder', 'ourProcess', 'cateringProcess'] as const).map((groupKey) => (
                <div key={groupKey} style={{ marginBottom: '24px' }}>
                  <h3 style={{ color: 'var(--token-deep-navy)', marginBottom: '12px', textTransform: 'capitalize' }}>
                    {groupKey}
                  </h3>
                  <div className="cms-grid">
                    {cms.cardStacks[groupKey].map((card, idx) => (
                      <AssetSlotCard
                        key={card.id}
                        slotId={`cardstack-${groupKey}-${card.id}`}
                        title={card.title}
                        value={card.image}
                        onChange={(url) =>
                          updateCms((p) => ({
                            ...p,
                            cardStacks: {
                              ...p.cardStacks,
                              [groupKey]: p.cardStacks[groupKey].map((c, i) =>
                                i === idx ? { ...c, image: url } : c,
                              ),
                            },
                          }))
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* TAB 3: MENU ITEMS */}
        {activeTab === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)' }}>
                Menu Drinks &amp; Café Bites ({cms.menuItems.length} items)
              </h2>
              <button
                type="button"
                onClick={handleAddMenuItem}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'var(--token-citron)',
                  color: 'var(--token-deep-navy)',
                  border: '2px solid var(--token-royal-blue)',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Plus size={16} />
                Add Menu Item
              </button>
            </div>

            <div className="cms-menu-grid">
              {cms.menuItems.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: '14px',
                    padding: '16px',
                    border: '1px solid rgba(9, 68, 186, 0.18)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <AssetSlotCard
                    slotId={`menu-${item.id}`}
                    title={`#${idx + 1} · ${item.name}`}
                    hint="Transparent PNG/SVG cup"
                    darkPreview
                    value={item.image}
                    onChange={(url) =>
                      updateCms((p) => ({
                        ...p,
                        menuItems: p.menuItems.map((m) =>
                          m.id === item.id ? { ...m, image: url } : m,
                        ),
                      }))
                    }
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: '8px' }}>
                    <input
                      type="text"
                      aria-label="Drink name"
                      value={item.name}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          menuItems: p.menuItems.map((m) =>
                            m.id === item.id ? { ...m, name: e.target.value } : m,
                          ),
                        }))
                      }
                      style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(9,68,186,0.22)' }}
                    />
                    <input
                      type="text"
                      aria-label="Price"
                      value={item.price}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          menuItems: p.menuItems.map((m) =>
                            m.id === item.id ? { ...m, price: e.target.value } : m,
                          ),
                        }))
                      }
                      style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(9,68,186,0.22)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <select
                      aria-label="Danh mục"
                      value={item.category}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          menuItems: p.menuItems.map((m) =>
                            m.id === item.id ? { ...m, category: e.target.value as MenuCategoryId } : m,
                          ),
                        }))
                      }
                      style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(9,68,186,0.22)' }}
                    >
                      <option value="espresso">Espresso</option>
                      <option value="cold-iced">Cà phê lạnh</option>
                      <option value="pour-over-tea">Pour Over &amp; Trà</option>
                      <option value="cafe-bites">Bánh ăn kèm</option>
                    </select>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                      <input
                        type="checkbox"
                        checked={item.bestSeller}
                        onChange={(e) =>
                          updateCms((p) => ({
                            ...p,
                            menuItems: p.menuItems.map((m) =>
                              m.id === item.id ? { ...m, bestSeller: e.target.checked } : m,
                            ),
                          }))
                        }
                      />
                      Món bán chạy
                    </label>

                    <button
                      type="button"
                      title="Delete item"
                      onClick={() =>
                        updateCms((p) => ({
                          ...p,
                          menuItems: p.menuItems.filter((m) => m.id !== item.id),
                        }))
                      }
                      style={{
                        background: '#fff5f0',
                        color: 'var(--token-burnt-orange)',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '7px',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <textarea
                    rows={2}
                    aria-label="Description"
                    value={item.description}
                    onChange={(e) =>
                      updateCms((p) => ({
                        ...p,
                        menuItems: p.menuItems.map((m) =>
                          m.id === item.id ? { ...m, description: e.target.value } : m,
                        ),
                      }))
                    }
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid rgba(9,68,186,0.22)',
                      fontSize: '13px',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CATEGORY ICONS & STICKERS */}
        {activeTab === 'stickers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Menu Category Filter Icons (5 Square Tiles)
              </h2>
              <div className="cms-grid">
                {cms.categories.map((cat, idx) => (
                  <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <AssetSlotCard
                      slotId={`cat-icon-${cat.id}`}
                      title={`Category: ${cat.label}`}
                      value={cat.icon}
                      onChange={(url) =>
                        updateCms((p) => ({
                          ...p,
                          categories: p.categories.map((c, i) => (i === idx ? { ...c, icon: url } : c)),
                        }))
                      }
                    />
                    <input
                      type="text"
                      aria-label={`${cat.label} category label`}
                      value={cat.label}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          categories: p.categories.map((c, i) =>
                            i === idx ? { ...c, label: e.target.value } : c,
                          ),
                        }))
                      }
                      style={{
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(9, 68, 186, 0.22)',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Sticker Nổi Ở Các Trang Hero &amp; Giới Thiệu (9 Slots)
              </h2>
              <div className="cms-grid">
                {(
                  [
                    ['heroHomeBadge', 'Huy hiệu Hero Trang Chủ (Phải)'],
                    ['heroHomeFloat', 'Sticker Hero Trang Chủ (Trái)'],
                    ['aboutSticker', 'Sticker Phần Giới Thiệu Trang Chủ'],
                    ['heroMenuLeft', 'Sticker Trái Hero Thực Đơn'],
                    ['heroMenuRight', 'Sticker Phải Hero Thực Đơn'],
                    ['heroCafeLeft', 'Sticker Trái Hero Về Quán'],
                    ['heroCafeRight', 'Sticker Phải Hero Về Quán'],
                    ['heroCateringLeft', 'Sticker Trái Hero Đặt Tiệc'],
                    ['heroCateringRight', 'Sticker Phải Hero Đặt Tiệc'],
                  ] as const
                ).map(([key, title]) => {
                  const slot = cms.stickers[key];
                  if (!slot) return null;
                  return (
                    <AssetSlotCard
                      key={key}
                      slotId={`sticker-${key}`}
                      title={title}
                      darkPreview
                      value={slot.image}
                      onChange={(url) =>
                        updateCms((p) => ({
                          ...p,
                          stickers: {
                            ...p.stickers,
                            [key]: { ...(p.stickers[key] ?? { id: key, label: title, image: url }), image: url },
                          },
                        }))
                      }
                    />
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Sticker Marquee Ticker (9 Illustrations)
              </h2>
              <div className="cms-grid">
                {cms.stickers.marquee.map((sticker, idx) => (
                  <AssetSlotCard
                    key={sticker.id}
                    slotId={`marquee-${sticker.id}`}
                    title={`Ticker #${idx + 1} · ${sticker.label}`}
                    value={sticker.image}
                    onChange={(url) =>
                      updateCms((p) => ({
                        ...p,
                        stickers: {
                          ...p.stickers,
                          marquee: p.stickers.marquee.map((s, i) =>
                            i === idx ? { ...s, image: url } : s,
                          ),
                        },
                      }))
                    }
                  />
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Footer Giant Wordmark Nudge Stickers (5 Interactive Stickers)
              </h2>
              <div className="cms-grid">
                {cms.stickers.footerNudge.map((sticker, idx) => (
                  <AssetSlotCard
                    key={sticker.id}
                    slotId={`footer-nudge-${sticker.id}`}
                    title={`Footer Sticker #${idx + 1} · ${sticker.label}`}
                    darkPreview
                    value={sticker.image}
                    onChange={(url) =>
                      updateCms((p) => ({
                        ...p,
                        stickers: {
                          ...p.stickers,
                          footerNudge: p.stickers.footerNudge.map((s, i) =>
                            i === idx ? { ...s, image: url } : s,
                          ),
                        },
                      }))
                    }
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 5: PAGE HEADLINES & FAQS */}
        {activeTab === 'copy' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <section
              style={{
                backgroundColor: '#fff',
                borderRadius: '16px',
                padding: '24px',
                border: '1px solid rgba(9, 68, 186, 0.16)',
              }}
            >
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Page Headlines &amp; Intro Copy
              </h2>
              <div className="cms-form-grid">
                {(Object.keys(cms.copy) as Array<keyof typeof cms.copy>).map((key) => (
                  <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--token-royal-blue)' }}>
                      {key}
                    </label>
                    <textarea
                      rows={2}
                      value={cms.copy[key]}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          copy: { ...p.copy, [key]: e.target.value },
                        }))
                      }
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid rgba(9, 68, 186, 0.25)',
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>

            <section
              style={{
                backgroundColor: '#fff',
                borderRadius: '16px',
                padding: '24px',
                border: '1px solid rgba(9, 68, 186, 0.16)',
              }}
            >
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '16px' }}>
                Frequently Asked Questions
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {cms.faqs.map((faq, idx) => (
                  <div
                    key={faq.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1.5fr',
                      gap: '12px',
                      paddingBottom: '12px',
                      borderBottom: '1px solid rgba(9, 68, 186, 0.1)',
                    }}
                  >
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          faqs: p.faqs.map((f, i) =>
                            i === idx ? { ...f, question: e.target.value } : f,
                          ),
                        }))
                      }
                      style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(9,68,186,0.22)' }}
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) =>
                        updateCms((p) => ({
                          ...p,
                          faqs: p.faqs.map((f, i) =>
                            i === idx ? { ...f, answer: e.target.value } : f,
                          ),
                        }))
                      }
                      style={{ padding: '10px', borderRadius: '8px', border: '1px solid rgba(9,68,186,0.22)' }}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      <style>{`
        .cms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 18px;
        }
        .cms-menu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
          gap: 20px;
        }
        .cms-form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }
      `}</style>
    </div>
  );
};
