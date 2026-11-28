export type MenuCategoryId = 'espresso' | 'cold-iced' | 'pour-over-tea' | 'cafe-bites';

export interface MenuItem {
  id: string;
  name: string;
  price: string;
  category: MenuCategoryId;
  description: string;
  image: string;
  bestSeller: boolean;
}

export interface MenuCategorySlot {
  id: 'all' | MenuCategoryId;
  label: string;
  icon: string;
}

export interface CardStackItem {
  id: string;
  title: string;
  body: string;
  image: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface StickerSlot {
  id: string;
  label: string;
  image: string;
  rotation?: number;
}

export interface CmsStore {
  brand: {
    name: string;
    tagline: string;
    footerWordmark: string;
    address: string;
    hoursWeekdays: string;
    hoursWeekend: string;
    hoursClosed: string;
    email: string;
    phone: string;
    instagramHandle: string;
    instagramUrl: string;
    mapsUrl: string;
    headerCtaLabel: string;
    headerCtaHref: string;
    copyrightText: string;
  };
  assets: {
    brandLogo: string;
    heroTexture: string;
    cardTexture: string;
    heroHomeCutout: string;
    heroMenuCutout: string;
    heroCafeCutout: string;
    heroCateringCutout: string;
    aboutHomePhoto: string;
    storefrontPhoto: string;
    ourCafeTeamPhoto: string;
    cateringBox6Photo: string;
    cateringBox12Photo: string;
    notFoundIllustration: string;
  };
  uiIcons: {
    faqPlusIcon: string;
    faqCloseIcon: string;
    mobileMenuIcon: string;
    mobileCloseIcon: string;
    photoWatermarkIcon: string;
  };
  stickers: {
    heroHomeBadge: StickerSlot;
    heroHomeFloat: StickerSlot;
    aboutSticker: StickerSlot;
    heroMenuLeft: StickerSlot;
    heroMenuRight: StickerSlot;
    heroCafeLeft: StickerSlot;
    heroCafeRight: StickerSlot;
    heroCateringLeft: StickerSlot;
    heroCateringRight?: StickerSlot;
    marquee: StickerSlot[];
    footerNudge: StickerSlot[];
  };
  photoStack: Array<{
    id: string;
    caption: string;
    image: string;
  }>;
  cardStacks: {
    howToOrder: CardStackItem[];
    ourProcess: CardStackItem[];
    cateringProcess: CardStackItem[];
  };
  categories: MenuCategorySlot[];
  menuItems: MenuItem[];
  faqs: FaqItem[];
  copy: {
    homeHeroTitle: string;
    homeHeroSubtitle: string;
    homeAboutTitle: string;
    homeAboutBody: string;
    homeBestSellerTitle: string;
    homeHowToOrderTitle: string;
    homeVisitTitle: string;
    homeFaqTitle: string;
    followStackTitle: string;
    menuHeroTitle: string;
    menuSectionTitle: string;
    cafeHeroTitle: string;
    cafeAboutTitle: string;
    cafeAboutBody: string;
    cafeProcessTitle: string;
    cafeVisitTitle: string;
    cateringHeroTitle: string;
    cateringBoxesTitle: string;
    cateringProcessTitle: string;
    cateringFormTitle: string;
    cateringFormSubtitle: string;
  };
}
