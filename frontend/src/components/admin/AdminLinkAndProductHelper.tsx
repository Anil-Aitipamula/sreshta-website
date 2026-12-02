'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  fetchCatalog,
  fetchCatalogFilters,
  formatDisplayPrice,
  getPrimaryImage,
  itemHref,
  slugifyName,
  type CatalogFilterOption,
  type CatalogItem,
} from '@/lib/erpCatalog';
import { cmsSrc } from '@/lib/cmsAsset';
import { uploadLandingMedia } from '@/lib/landingSections';

const ACCEPTED_IMG = 'image/jpeg,image/png,image/webp,image/gif,image/avif';

type InventoryCache = {
  items: CatalogItem[];
  groups: CatalogFilterOption[];
};

let sharedCache: InventoryCache | null = null;
let sharedPromise: Promise<InventoryCache> | null = null;

async function loadInventoryCache(force = false): Promise<InventoryCache> {
  if (!force && sharedCache) return sharedCache;
  if (!force && sharedPromise) return sharedPromise;

  sharedPromise = Promise.all([
    fetchCatalog({ limit: 400, admin_bypass: 'true' }).catch(() => ({ items: [] as CatalogItem[] })),
    fetchCatalogFilters({ admin_bypass: 'true' }).catch(() => ({ filters: { group: [] as CatalogFilterOption[] } })),
  ]).then(([catData, filtData]) => {
    const data: InventoryCache = {
      items: catData?.items || [],
      groups: filtData?.filters?.group || [],
    };
    sharedCache = data;
    sharedPromise = null;
    return data;
  });

  return sharedPromise;
}

export function useAdminCatalogInventory() {
  const [items, setItems] = useState<CatalogItem[]>(sharedCache?.items || []);
  const [groups, setGroups] = useState<CatalogFilterOption[]>(sharedCache?.groups || []);
  const [loading, setLoading] = useState(!sharedCache);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await loadInventoryCache(true);
      setItems(data.items);
      setGroups(data.groups);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    loadInventoryCache(false).then((data) => {
      if (!cancelled) {
        setItems(data.items);
        setGroups(data.groups);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, groups, loading, refresh };
}

/** Compact image uploader with preview + URL editing. */
export function CmsImageField({
  label,
  value,
  onChange,
  prefix = 'cms',
  aspectClass = 'w-28 h-28',
  contain = true,
}: {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  prefix?: string;
  aspectClass?: string;
  contain?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const handleFile = async (file: File) => {
    setUploading(true);
    setErr('');
    try {
      const res = await uploadLandingMedia(file, prefix);
      onChange(res.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const previewUrl = value ? cmsSrc(value) : '';

  return (
    <div className="space-y-1.5">
      {label ? (
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
          {label}
        </span>
      ) : null}
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`relative ${aspectClass} rounded-xl border-2 border-dashed border-gray-200 hover:border-navy/40 bg-gray-50 overflow-hidden flex items-center justify-center shrink-0 group transition-colors`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_IMG}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt=""
              className={`w-full h-full ${contain ? 'object-contain p-1.5' : 'object-cover'}`}
            />
          ) : (
            <span className="text-[10px] font-bold uppercase text-gray-400 px-2 text-center">
              {uploading ? 'Uploading…' : 'Upload Photo'}
            </span>
          )}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-[9px] font-bold uppercase text-white tracking-wider">
              {uploading ? 'Uploading…' : 'Replace'}
            </span>
          </div>
        </button>

        <div className="flex-1 min-w-0 space-y-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or /uploads/..."
            className="w-full text-[11px] border border-gray-200 rounded-lg px-2.5 py-1.5 text-navy outline-none focus:border-navy bg-white"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-[10px] font-bold text-navy hover:underline"
            >
              {uploading ? 'Uploading…' : 'Upload from device'}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-[10px] font-bold text-rose-500 hover:underline"
              >
                Clear
              </button>
            ) : null}
          </div>
          {err ? <p className="text-[10px] text-rose-600">{err}</p> : null}
        </div>
      </div>
    </div>
  );
}

/** Modal / Inline picker to link a Category, Single Product, or Multiple Products (?tags=...) */
export function LinkTargetControl({
  link,
  linkedTags = [],
  onUpdate,
  allowMultiProducts = true,
  onSelectSingleProduct,
}: {
  link: string;
  linkedTags?: string[];
  onUpdate: (next: { link: string; linkedTags: string[] }) => void;
  allowMultiProducts?: boolean;
  onSelectSingleProduct?: (item: CatalogItem) => void;
}) {
  const { items, groups, loading, refresh } = useAdminCatalogInventory();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(linkedTags);

  useEffect(() => {
    setSelectedTags(linkedTags || []);
  }, [linkedTags]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items.slice(0, 60);
    return items
      .filter(
        (it) =>
          (it.name || '').toLowerCase().includes(q) ||
          (it.tag_number || '').toLowerCase().includes(q) ||
          (it.group || '').toLowerCase().includes(q),
      )
      .slice(0, 60);
  }, [items, search]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
          Destination Link / Linked Products
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-navy/5 hover:bg-navy/10 text-navy border border-navy/20 transition-colors"
          >
            {open ? 'Close Picker' : 'Pick Category or Products'}
          </button>
          <Link
            href="/upload/jewellery"
            className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors"
          >
            + Add Product
          </Link>
        </div>
      </div>

      <input
        type="text"
        value={link}
        onChange={(e) => onUpdate({ link: e.target.value, linkedTags })}
        placeholder="/jewellery/haram or /jewellery?price_max=30000"
        className="w-full text-[11px] border border-gray-200 rounded-lg px-2.5 py-1.5 text-navy outline-none focus:border-navy bg-white"
      />

      {linkedTags.length > 0 ? (
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          <span className="text-[10px] font-semibold text-emerald-700">
            Linked ({linkedTags.length} products):
          </span>
          {linkedTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-mono"
            >
              {tag}
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    link,
                    linkedTags: linkedTags.filter((t) => t !== tag),
                  })
                }
                className="text-emerald-700 hover:text-rose-600 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {open ? (
        <div className="mt-2 p-3 rounded-xl border border-navy/20 bg-slate-50 space-y-3">
          {/* Categories quick-link */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-navy">
                Quick Link a Category
              </span>
              <button
                type="button"
                onClick={refresh}
                className="text-[10px] text-navy hover:underline"
              >
                {loading ? 'Loading…' : 'Refresh'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  onUpdate({ link: '/jewellery', linkedTags: [] });
                  setOpen(false);
                }}
                className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:border-navy text-[10px] font-semibold text-navy"
              >
                All Jewellery
              </button>
              {groups.map((g) => {
                const slug = g.slug || slugifyName(g.name);
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => {
                      onUpdate({ link: `/jewellery/${slug}`, linkedTags: [] });
                      setOpen(false);
                    }}
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:border-navy text-[10px] font-semibold text-navy"
                  >
                    {g.name} ({g.count || 0})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Search */}
          <div className="space-y-2 border-t border-gray-200 pt-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-navy">
                {allowMultiProducts ? 'Link Catalog Products (Single or Multi)' : 'Pick Catalog Product'}
              </span>
              {allowMultiProducts ? (
                <button
                  type="button"
                  onClick={() => {
                    onUpdate({
                      link: link || '/jewellery',
                      linkedTags: selectedTags,
                    });
                    setOpen(false);
                  }}
                  className="px-3 py-1 rounded-full bg-navy text-white text-[10px] font-bold uppercase"
                >
                  Apply {selectedTags.length} Selected
                </button>
              ) : null}
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name, tag code, or category..."
              className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white outline-none focus:border-navy"
            />
            <div className="max-h-52 overflow-y-auto space-y-1 bg-white rounded-lg border border-gray-200 p-1.5">
              {filteredItems.length === 0 ? (
                <p className="text-[11px] text-gray-400 p-2 text-center">
                  No catalog products match. Add products under Jewellery Upload first.
                </p>
              ) : (
                filteredItems.map((it) => {
                  const thumb = getPrimaryImage(it) || '/images/category/silver_image.png';
                  const checked = selectedTags.includes(it.tag_number);
                  return (
                    <div
                      key={it.tag_number}
                      className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-slate-50 border border-transparent hover:border-gray-200"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cmsSrc(thumb)}
                          alt={it.name}
                          className="w-8 h-8 rounded object-contain bg-gray-50 border border-gray-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-navy truncate">
                            {it.name}
                          </p>
                          <p className="text-[10px] text-gray-400 truncate">
                            {it.tag_number} • {it.group || 'Jewellery'} • {formatDisplayPrice(it.display_price)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {allowMultiProducts ? (
                          <button
                            type="button"
                            onClick={() => toggleTag(it.tag_number)}
                            className={`px-2 py-1 rounded text-[10px] font-bold border ${
                              checked
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-navy border-gray-300 hover:border-navy'
                            }`}
                          >
                            {checked ? 'Selected ✓' : '+ Select'}
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => {
                            if (onSelectSingleProduct) {
                              onSelectSingleProduct(it);
                            } else {
                              onUpdate({ link: itemHref(it), linkedTags: [] });
                            }
                            setOpen(false);
                          }}
                          className="px-2 py-1 rounded text-[10px] font-bold bg-navy text-white hover:bg-navy/90"
                        >
                          Use Product
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
