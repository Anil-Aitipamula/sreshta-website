export type HomepageCategoryTab = {
  id: string;
  label: string;
  value: string;
};

export type HomepageCategoryItem = {
  id: string;
  name: string;
  slug: string;
  img: string;
  countLabel: string;
  link: string;
  linkedTags?: string[];
};

export type HomepageCategoriesConfig = {
  eyebrow: string;
  title: string;
  subtitle: string;
  filterTabs: HomepageCategoryTab[];
  items: HomepageCategoryItem[];
  customized?: boolean;
};

export type BestsellerItem = {
  id: string;
  name: string;
  category: string;
  slug: string;
  price: string;
  purity: string;
  weight: string;
  image: string;
  badge: string;
  link: string;
  tagNumber?: string;
  ctaText?: string;
};

export type BestsellersConfig = {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  items: BestsellerItem[];
  customized?: boolean;
};

export type CollectionCardItem = {
  id: string;
  title: string;
  tag: string;
  desc: string;
  image: string;
  link: string;
  linkedTags?: string[];
  ctaText?: string;
  enquireText?: string;
};

export type CollectionsSectionConfig = {
  eyebrow: string;
  title: string;
  subtitle: string;
  btnText: string;
  btnLink: string;
  items: CollectionCardItem[];
  customized?: boolean;
};

export type CuratedStyleCard = {
  id: string;
  title: string;
  desc: string;
  images: string[];
  link: string;
  linkedTags?: string[];
};

export type GiftBudgetBox = {
  id: string;
  image: string;
  link: string;
  alt: string;
  linkedTags?: string[];
};

export type CuratedStylesConfig = {
  cards: CuratedStyleCard[];
  giftBanner: {
    bgImage: string;
    boxes: GiftBudgetBox[];
  };
  customized?: boolean;
};

export type VideoLoungeConfig = {
  badge: string;
  titleMain: string;
  titleHighlight: string;
  desc: string;
  features: string[];
  primaryBtnText: string;
  primaryBtnLink: string;
  secondaryBtnText: string;
  secondaryBtnLink: string;
  image: string;
  liveBadge: string;
  whatsappBadge: string;
  cardTitle: string;
  cardHours: string;
  cardDesc: string;
};

export type TestimonialsHeaderConfig = {
  ratingBadge: string;
  title: string;
  subtitle: string;
  verifiedLabel: string;
};

export type PromisePillarItem = {
  label: string;
  desc: string;
};

export type PromiseSectionConfig = {
  eyebrow: string;
  titleLine1: string;
  titleHighlight: string;
  desc: string;
  items: PromisePillarItem[];
};

export type FooterConfig = {
  col1Title: string;
  contactLabel: string;
  col2Title: string;
  privacyLabel: string;
  termsLabel: string;
  col3Title: string;
  aboutLabel: string;
  col4Title: string;
  testimonialsLabel: string;
  followLabel: string;
  copyrightText: string;
};

export const DEFAULT_HOMEPAGE_CATEGORIES: HomepageCategoriesConfig = {
  eyebrow: '✦ PURE CRAFTSMANSHIP ✦',
  title: 'Shop By Category',
  subtitle: 'Explore unique handcrafted designs across BIS 916 Hallmarked Gold & 925 Sterling Silver.',
  filterTabs: [
    { id: 'tab-all', label: 'All Jewellery', value: 'ALL' },
    { id: 'tab-rings', label: 'Rings', value: 'rings' },
    { id: 'tab-earrings', label: 'Earrings', value: 'earrings' },
    { id: 'tab-pendants', label: 'Pendants', value: 'pendants' },
    { id: 'tab-haram', label: 'Haram & Necklaces', value: 'haram' },
    { id: 'tab-bangles', label: 'Bangles', value: 'bangles' },
    { id: 'tab-vaddanam', label: 'Vaddanam', value: 'vaddanam' },
    { id: 'tab-solitaires', label: 'Solitaires', value: 'solitaires' },
    { id: 'tab-mangalsutra', label: 'Mangalsutra', value: 'nallapusalu' },
  ],
  items: [
    { id: 'cat-rings', name: 'Rings', slug: 'rings', img: '/images/category/gold_rings.png', countLabel: '48+ designs', link: '/jewellery/rings' },
    { id: 'cat-earrings', name: 'Earrings', slug: 'earrings', img: '/images/category/gold_earrings.png', countLabel: '62+ designs', link: '/jewellery/earrings' },
    { id: 'cat-pendants', name: 'Pendants', slug: 'pendants', img: '/images/category/gold_pendant.png', countLabel: '35+ designs', link: '/jewellery/pendants' },
    { id: 'cat-haram', name: 'Haram & Necklaces', slug: 'haram', img: '/images/category/gold_neckalce.png', countLabel: '54+ designs', link: '/jewellery/haram' },
    { id: 'cat-bangles', name: 'Bangles & Kadas', slug: 'bangles', img: '/images/category/gold_bangles.png', countLabel: '41+ designs', link: '/jewellery/bangles' },
    { id: 'cat-vaddanam', name: 'Vaddanam', slug: 'vaddanam', img: '/images/header/silver-vaddanam.png', countLabel: '18+ designs', link: '/jewellery/vaddanam' },
    { id: 'cat-solitaires', name: 'Solitaires', slug: 'solitaires', img: '/images/category/solitaire_gold.png', countLabel: '26+ designs', link: '/jewellery/solitaires' },
    { id: 'cat-mangalsutra', name: 'Mangalsutra', slug: 'nallapusalu', img: '/images/category/mangalsutra_gold.png', countLabel: '22+ designs', link: '/jewellery/nallapusalu' },
    { id: 'cat-chains', name: 'Gold Chains', slug: 'chains', img: '/images/category/gold_chain.png', countLabel: '39+ designs', link: '/jewellery/chains' },
    { id: 'cat-bracelet', name: 'Bracelets', slug: 'bracelet', img: '/images/category/gold_bracelet.png', countLabel: '28+ designs', link: '/jewellery/bracelet' },
    { id: 'cat-anklets', name: 'Anklets', slug: 'anklets', img: '/images/category/silver_anklet.png', countLabel: '19+ designs', link: '/jewellery/anklets' },
    { id: 'cat-choker', name: 'Bridal Sets', slug: 'choker', img: '/images/category/guttapusala_haram1.png', countLabel: '15+ designs', link: '/jewellery/choker' },
  ],
};

export const DEFAULT_BESTSELLERS: BestsellersConfig = {
  eyebrow: 'SIGNATURE MASTERPIECES',
  title: 'Most Coveted Bestsellers',
  subtitle: 'Our most cherished handcrafted creations, verified with 100% BIS hallmark certifications.',
  ctaText: 'View Complete Catalogue',
  ctaLink: '/jewellery',
  items: [
    {
      id: 'sreshta-01',
      name: 'Royal Sapphire Diamond Teardrop Pendant',
      category: 'Pendants',
      slug: 'pendants',
      price: '₹48,500',
      purity: '22KT • BIS 916 Gold',
      weight: '8.4 grams',
      image: '/images/hero_arch_necklace.webp',
      badge: 'Signature Design',
      link: '/jewellery/pendants',
      ctaText: 'Buy on WhatsApp',
    },
    {
      id: 'sreshta-02',
      name: 'Heritage Guttapusala Temple Haram',
      category: 'Haram & Necklaces',
      slug: 'haram',
      price: '₹1,45,000',
      purity: '22KT • BIS 916 Gold',
      weight: '34.2 grams',
      image: '/images/category/guttapusala_haram1.png',
      badge: 'Bridal Bestseller',
      link: '/jewellery/haram',
      ctaText: 'Buy on WhatsApp',
    },
    {
      id: 'sreshta-03',
      name: 'Artisanal Diamond Floral Jhumkis',
      category: 'Earrings',
      slug: 'earrings',
      price: '₹62,000',
      purity: '18KT • Certified Diamonds',
      weight: '11.8 grams',
      image: '/images/category/gold_earrings.png',
      badge: 'Most Loved',
      link: '/jewellery/earrings',
      ctaText: 'Buy on WhatsApp',
    },
    {
      id: 'sreshta-04',
      name: 'Princess Cut Solitaire Engagement Ring',
      category: 'Rings',
      slug: 'rings',
      price: '₹38,900',
      purity: '18KT Gold • VVS/EF',
      weight: '4.6 grams',
      image: '/images/category/gold_rings.png',
      badge: 'Trending',
      link: '/jewellery/rings',
      ctaText: 'Buy on WhatsApp',
    },
    {
      id: 'sreshta-05',
      name: 'Royal Heritage Kasulaperu Coin Necklace',
      category: 'Haram & Necklaces',
      slug: 'haram',
      price: '₹1,85,000',
      purity: '22KT • BIS 916 Gold',
      weight: '42.5 grams',
      image: '/images/category/kasulaperu_1.webp',
      badge: 'Royal Heritage',
      link: '/jewellery/haram',
      ctaText: 'Buy on WhatsApp',
    },
    {
      id: 'sreshta-06',
      name: 'Handcrafted Nakshi Kada Bangles (Pair)',
      category: 'Bangles',
      slug: 'bangles',
      price: '₹95,000',
      purity: '22KT • BIS 916 Gold',
      weight: '26.8 grams',
      image: '/images/category/gold_bangles.png',
      badge: 'Craftsman Exclusive',
      link: '/jewellery/bangles',
      ctaText: 'Buy on WhatsApp',
    },
  ],
};

export const DEFAULT_COLLECTIONS_CONFIG: CollectionsSectionConfig = {
  eyebrow: '✦ Signature Edits ✦',
  title: 'Curated Jewellery Collections',
  subtitle: 'Impeccable artistry meets royal heritage. Explore our bespoke seasonal themes.',
  btnText: 'Browse All Collections',
  btnLink: '/jewellery',
  items: [
    {
      id: 'col-1',
      title: 'Bridal Heritage & Haram',
      tag: 'Royal Wedding Collection',
      desc: 'Timeless temple craftsmanship and grand bridal necklaces',
      image: '/images/collections/resized_image.png',
      link: '/jewellery/haram',
      ctaText: 'View Collection',
      enquireText: 'Enquire',
    },
    {
      id: 'col-2',
      title: 'Solitaires & Fine Diamonds',
      tag: 'Signature Allure',
      desc: 'Brilliant cut solitaires and sparkling certified stones',
      image: '/images/collections/resized_image_2.png',
      link: '/jewellery/solitaires',
      ctaText: 'View Collection',
      enquireText: 'Enquire',
    },
    {
      id: 'col-3',
      title: 'Everyday Luxury & Silver',
      tag: 'Modern Everyday',
      desc: 'Lightweight elegance sculpted for daily celebrations',
      image: '/images/collections/resized_image_3.png',
      link: '/jewellery/necklace',
      ctaText: 'View Collection',
      enquireText: 'Enquire',
    },
  ],
};

export const DEFAULT_CURATED_STYLES: CuratedStylesConfig = {
  cards: [
    {
      id: 'curated-1',
      title: 'Layered Necklaces',
      desc: 'Elevate your style with chic layered necklaces for a trendy look.',
      images: [
        '/images/curated/layered_necklace_1.png',
        '/images/curated/layered_necklace_2.png',
        '/images/curated/layered_necklace_3.png',
        '/images/curated/layered_necklace.png',
      ],
      link: '/jewellery/necklace',
    },
    {
      id: 'curated-2',
      title: 'Coveted Styles',
      desc: "A curated selection of Sreshta's most coveted jewels.",
      images: [
        '/images/curated/bracelet_2.png',
        '/images/curated/chain_3.png',
        '/images/curated/ear_rings_4.png',
        '/images/curated/pendant_1.png',
      ],
      link: '/jewellery/bracelet',
    },
    {
      id: 'curated-3',
      title: 'Sreshta Man',
      desc: "Shop the perfect pieces to enhance your man's unique style.",
      images: [
        '/images/curated/men_jewellery_1.png',
        '/images/curated/men_jewellery_2.png',
        '/images/curated/men_jewellery_3.png',
        '/images/curated/men_jewellery_4.png',
      ],
      link: '/jewellery?type=MEN',
    },
  ],
  giftBanner: {
    bgImage: '/images/gifts/giftcard-bg.webp',
    boxes: [
      { id: 'gift-10k', image: '/images/gifts/giftcard-under10k.webp', link: '/jewellery?price_max=10000', alt: 'Gifts Under 10k' },
      { id: 'gift-30k', image: '/images/gifts/giftcard-under30k.webp', link: '/jewellery?price_max=30000', alt: 'Gifts Under 30k' },
      { id: 'gift-50k', image: '/images/gifts/giftcard-under50k.webp', link: '/jewellery?price_max=50000', alt: 'Gifts Under 50k' },
    ],
  },
};

export const DEFAULT_VIDEO_LOUNGE: VideoLoungeConfig = {
  badge: 'Live Video Shopping Lounge',
  titleMain: 'Experience Royal Jewellery',
  titleHighlight: 'Live From Home',
  desc: "Can't visit our boutique in person? Connect directly with our master jewellery consultants over a private 1-on-1 WhatsApp video call. View actual pieces in crystal-clear HD, check hallmarking, and explore customized bridal designs before you buy.",
  features: [
    'Real-Time HD Close-Ups & Weight Check',
    'Live BIS Hallmark & Purity Verification',
    'Direct Karigar Consultation & Sizing',
    '100% Free & No Obligation to Purchase',
  ],
  primaryBtnText: 'Book Live Video Call',
  primaryBtnLink:
    'https://wa.me/919989608595?text=Hi%20Sreshta%20Jewellers%2C%20I%20would%20like%20to%20book%20a%201-on-1%20Live%20WhatsApp%20Video%20Shopping%20Consultation.',
  secondaryBtnText: 'Chat on WhatsApp: +91 99896 08595',
  secondaryBtnLink:
    'https://wa.me/919989608595?text=Hi%20Sreshta%20Jewellers%2C%20I%20would%20like%20to%20enquire%20about%20your%20jewellery%20collections.',
  image: '/images/hero_arch_necklace.webp',
  liveBadge: 'LIVE DEMO',
  whatsappBadge: 'WhatsApp HD',
  cardTitle: 'Master Karigar Assistance',
  cardHours: 'Available Mon - Sat',
  cardDesc: 'Instant scheduling • Over 800+ live video consultations completed across India & worldwide.',
};

export const DEFAULT_TESTIMONIALS_HEADER: TestimonialsHeaderConfig = {
  ratingBadge: '4.9 / 5 Rating',
  title: 'Voices of Royal Trust',
  subtitle: 'Real stories from over 1,200+ patrons and brides across India who celebrate their moments with Sreshta.',
  verifiedLabel: 'Verified Customer',
};

export const DEFAULT_PROMISE_CONFIG: PromiseSectionConfig = {
  eyebrow: '✦ Trust & Assurance ✦',
  titleLine1: 'The Sreshta',
  titleHighlight: 'Royal Promise',
  desc: 'For generations, Sreshta Jewellers has stood for uncompromising purity, heritage craftsmanship, and royal transparency. Every jewel is a promise kept.',
  items: [
    { label: '100% Certified Hallmark', desc: 'BIS 916 Gold & 925 Pure Silver' },
    { label: 'Complete Transparency', desc: 'Exact Net Weight & Stone Breakdown' },
    { label: 'Insured Express Shipping', desc: 'Tamper-Proof Pan-India Delivery' },
    { label: 'Ethical Master Karigars', desc: 'Generations of Handcrafted Excellence' },
    { label: 'Bespoke Customisation', desc: 'Your Dream Design Crafted to Life' },
    { label: 'Personalised Video Calls', desc: 'View Real Pieces Live on WhatsApp' },
  ],
};

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  col1Title: 'CUSTOMER DELIGHT',
  contactLabel: 'Contact Us',
  col2Title: 'POLICIES',
  privacyLabel: 'Privacy Policy',
  termsLabel: 'Terms & Conditions',
  col3Title: 'ABOUT US',
  aboutLabel: 'About Us',
  col4Title: 'SHOP WITH CONFIDENCE',
  testimonialsLabel: 'Testimonials',
  followLabel: 'Follow us on',
  copyrightText: '© 2026 Shivam Workshop. All Rights Reserved.',
};

/** Resolve destination href when linked catalog tags are attached to a card/tile. */
export function resolveLinkedHref(
  link?: string | null,
  linkedTags?: string[] | null,
  collectionTitle?: string | null,
  fallback = '/jewellery',
) {
  const tags = Array.isArray(linkedTags)
    ? linkedTags.map((t) => String(t || '').trim()).filter(Boolean)
    : [];
  if (tags.length > 0) {
    const qs = new URLSearchParams();
    qs.set('tags', tags.join(','));
    if (collectionTitle) qs.set('collection', collectionTitle);
    return `/jewellery?${qs.toString()}`;
  }
  const cleanLink = String(link || '').trim();
  return cleanLink || fallback;
}

export async function uploadLandingMedia(file: File, prefix = 'cms'): Promise<{ filename: string; url: string }> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('prefix', prefix);
  const res = await fetch('/api/upload/landing/media', {
    method: 'POST',
    body: fd,
    credentials: 'include',
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.url) {
    throw new Error(body?.error || 'Image upload failed');
  }
  return { filename: String(body.filename || body.url), url: String(body.url) };
}

export async function saveLandingSection<T>(key: string, data: T): Promise<T> {
  const res = await fetch(`/api/upload/landing/section/${encodeURIComponent(key)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error || `Failed to save ${key}`);
  }
  return data;
}

export async function resetLandingSection(key: string): Promise<void> {
  const res = await fetch(`/api/upload/landing/section/${encodeURIComponent(key)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error || `Failed to reset ${key}`);
  }
}
