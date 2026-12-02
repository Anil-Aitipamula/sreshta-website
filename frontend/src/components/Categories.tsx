'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  fetchCatalogFilters,
  fetchGroupImages,
  groupImageForSlug,
  slugifyName,
  type CatalogFilterOption,
} from '@/lib/erpCatalog';
import { cmsSrc } from '@/lib/cmsAsset';
import {
  DEFAULT_HOMEPAGE_CATEGORIES,
  resolveLinkedHref,
  type HomepageCategoriesConfig,
  type HomepageCategoryItem,
} from '@/lib/landingSections';

interface Props {
  goldLive?: Array<{ name?: string; filename?: string | null; url?: string | null } | null>;
  silverLive?: Array<{ name?: string; filename?: string | null; url?: string | null } | null>;
  config?: Partial<HomepageCategoriesConfig> | null;
}

export default function Categories({ goldLive = [], silverLive = [], config }: Props) {
  const [apiGroups, setApiGroups] = useState<CatalogFilterOption[]>([]);
  const [imageOverrides, setImageOverrides] = useState<Record<string, string>>({});
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  const eyebrow = config?.eyebrow ?? DEFAULT_HOMEPAGE_CATEGORIES.eyebrow;
  const title = config?.title ?? DEFAULT_HOMEPAGE_CATEGORIES.title;
  const subtitle = config?.subtitle ?? DEFAULT_HOMEPAGE_CATEGORIES.subtitle;
  const filterTabs = Array.isArray(config?.filterTabs)
    ? config.filterTabs
    : DEFAULT_HOMEPAGE_CATEGORIES.filterTabs;
  const isCustomized = Boolean(config?.customized);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [payload, images] = await Promise.all([
          fetchCatalogFilters(),
          fetchGroupImages().catch(() => ({})),
        ]);
        if (!cancelled) {
          setImageOverrides(images);
          const grps = payload.filters?.group || [];
          if (grps.length > 0) setApiGroups(grps);
        }
      } catch {
        /* fallback to defaults */
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const displayCategories: HomepageCategoryItem[] = useMemo(() => {
    // 1. Admin saved custom Shop By Category cards via CMS
    if (isCustomized && Array.isArray(config?.items)) {
      return config.items.map((item, idx) => {
        const slug = item.slug || slugifyName(item.name || `cat-${idx + 1}`);
        const customOverride = imageOverrides[slug.toLowerCase()]?.trim();
        return {
          ...item,
          id: item.id || `cat-${idx + 1}`,
          slug,
          img: item.img ? cmsSrc(item.img) : customOverride || groupImageForSlug(slug, imageOverrides),
          countLabel: item.countLabel || '',
          link: item.link || `/jewellery/${slug}`,
        };
      });
    }

    // 2. Legacy CMS uploaded gold/silver slots
    const cmsLive = [...goldLive, ...silverLive].filter(
      (item): item is { name?: string; filename?: string | null; url?: string | null } =>
        Boolean(item && item.name && (item.filename || item.url)),
    );
    if (cmsLive.length > 0) {
      return cmsLive.map((item, idx) => {
        const name = item?.name || `Category ${idx + 1}`;
        const slug = slugifyName(name);
        const uploadedImg = item?.url || item?.filename ? cmsSrc(item?.url || item?.filename) : null;
        const customOverride = imageOverrides[slug.toLowerCase()]?.trim();
        const img = uploadedImg || customOverride || groupImageForSlug(slug, imageOverrides);
        return {
          id: `legacy-${slug}-${idx}`,
          name,
          slug,
          img,
          countLabel: '24+ designs',
          link: `/jewellery/${slug}`,
        };
      });
    }

    // 3. ERP groups from catalog DB
    if (apiGroups.length > 0) {
      return apiGroups.map((g, idx) => {
        const slug = g.slug || slugifyName(g.name);
        const customOverride = imageOverrides[slug.toLowerCase()]?.trim();
        const img = customOverride || groupImageForSlug(slug, imageOverrides);
        return {
          id: `erp-${slug}-${idx}`,
          name: g.name,
          slug,
          img,
          countLabel: g.count ? `${g.count}+ designs` : '',
          link: `/jewellery/${slug}`,
        };
      });
    }

    // 4. Default curated list with optional group image overrides
    return DEFAULT_HOMEPAGE_CATEGORIES.items.map((cat) => {
      const customOverride = imageOverrides[cat.slug.toLowerCase()]?.trim();
      return {
        ...cat,
        img: customOverride ? cmsSrc(customOverride) : cat.img,
      };
    });
  }, [isCustomized, config?.items, apiGroups, imageOverrides, goldLive, silverLive]);

  const filteredCategories = useMemo(() => {
    if (!selectedFilter || selectedFilter === 'ALL') return displayCategories;
    const needle = selectedFilter.toLowerCase();
    return displayCategories.filter(
      (c) =>
        c.slug.toLowerCase().includes(needle) ||
        c.name.toLowerCase().includes(needle) ||
        (c.link || '').toLowerCase().includes(needle),
    );
  }, [displayCategories, selectedFilter]);

  return (
    <section className="bg-white py-10 sm:py-14 overflow-hidden border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          {eyebrow ? (
            <span className="text-[#bb984d] text-xs font-semibold tracking-widest uppercase block mb-2">
              {eyebrow}
            </span>
          ) : null}
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#102353] tracking-tight mb-3">
            {title}
          </h2>
          {subtitle ? (
            <p className="text-gray-500 text-xs sm:text-sm font-normal">
              {subtitle}
            </p>
          ) : null}
        </div>

        {/* Filter Pills Navigation */}
        {filterTabs.length > 0 ? (
          <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap mb-10 sm:mb-12">
            {filterTabs.map((tab, idx) => {
              const isActive = selectedFilter === tab.value;
              return (
                <button
                  key={tab.id || `${tab.value}-${idx}`}
                  type="button"
                  onClick={() => setSelectedFilter(tab.value)}
                  className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#102353] text-white shadow-md -translate-y-0.5'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-[#102353] hover:text-[#102353] hover:shadow-sm'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Categories Showcase Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 md:gap-6">
          {filteredCategories.map((cat) => {
            const href = resolveLinkedHref(cat.link, cat.linkedTags, cat.name, `/jewellery/${cat.slug}`);
            return (
              <div key={cat.id || cat.slug} className="group">
                <Link
                  href={href}
                  className="flex flex-col items-center gap-2.5 cursor-pointer"
                >
                  {/* Luxury Image Card */}
                  <div className="w-full aspect-square rounded-2xl overflow-hidden flex items-center justify-center transition-all duration-300 bg-gradient-to-br from-[#fcfaf7] via-white to-[#f4f7fb] border border-gray-200/80 group-hover:border-[#bb984d] group-hover:shadow-[0_10px_25px_rgba(16,35,83,0.1)] group-hover:-translate-y-1.5 p-4 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.img || '/images/category/silver_image.png'}
                      alt={cat.name}
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                    />

                    {/* Subtle corner gold accent */}
                    <span className="absolute top-2 right-2 text-[#bb984d] opacity-0 group-hover:opacity-100 transition-opacity text-xs">
                      ✦
                    </span>
                  </div>

                  {/* Category Label */}
                  <div className="text-center">
                    <p className="text-xs sm:text-sm font-semibold text-[#102353] group-hover:text-[#bb984d] transition-colors leading-tight uppercase tracking-wider">
                      {cat.name}
                    </p>
                    {cat.countLabel ? (
                      <span className="text-[11px] text-gray-400 font-normal block mt-0.5">
                        {cat.countLabel}
                      </span>
                    ) : null}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
