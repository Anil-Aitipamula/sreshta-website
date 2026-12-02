'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  formatDisplayPrice,
  getPrimaryImage,
  itemHref,
  slugifyName,
  type CatalogItem,
} from '@/lib/erpCatalog';
import {
  DEFAULT_BESTSELLERS,
  DEFAULT_COLLECTIONS_CONFIG,
  DEFAULT_CURATED_STYLES,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_HOMEPAGE_CATEGORIES,
  DEFAULT_PROMISE_CONFIG,
  DEFAULT_TESTIMONIALS_HEADER,
  DEFAULT_VIDEO_LOUNGE,
  resetLandingSection,
  saveLandingSection,
  type BestsellerItem,
  type BestsellersConfig,
  type CollectionCardItem,
  type CollectionsSectionConfig,
  type CuratedStyleCard,
  type CuratedStylesConfig,
  type FooterConfig,
  type GiftBudgetBox,
  type HomepageCategoriesConfig,
  type HomepageCategoryItem,
  type PromiseSectionConfig,
  type TestimonialsHeaderConfig,
  type VideoLoungeConfig,
} from '@/lib/landingSections';
import {
  CmsImageField,
  LinkTargetControl,
  useAdminCatalogInventory,
} from './AdminLinkAndProductHelper';

function SectionHeaderBar({
  dotColor = 'from-navy to-amber-500',
  title,
  subtitle,
  saving,
  msg,
  onSave,
  onReset,
  extra,
}: {
  dotColor?: string;
  title: string;
  subtitle?: string;
  saving: boolean;
  msg: string;
  onSave: () => void;
  onReset: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
      <div>
        <div className="flex items-center gap-3">
          <span className={`w-3 h-3 rounded-full bg-gradient-to-r ${dotColor}`} />
          <h2 className="text-xl font-display font-bold text-navy uppercase tracking-widest">
            {title}
          </h2>
        </div>
        {subtitle ? <p className="text-xs text-gray-500 mt-1">{subtitle}</p> : null}
      </div>
      <div className="flex items-center gap-2.5 flex-wrap">
        {msg ? (
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {msg}
          </span>
        ) : null}
        {extra}
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-1.5 rounded-full border border-gray-200 text-[10px] font-black text-gray-400 uppercase tracking-wider hover:bg-gray-50 transition-all"
        >
          Reset Default
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="px-6 py-2 rounded-full bg-navy text-white text-[11px] font-black uppercase tracking-wider shadow-sm hover:bg-navy/90 disabled:opacity-50 transition-all"
        >
          {saving ? 'Saving…' : 'Save Section'}
        </button>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider">
        {label}
      </label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={2}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-navy outline-none focus:border-navy bg-white resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-navy outline-none focus:border-navy bg-white"
        />
      )}
    </div>
  );
}

function moveItem<T>(arr: T[], idx: number, dir: -1 | 1): T[] {
  const target = idx + dir;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [picked] = copy.splice(idx, 1);
  copy.splice(target, 0, picked);
  return copy;
}

/* ─── 1. SHOP BY CATEGORY EDITOR ─────────────────────────────── */
export function HomepageCategoriesEditor({
  initial,
}: {
  initial?: Partial<HomepageCategoriesConfig> | null;
}) {
  const { groups } = useAdminCatalogInventory();
  const [cfg, setCfg] = useState<HomepageCategoriesConfig>(() => ({
    ...DEFAULT_HOMEPAGE_CATEGORIES,
    ...(initial || {}),
    filterTabs: Array.isArray(initial?.filterTabs)
      ? initial.filterTabs
      : DEFAULT_HOMEPAGE_CATEGORIES.filterTabs,
    items: Array.isArray(initial?.items)
      ? initial.items
      : DEFAULT_HOMEPAGE_CATEGORIES.items,
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!initial) return;
    setCfg({
      ...DEFAULT_HOMEPAGE_CATEGORIES,
      ...initial,
      filterTabs: Array.isArray(initial.filterTabs)
        ? initial.filterTabs
        : DEFAULT_HOMEPAGE_CATEGORIES.filterTabs,
      items: Array.isArray(initial.items)
        ? initial.items
        : DEFAULT_HOMEPAGE_CATEGORIES.items,
    });
  }, [initial]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('homepage_categories', { ...cfg, customized: true });
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    if (!confirm('Reset Shop By Category back to defaults?')) return;
    await resetLandingSection('homepage_categories');
    setCfg(DEFAULT_HOMEPAGE_CATEGORIES);
    setMsg('Reset to default');
    setTimeout(() => setMsg(''), 3000);
  };

  const addCategory = () => {
    const uid = `cat-${Date.now()}`;
    setCfg((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: uid,
          name: 'New Category',
          slug: 'new-category',
          img: '/images/category/gold_rings.png',
          countLabel: '20+ designs',
          link: '/jewellery',
          linkedTags: [],
        },
      ],
    }));
  };

  const syncFromCatalogGroups = () => {
    if (!groups.length) return;
    const mapped: HomepageCategoryItem[] = groups.map((g, idx) => {
      const slug = g.slug || slugifyName(g.name);
      const existing = cfg.items.find(
        (c) => c.slug.toLowerCase() === slug.toLowerCase(),
      );
      return {
        id: existing?.id || `erp-${slug}-${idx}`,
        name: g.name,
        slug,
        img: existing?.img || '/images/category/silver_image.png',
        countLabel: g.count ? `${g.count}+ designs` : existing?.countLabel || '',
        link: existing?.link || `/jewellery/${slug}`,
        linkedTags: existing?.linkedTags || [],
      };
    });
    setCfg((prev) => ({ ...prev, items: mapped }));
    setMsg('Synced from catalog — click Save Section');
  };

  return (
    <section className="space-y-6 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-amber-500 to-navy"
        title="Shop By Category (All Words, Filters & Cards)"
        subtitle="Create, edit, reorder, or delete homepage filter pills and category cards, upload images, or link catalog products."
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
        extra={
          groups.length > 0 ? (
            <button
              type="button"
              onClick={syncFromCatalogGroups}
              className="px-4 py-1.5 rounded-full border border-amber-300 bg-amber-50 text-[10px] font-black text-amber-900 uppercase tracking-wider hover:bg-amber-100"
            >
              Sync Catalog Categories ({groups.length})
            </button>
          ) : null
        }
      />

      {/* Section Copy */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-5 rounded-2xl border border-gray-100">
        <InputField
          label="Eyebrow Label"
          value={cfg.eyebrow}
          onChange={(v) => setCfg((p) => ({ ...p, eyebrow: v }))}
        />
        <InputField
          label="Section Title"
          value={cfg.title}
          onChange={(v) => setCfg((p) => ({ ...p, title: v }))}
        />
        <InputField
          label="Subtitle"
          value={cfg.subtitle}
          onChange={(v) => setCfg((p) => ({ ...p, subtitle: v }))}
        />
      </div>

      {/* Filter Pills */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-navy uppercase tracking-wider">
            Filter Pills ({cfg.filterTabs.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              setCfg((p) => ({
                ...p,
                filterTabs: [
                  ...p.filterTabs,
                  { id: `tab-${Date.now()}`, label: 'New Filter', value: 'new' },
                ],
              }))
            }
            className="px-3 py-1 rounded-full bg-navy/5 text-navy border border-navy/20 text-[10px] font-black uppercase"
          >
            + Add Filter Pill
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cfg.filterTabs.map((tab, idx) => (
            <div
              key={tab.id || idx}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-200"
            >
              <input
                type="text"
                value={tab.label}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    filterTabs: p.filterTabs.map((t, i) =>
                      i === idx ? { ...t, label: e.target.value } : t,
                    ),
                  }))
                }
                placeholder="Pill Label"
                className="flex-1 min-w-0 text-xs font-semibold text-navy bg-white border border-gray-200 rounded px-2 py-1"
              />
              <input
                type="text"
                value={tab.value}
                onChange={(e) =>
                  setCfg((p) => ({
                    ...p,
                    filterTabs: p.filterTabs.map((t, i) =>
                      i === idx ? { ...t, value: e.target.value } : t,
                    ),
                  }))
                }
                placeholder="Match key (ALL or slug)"
                className="w-24 text-[11px] text-gray-600 bg-white border border-gray-200 rounded px-2 py-1"
              />
              <button
                type="button"
                onClick={() =>
                  setCfg((p) => ({
                    ...p,
                    filterTabs: p.filterTabs.filter((_, i) => i !== idx),
                  }))
                }
                className="w-6 h-6 rounded-full bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white text-xs font-bold shrink-0"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Category Cards Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-navy uppercase tracking-wider">
            Category Cards ({cfg.items.length})
          </h3>
          <button
            type="button"
            onClick={addCategory}
            className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-emerald-700"
          >
            + Add Category Card
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {cfg.items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3 relative"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[11px] font-black text-navy uppercase">
                  Card #{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({ ...p, items: moveItem(p.items, idx, -1) }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({ ...p, items: moveItem(p.items, idx, 1) }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({
                        ...p,
                        items: p.items.filter((_, i) => i !== idx),
                      }))
                    }
                    className="px-2 py-0.5 text-[10px] rounded bg-rose-50 text-rose-600 font-bold hover:bg-rose-500 hover:text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <CmsImageField
                label="Category Image"
                value={item.img}
                prefix="category"
                onChange={(url) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((c, i) => (i === idx ? { ...c, img: url } : c)),
                  }))
                }
              />

              <div className="grid grid-cols-2 gap-2">
                <InputField
                  label="Category Name"
                  value={item.name}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((c, i) =>
                        i === idx
                          ? { ...c, name: v, slug: c.slug || slugifyName(v) }
                          : c,
                      ),
                    }))
                  }
                />
                <InputField
                  label="Filter Match Slug"
                  value={item.slug}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((c, i) =>
                        i === idx ? { ...c, slug: v } : c,
                      ),
                    }))
                  }
                />
              </div>

              <InputField
                label="Count Subtitle (e.g. 48+ designs)"
                value={item.countLabel}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((c, i) =>
                      i === idx ? { ...c, countLabel: v } : c,
                    ),
                  }))
                }
              />

              <LinkTargetControl
                link={item.link}
                linkedTags={item.linkedTags || []}
                onUpdate={({ link, linkedTags }) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((c, i) =>
                      i === idx ? { ...c, link, linkedTags } : c,
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── 2. MOST COVETED BESTSELLERS EDITOR ─────────────────────── */
export function BestsellersEditor({
  initial,
}: {
  initial?: Partial<BestsellersConfig> | null;
}) {
  const [cfg, setCfg] = useState<BestsellersConfig>(() => ({
    ...DEFAULT_BESTSELLERS,
    ...(initial || {}),
    items: Array.isArray(initial?.items) ? initial.items : DEFAULT_BESTSELLERS.items,
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!initial) return;
    setCfg({
      ...DEFAULT_BESTSELLERS,
      ...initial,
      items: Array.isArray(initial.items) ? initial.items : DEFAULT_BESTSELLERS.items,
    });
  }, [initial]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('bestsellers', { ...cfg, customized: true });
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    if (!confirm('Reset Bestsellers back to defaults?')) return;
    await resetLandingSection('bestsellers');
    setCfg(DEFAULT_BESTSELLERS);
    setMsg('Reset to default');
    setTimeout(() => setMsg(''), 3000);
  };

  const addCard = () => {
    setCfg((p) => ({
      ...p,
      items: [
        ...p.items,
        {
          id: `bs-${Date.now()}`,
          name: 'New Signature Creation',
          category: 'Jewellery',
          slug: 'jewellery',
          price: '₹49,900',
          purity: '22KT • BIS 916 Gold',
          weight: '10.0 grams',
          image: '/images/hero_arch_necklace.webp',
          badge: 'New Arrival',
          link: '/jewellery',
          ctaText: 'Buy on WhatsApp',
        },
      ],
    }));
  };

  const fillFromCatalog = (idx: number, prod: CatalogItem) => {
    const img = getPrimaryImage(prod) || cfg.items[idx]?.image || '/images/hero_arch_necklace.webp';
    const wt = prod.net_weight || prod.gross_weight;
    const price = prod.display_price
      ? formatDisplayPrice(prod.display_price)
      : cfg.items[idx]?.price || 'Price on request';
    setCfg((p) => ({
      ...p,
      items: p.items.map((item, i) =>
        i === idx
          ? {
              ...item,
              name: prod.name || item.name,
              category: prod.group || item.category,
              slug: prod.group_slug || slugifyName(prod.group || 'jewellery'),
              price,
              purity: prod.purity || item.purity,
              weight: wt ? `${wt} grams` : item.weight,
              image: img,
              link: itemHref(prod),
              tagNumber: prod.tag_number,
            }
          : item,
      ),
    }));
  };

  return (
    <section className="space-y-6 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-yellow-500 to-amber-700"
        title="Most Coveted Bestsellers (Photos, Pricing & Words)"
        subtitle="Upload custom product photos, edit exact pricing/weight/purity/badges, or link directly to catalog inventory items."
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
        extra={
          <Link
            href="/upload/jewellery"
            className="px-4 py-1.5 rounded-full border border-amber-300 bg-amber-50 text-[10px] font-black text-amber-900 uppercase tracking-wider hover:bg-amber-100"
          >
            + Upload Inventory Product
          </Link>
        }
      />

      {/* Section Header Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 bg-white p-5 rounded-2xl border border-gray-100">
        <InputField
          label="Eyebrow Badge"
          value={cfg.eyebrow}
          onChange={(v) => setCfg((p) => ({ ...p, eyebrow: v }))}
        />
        <InputField
          label="Section Title"
          value={cfg.title}
          onChange={(v) => setCfg((p) => ({ ...p, title: v }))}
        />
        <InputField
          label="Subtitle"
          value={cfg.subtitle}
          onChange={(v) => setCfg((p) => ({ ...p, subtitle: v }))}
        />
        <InputField
          label="Top Right CTA Text"
          value={cfg.ctaText}
          onChange={(v) => setCfg((p) => ({ ...p, ctaText: v }))}
        />
        <InputField
          label="Top Right CTA Link"
          value={cfg.ctaLink}
          onChange={(v) => setCfg((p) => ({ ...p, ctaLink: v }))}
        />
      </div>

      {/* Product Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-navy uppercase tracking-wider">
            Bestseller Cards ({cfg.items.length})
          </h3>
          <button
            type="button"
            onClick={addCard}
            className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-emerald-700"
          >
            + Add Bestseller Card
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {cfg.items.map((item, idx) => (
            <div
              key={item.id || idx}
              className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[11px] font-black text-navy uppercase">
                  Bestseller #{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({ ...p, items: moveItem(p.items, idx, -1) }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({ ...p, items: moveItem(p.items, idx, 1) }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({
                        ...p,
                        items: p.items.filter((_, i) => i !== idx),
                      }))
                    }
                    className="px-2 py-0.5 text-[10px] rounded bg-rose-50 text-rose-600 font-bold hover:bg-rose-500 hover:text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <CmsImageField
                label="Product Photo"
                value={item.image}
                prefix="bestseller"
                onChange={(url) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((b, i) => (i === idx ? { ...b, image: url } : b)),
                  }))
                }
              />

              <div className="grid grid-cols-2 gap-2">
                <InputField
                  label="Product Name"
                  value={item.name}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((b, i) => (i === idx ? { ...b, name: v } : b)),
                    }))
                  }
                />
                <InputField
                  label="Category Label"
                  value={item.category}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((b, i) =>
                        i === idx ? { ...b, category: v } : b,
                      ),
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <InputField
                  label="Price (₹)"
                  value={item.price}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((b, i) => (i === idx ? { ...b, price: v } : b)),
                    }))
                  }
                />
                <InputField
                  label="Weight"
                  value={item.weight}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((b, i) => (i === idx ? { ...b, weight: v } : b)),
                    }))
                  }
                />
                <InputField
                  label="Top Badge"
                  value={item.badge}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((b, i) => (i === idx ? { ...b, badge: v } : b)),
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <InputField
                  label="Purity Subtitle"
                  value={item.purity}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((b, i) => (i === idx ? { ...b, purity: v } : b)),
                    }))
                  }
                />
                <InputField
                  label="Button Label"
                  value={item.ctaText || 'Buy on WhatsApp'}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((b, i) =>
                        i === idx ? { ...b, ctaText: v } : b,
                      ),
                    }))
                  }
                />
              </div>

              <LinkTargetControl
                link={item.link}
                linkedTags={[]}
                allowMultiProducts={false}
                onSelectSingleProduct={(prod) => fillFromCatalog(idx, prod)}
                onUpdate={({ link }) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((b, i) => (i === idx ? { ...b, link } : b)),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── 3. VIDEO LOUNGE BANNER EDITOR ──────────────────────────── */
export function VideoLoungeEditor({
  initial,
  legacyBanner,
}: {
  initial?: Partial<VideoLoungeConfig> | null;
  legacyBanner?: string | null;
}) {
  const [cfg, setCfg] = useState<VideoLoungeConfig>(() => ({
    ...DEFAULT_VIDEO_LOUNGE,
    ...(initial || {}),
    image: initial?.image || legacyBanner || DEFAULT_VIDEO_LOUNGE.image,
    features: Array.isArray(initial?.features)
      ? initial.features
      : DEFAULT_VIDEO_LOUNGE.features,
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setCfg({
      ...DEFAULT_VIDEO_LOUNGE,
      ...(initial || {}),
      image: initial?.image || legacyBanner || DEFAULT_VIDEO_LOUNGE.image,
      features: Array.isArray(initial?.features)
        ? initial.features
        : DEFAULT_VIDEO_LOUNGE.features,
    });
  }, [initial, legacyBanner]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('video_lounge', cfg);
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    if (!confirm('Reset Video Shopping Lounge back to defaults?')) return;
    await resetLandingSection('video_lounge');
    setCfg(DEFAULT_VIDEO_LOUNGE);
    setMsg('Reset to default');
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <section className="space-y-6 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-emerald-500 to-teal-700"
        title="Live WhatsApp Video Shopping Lounge"
        subtitle="Edit every heading, bullet point, CTA button, caption, and right-side showcase photo."
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
      />

      <div className="bg-white p-6 rounded-2xl border border-gray-100 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <InputField
              label="Top Badge"
              value={cfg.badge}
              onChange={(v) => setCfg((p) => ({ ...p, badge: v }))}
            />
            <InputField
              label="Title Main"
              value={cfg.titleMain}
              onChange={(v) => setCfg((p) => ({ ...p, titleMain: v }))}
            />
            <InputField
              label="Title Highlight (Gold)"
              value={cfg.titleHighlight}
              onChange={(v) => setCfg((p) => ({ ...p, titleHighlight: v }))}
            />
          </div>

          <InputField
            label="Description"
            multiline
            value={cfg.desc}
            onChange={(v) => setCfg((p) => ({ ...p, desc: v }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cfg.features.map((feat, idx) => (
              <InputField
                key={idx}
                label={`Bullet Feature #${idx + 1}`}
                value={feat}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    features: p.features.map((f, i) => (i === idx ? v : f)),
                  }))
                }
              />
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputField
              label="Primary Button Text"
              value={cfg.primaryBtnText}
              onChange={(v) => setCfg((p) => ({ ...p, primaryBtnText: v }))}
            />
            <InputField
              label="Primary Button URL"
              value={cfg.primaryBtnLink}
              onChange={(v) => setCfg((p) => ({ ...p, primaryBtnLink: v }))}
            />
            <InputField
              label="Secondary Button Text"
              value={cfg.secondaryBtnText}
              onChange={(v) => setCfg((p) => ({ ...p, secondaryBtnText: v }))}
            />
            <InputField
              label="Secondary Button URL"
              value={cfg.secondaryBtnLink}
              onChange={(v) => setCfg((p) => ({ ...p, secondaryBtnLink: v }))}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <CmsImageField
            label="Right Visual Card Image"
            value={cfg.image}
            prefix="video-lounge"
            aspectClass="w-36 h-28"
            contain={false}
            onChange={(url) => setCfg((p) => ({ ...p, image: url }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Top-Left Badge"
              value={cfg.liveBadge}
              onChange={(v) => setCfg((p) => ({ ...p, liveBadge: v }))}
            />
            <InputField
              label="Bottom-Right Badge"
              value={cfg.whatsappBadge}
              onChange={(v) => setCfg((p) => ({ ...p, whatsappBadge: v }))}
            />
            <InputField
              label="Card Title"
              value={cfg.cardTitle}
              onChange={(v) => setCfg((p) => ({ ...p, cardTitle: v }))}
            />
            <InputField
              label="Card Hours"
              value={cfg.cardHours}
              onChange={(v) => setCfg((p) => ({ ...p, cardHours: v }))}
            />
          </div>
          <InputField
            label="Card Caption"
            multiline
            value={cfg.cardDesc}
            onChange={(v) => setCfg((p) => ({ ...p, cardDesc: v }))}
          />
        </div>
      </div>
    </section>
  );
}

/* ─── 4. CURATED JEWELLERY COLLECTIONS EDITOR ────────────────── */
export function CollectionsAdminEditor({
  initial,
  legacyImages = [],
  legacyBtnLink,
}: {
  initial?: Partial<CollectionsSectionConfig> | null;
  legacyImages?: (string | null)[];
  legacyBtnLink?: string;
}) {
  const [cfg, setCfg] = useState<CollectionsSectionConfig>(() => ({
    ...DEFAULT_COLLECTIONS_CONFIG,
    btnLink: legacyBtnLink || DEFAULT_COLLECTIONS_CONFIG.btnLink,
    ...(initial || {}),
    items: Array.isArray(initial?.items)
      ? initial.items
      : DEFAULT_COLLECTIONS_CONFIG.items.map((def, i) => ({
          ...def,
          image: legacyImages[i] || def.image,
        })),
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setCfg({
      ...DEFAULT_COLLECTIONS_CONFIG,
      btnLink: legacyBtnLink || DEFAULT_COLLECTIONS_CONFIG.btnLink,
      ...(initial || {}),
      items: Array.isArray(initial?.items)
        ? initial.items
        : DEFAULT_COLLECTIONS_CONFIG.items.map((def, i) => ({
            ...def,
            image: legacyImages[i] || def.image,
          })),
    });
  }, [initial, legacyImages, legacyBtnLink]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('collections_config', { ...cfg, customized: true });
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    if (!confirm('Reset Curated Jewellery Collections back to defaults?')) return;
    await resetLandingSection('collections_config');
    setCfg(DEFAULT_COLLECTIONS_CONFIG);
    setMsg('Reset to default');
    setTimeout(() => setMsg(''), 3000);
  };

  const addCollection = () => {
    setCfg((p) => ({
      ...p,
      items: [
        ...p.items,
        {
          id: `col-${Date.now()}`,
          title: 'New Jewellery Collection',
          tag: 'Featured Edit',
          desc: 'Curated designs crafted for special occasions',
          image: '/images/collections/resized_image.png',
          link: '/jewellery',
          linkedTags: [],
          ctaText: 'View Collection',
          enquireText: 'Enquire',
        } as CollectionCardItem,
      ],
    }));
  };

  return (
    <section className="space-y-6 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-purple-500 to-navy"
        title="Curated Jewellery Collections (Create, Edit, Delete & Link Products)"
        subtitle="Manage collection cards, upload custom photos, edit titles/descriptions/badges, and link specific products or categories."
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 bg-white p-5 rounded-2xl border border-gray-100">
        <InputField
          label="Eyebrow"
          value={cfg.eyebrow}
          onChange={(v) => setCfg((p) => ({ ...p, eyebrow: v }))}
        />
        <InputField
          label="Section Title"
          value={cfg.title}
          onChange={(v) => setCfg((p) => ({ ...p, title: v }))}
        />
        <InputField
          label="Subtitle"
          value={cfg.subtitle}
          onChange={(v) => setCfg((p) => ({ ...p, subtitle: v }))}
        />
        <InputField
          label="Bottom CTA Text"
          value={cfg.btnText}
          onChange={(v) => setCfg((p) => ({ ...p, btnText: v }))}
        />
        <InputField
          label="Bottom CTA Link"
          value={cfg.btnLink}
          onChange={(v) => setCfg((p) => ({ ...p, btnLink: v }))}
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-navy uppercase tracking-wider">
            Collection Cards ({cfg.items.length})
          </h3>
          <button
            type="button"
            onClick={addCollection}
            className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-emerald-700"
          >
            + Add Collection Card
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cfg.items.map((col, idx) => (
            <div
              key={col.id || idx}
              className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[11px] font-black text-navy uppercase">
                  Collection #{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({ ...p, items: moveItem(p.items, idx, -1) }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({ ...p, items: moveItem(p.items, idx, 1) }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({
                        ...p,
                        items: p.items.filter((_, i) => i !== idx),
                      }))
                    }
                    className="px-2 py-0.5 text-[10px] rounded bg-rose-50 text-rose-600 font-bold hover:bg-rose-500 hover:text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <CmsImageField
                label="Collection Banner Photo"
                value={col.image}
                prefix="collection"
                aspectClass="w-32 h-24"
                contain={false}
                onChange={(url) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((c, i) => (i === idx ? { ...c, image: url } : c)),
                  }))
                }
              />

              <div className="grid grid-cols-2 gap-2">
                <InputField
                  label="Top Tag Pill"
                  value={col.tag}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((c, i) => (i === idx ? { ...c, tag: v } : c)),
                    }))
                  }
                />
                <InputField
                  label="Collection Title"
                  value={col.title}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((c, i) =>
                        i === idx ? { ...c, title: v } : c,
                      ),
                    }))
                  }
                />
              </div>

              <InputField
                label="Description"
                multiline
                value={col.desc}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((c, i) => (i === idx ? { ...c, desc: v } : c)),
                  }))
                }
              />

              <div className="grid grid-cols-2 gap-2">
                <InputField
                  label="Action Link Label"
                  value={col.ctaText || 'View Collection'}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((c, i) =>
                        i === idx ? { ...c, ctaText: v } : c,
                      ),
                    }))
                  }
                />
                <InputField
                  label="WhatsApp Label"
                  value={col.enquireText || 'Enquire'}
                  onChange={(v) =>
                    setCfg((p) => ({
                      ...p,
                      items: p.items.map((c, i) =>
                        i === idx ? { ...c, enquireText: v } : c,
                      ),
                    }))
                  }
                />
              </div>

              <LinkTargetControl
                link={col.link}
                linkedTags={col.linkedTags || []}
                onUpdate={({ link, linkedTags }) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((c, i) =>
                      i === idx ? { ...c, link, linkedTags } : c,
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── 5. CURATED STYLES + GIFT BUDGET BANNER EDITOR ──────────── */
export function CuratedStylesAdminEditor({
  initial,
  legacySlots = [],
  legacyTitles = [],
}: {
  initial?: Partial<CuratedStylesConfig> | null;
  legacySlots?: (string | null)[];
  legacyTitles?: (string | null)[];
}) {
  const buildDefault = (): CuratedStylesConfig => ({
    cards: DEFAULT_CURATED_STYLES.cards.map((def, idx) => ({
      ...def,
      title: legacyTitles[idx] || def.title,
      images: def.images.map((img, i) => legacySlots[idx * 4 + i] || img),
    })),
    giftBanner: DEFAULT_CURATED_STYLES.giftBanner,
  });

  const [cfg, setCfg] = useState<CuratedStylesConfig>(() => ({
    ...buildDefault(),
    ...(initial || {}),
    cards: Array.isArray(initial?.cards) ? initial.cards : buildDefault().cards,
    giftBanner: initial?.giftBanner || DEFAULT_CURATED_STYLES.giftBanner,
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!initial) return;
    setCfg({
      ...buildDefault(),
      ...initial,
      cards: Array.isArray(initial.cards) ? initial.cards : buildDefault().cards,
      giftBanner: initial.giftBanner || DEFAULT_CURATED_STYLES.giftBanner,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('curated_config', { ...cfg, customized: true });
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    if (!confirm('Reset Curated Styles & Gift Banner back to defaults?')) return;
    await resetLandingSection('curated_config');
    setCfg(DEFAULT_CURATED_STYLES);
    setMsg('Reset to default');
    setTimeout(() => setMsg(''), 3000);
  };

  const addStyleCard = () => {
    setCfg((p) => ({
      ...p,
      cards: [
        ...p.cards,
        {
          id: `curated-${Date.now()}`,
          title: 'New Style Edit',
          desc: 'Handpicked fine jewellery pieces.',
          images: ['/images/curated/layered_necklace_1.png'],
          link: '/jewellery',
          linkedTags: [],
        } as CuratedStyleCard,
      ],
    }));
  };

  const addGiftBox = () => {
    setCfg((p) => ({
      ...p,
      giftBanner: {
        ...p.giftBanner,
        boxes: [
          ...p.giftBanner.boxes,
          {
            id: `gift-${Date.now()}`,
            image: '/images/gifts/giftcard-under10k.webp',
            link: '/jewellery?price_max=10000',
            alt: 'Gift Box',
            linkedTags: [],
          } as GiftBudgetBox,
        ],
      },
    }));
  };

  return (
    <section className="space-y-6 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-fuchsia-500 to-amber-500"
        title="Curated Styles & Gift Budget Banner (Last Images & Linked Products)"
        subtitle="Edit/Add/Delete left style cards (titles, descriptions, revolving photos, linked products) AND right Gift Banner photo + gift boxes."
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
      />

      {/* Left Curated Style Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-navy uppercase tracking-wider">
            Curated Style Cards ({cfg.cards.length})
          </h3>
          <button
            type="button"
            onClick={addStyleCard}
            className="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider hover:bg-emerald-700"
          >
            + Add Style Card
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {cfg.cards.map((card, cIdx) => (
            <div
              key={card.id || cIdx}
              className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[11px] font-black text-navy uppercase">
                  Style Card #{cIdx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({
                        ...p,
                        cards: moveItem(p.cards, cIdx, -1),
                      }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({
                        ...p,
                        cards: moveItem(p.cards, cIdx, 1),
                      }))
                    }
                    className="px-2 py-0.5 text-[10px] border rounded hover:bg-gray-50"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({
                        ...p,
                        cards: p.cards.filter((_, i) => i !== cIdx),
                      }))
                    }
                    className="px-2 py-0.5 text-[10px] rounded bg-rose-50 text-rose-600 font-bold hover:bg-rose-500 hover:text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <InputField
                label="Card Title"
                value={card.title}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    cards: p.cards.map((c, i) => (i === cIdx ? { ...c, title: v } : c)),
                  }))
                }
              />

              <InputField
                label="Card Description"
                multiline
                value={card.desc}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    cards: p.cards.map((c, i) => (i === cIdx ? { ...c, desc: v } : c)),
                  }))
                }
              />

              <div className="space-y-2 border-t border-gray-100 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                    Rotating Images ({card.images.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCfg((p) => ({
                        ...p,
                        cards: p.cards.map((c, i) =>
                          i === cIdx
                            ? {
                                ...c,
                                images: [
                                  ...c.images,
                                  '/images/curated/layered_necklace_1.png',
                                ],
                              }
                            : c,
                        ),
                      }))
                    }
                    className="text-[10px] font-bold text-navy hover:underline"
                  >
                    + Add Image Slot
                  </button>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {card.images.map((imgUrl, sIdx) => (
                    <div
                      key={sIdx}
                      className="p-2 rounded-xl bg-gray-50 border border-gray-200 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-gray-500">
                          Slide {sIdx + 1}
                        </span>
                        {card.images.length > 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setCfg((p) => ({
                                ...p,
                                cards: p.cards.map((c, i) =>
                                  i === cIdx
                                    ? {
                                        ...c,
                                        images: c.images.filter((_, j) => j !== sIdx),
                                      }
                                    : c,
                                ),
                              }))
                            }
                            className="text-[10px] font-bold text-rose-500 hover:underline"
                          >
                            Remove Slide
                          </button>
                        ) : null}
                      </div>
                      <CmsImageField
                        value={imgUrl}
                        prefix="curated"
                        aspectClass="w-16 h-16"
                        onChange={(url) =>
                          setCfg((p) => ({
                            ...p,
                            cards: p.cards.map((c, i) =>
                              i === cIdx
                                ? {
                                    ...c,
                                    images: c.images.map((u, j) =>
                                      j === sIdx ? url : u,
                                    ),
                                  }
                                : c,
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <LinkTargetControl
                link={card.link}
                linkedTags={card.linkedTags || []}
                onUpdate={({ link, linkedTags }) =>
                  setCfg((p) => ({
                    ...p,
                    cards: p.cards.map((c, i) =>
                      i === cIdx ? { ...c, link, linkedTags } : c,
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Right Gift Card Banner & Gift Boxes */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div>
            <h3 className="text-xs font-black text-navy uppercase tracking-wider">
              Gift Budget Banner & Clickable Gift Boxes ({cfg.giftBanner.boxes.length})
            </h3>
            <p className="text-[11px] text-gray-500">
              Change the background banner image and edit/add/delete the gift box images & their product/budget links.
            </p>
          </div>
          <button
            type="button"
            onClick={addGiftBox}
            className="px-3.5 py-1.5 rounded-full bg-navy/5 text-navy border border-navy/20 text-[10px] font-black uppercase"
          >
            + Add Gift Box
          </button>
        </div>

        <CmsImageField
          label="Gift Banner Background Image"
          value={cfg.giftBanner.bgImage}
          prefix="gift-banner"
          aspectClass="w-48 h-28"
          contain={false}
          onChange={(url) =>
            setCfg((p) => ({
              ...p,
              giftBanner: { ...p.giftBanner, bgImage: url },
            }))
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {cfg.giftBanner.boxes.map((box, bIdx) => (
            <div
              key={box.id || bIdx}
              className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-navy uppercase">
                  Gift Box #{bIdx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCfg((p) => ({
                      ...p,
                      giftBanner: {
                        ...p.giftBanner,
                        boxes: p.giftBanner.boxes.filter((_, i) => i !== bIdx),
                      },
                    }))
                  }
                  className="text-[10px] font-bold text-rose-600 hover:underline"
                >
                  Delete
                </button>
              </div>
              <CmsImageField
                label="Gift Box Image"
                value={box.image}
                prefix="gift-box"
                aspectClass="w-20 h-20"
                onChange={(url) =>
                  setCfg((p) => ({
                    ...p,
                    giftBanner: {
                      ...p.giftBanner,
                      boxes: p.giftBanner.boxes.map((b, i) =>
                        i === bIdx ? { ...b, image: url } : b,
                      ),
                    },
                  }))
                }
              />
              <InputField
                label="Label / Alt Text"
                value={box.alt}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    giftBanner: {
                      ...p.giftBanner,
                      boxes: p.giftBanner.boxes.map((b, i) =>
                        i === bIdx ? { ...b, alt: v } : b,
                      ),
                    },
                  }))
                }
              />
              <LinkTargetControl
                link={box.link}
                linkedTags={box.linkedTags || []}
                onUpdate={({ link, linkedTags }) =>
                  setCfg((p) => ({
                    ...p,
                    giftBanner: {
                      ...p.giftBanner,
                      boxes: p.giftBanner.boxes.map((b, i) =>
                        i === bIdx ? { ...b, link, linkedTags } : b,
                      ),
                    },
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── 6. TESTIMONIALS HEADER COPY EDITOR ─────────────────────── */
export function TestimonialsHeaderEditor({
  initial,
}: {
  initial?: Partial<TestimonialsHeaderConfig> | null;
}) {
  const [cfg, setCfg] = useState<TestimonialsHeaderConfig>({
    ...DEFAULT_TESTIMONIALS_HEADER,
    ...(initial || {}),
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!initial) return;
    setCfg({ ...DEFAULT_TESTIMONIALS_HEADER, ...initial });
  }, [initial]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('testimonials_header', cfg);
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    await resetLandingSection('testimonials_header');
    setCfg(DEFAULT_TESTIMONIALS_HEADER);
    setMsg('Reset');
    setTimeout(() => setMsg(''), 2500);
  };

  return (
    <section className="space-y-4 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-blue-500 to-indigo-600"
        title="Testimonials Section Header & Verified Badge Text"
        subtitle="Edit the rating badge, section heading, subtitle, and verified tag. Customer cards below can also be created, edited, or deleted individually."
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-5 rounded-2xl border border-gray-100">
        <InputField
          label="Rating Pill"
          value={cfg.ratingBadge}
          onChange={(v) => setCfg((p) => ({ ...p, ratingBadge: v }))}
        />
        <InputField
          label="Section Title"
          value={cfg.title}
          onChange={(v) => setCfg((p) => ({ ...p, title: v }))}
        />
        <InputField
          label="Subtitle"
          value={cfg.subtitle}
          onChange={(v) => setCfg((p) => ({ ...p, subtitle: v }))}
        />
        <InputField
          label="Verified Label"
          value={cfg.verifiedLabel}
          onChange={(v) => setCfg((p) => ({ ...p, verifiedLabel: v }))}
        />
      </div>
    </section>
  );
}

/* ─── 7. SRESHTA ROYAL PROMISE FULL EDITOR ────────────────────── */
export function PromiseAdminEditor({
  initial,
  legacyLabels,
}: {
  initial?: Partial<PromiseSectionConfig> | null;
  legacyLabels?: string[];
}) {
  const buildDefault = (): PromiseSectionConfig => ({
    ...DEFAULT_PROMISE_CONFIG,
    items: DEFAULT_PROMISE_CONFIG.items.map((def, idx) => ({
      label: legacyLabels?.[idx] || def.label,
      desc: def.desc,
    })),
  });

  const [cfg, setCfg] = useState<PromiseSectionConfig>(() => ({
    ...buildDefault(),
    ...(initial || {}),
    items: Array.isArray(initial?.items) ? initial.items : buildDefault().items,
  }));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setCfg({
      ...buildDefault(),
      ...(initial || {}),
      items: Array.isArray(initial?.items) ? initial.items : buildDefault().items,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial, legacyLabels]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('promise_config', cfg);
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    await resetLandingSection('promise_config');
    setCfg(DEFAULT_PROMISE_CONFIG);
    setMsg('Reset');
    setTimeout(() => setMsg(''), 2500);
  };

  return (
    <section className="space-y-6 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-teal-500 to-navy"
        title="The Sreshta Royal Promise (Every Word & Pillar)"
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
      />

      <div className="bg-white p-5 rounded-2xl border border-gray-100 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="Eyebrow"
            value={cfg.eyebrow}
            onChange={(v) => setCfg((p) => ({ ...p, eyebrow: v }))}
          />
          <InputField
            label="Heading Line 1"
            value={cfg.titleLine1}
            onChange={(v) => setCfg((p) => ({ ...p, titleLine1: v }))}
          />
          <InputField
            label="Heading Highlight (Gold)"
            value={cfg.titleHighlight}
            onChange={(v) => setCfg((p) => ({ ...p, titleHighlight: v }))}
          />
        </div>
        <InputField
          label="Promise Description"
          multiline
          value={cfg.desc}
          onChange={(v) => setCfg((p) => ({ ...p, desc: v }))}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {cfg.items.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2"
            >
              <span className="text-[10px] font-black text-navy uppercase">
                Pillar #{idx + 1}
              </span>
              <InputField
                label="Title"
                value={item.label}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((it, i) =>
                      i === idx ? { ...it, label: v } : it,
                    ),
                  }))
                }
              />
              <InputField
                label="Description"
                value={item.desc}
                onChange={(v) =>
                  setCfg((p) => ({
                    ...p,
                    items: p.items.map((it, i) =>
                      i === idx ? { ...it, desc: v } : it,
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── 8. FOOTER COPY & COPYRIGHT EDITOR ──────────────────────── */
export function FooterAdminEditor({
  initial,
}: {
  initial?: Partial<FooterConfig> | null;
}) {
  const [cfg, setCfg] = useState<FooterConfig>({
    ...DEFAULT_FOOTER_CONFIG,
    ...(initial || {}),
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!initial) return;
    setCfg({ ...DEFAULT_FOOTER_CONFIG, ...initial });
  }, [initial]);

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      await saveLandingSection('footer_config', cfg);
      setMsg('Saved!');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const reset = async () => {
    await resetLandingSection('footer_config');
    setCfg(DEFAULT_FOOTER_CONFIG);
    setMsg('Reset');
    setTimeout(() => setMsg(''), 2500);
  };

  return (
    <section className="space-y-4 border-t border-gray-100 pt-16">
      <SectionHeaderBar
        dotColor="from-slate-600 to-navy"
        title="Footer Labels & Copyright Notice"
        subtitle="Edit footer headings, link text, social label, and the copyright text at the bottom of the site."
        saving={saving}
        msg={msg}
        onSave={save}
        onReset={reset}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-5 rounded-2xl border border-gray-100">
        <InputField
          label="Col 1 Heading"
          value={cfg.col1Title}
          onChange={(v) => setCfg((p) => ({ ...p, col1Title: v }))}
        />
        <InputField
          label="Contact Link Text"
          value={cfg.contactLabel}
          onChange={(v) => setCfg((p) => ({ ...p, contactLabel: v }))}
        />
        <InputField
          label="Col 2 Heading"
          value={cfg.col2Title}
          onChange={(v) => setCfg((p) => ({ ...p, col2Title: v }))}
        />
        <InputField
          label="Privacy Link Text"
          value={cfg.privacyLabel}
          onChange={(v) => setCfg((p) => ({ ...p, privacyLabel: v }))}
        />
        <InputField
          label="Terms Link Text"
          value={cfg.termsLabel}
          onChange={(v) => setCfg((p) => ({ ...p, termsLabel: v }))}
        />
        <InputField
          label="Col 3 Heading"
          value={cfg.col3Title}
          onChange={(v) => setCfg((p) => ({ ...p, col3Title: v }))}
        />
        <InputField
          label="About Link Text"
          value={cfg.aboutLabel}
          onChange={(v) => setCfg((p) => ({ ...p, aboutLabel: v }))}
        />
        <InputField
          label="Col 4 Heading"
          value={cfg.col4Title}
          onChange={(v) => setCfg((p) => ({ ...p, col4Title: v }))}
        />
        <InputField
          label="Testimonials Link Text"
          value={cfg.testimonialsLabel}
          onChange={(v) => setCfg((p) => ({ ...p, testimonialsLabel: v }))}
        />
        <InputField
          label="Follow Us Label"
          value={cfg.followLabel}
          onChange={(v) => setCfg((p) => ({ ...p, followLabel: v }))}
        />
        <div className="sm:col-span-2">
          <InputField
            label="Footer Copyright Notice"
            value={cfg.copyrightText}
            onChange={(v) => setCfg((p) => ({ ...p, copyrightText: v }))}
          />
        </div>
      </div>
    </section>
  );
}
