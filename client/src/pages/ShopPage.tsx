import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search, Star, ChevronDown } from 'lucide-react';
import { apiFetch, enforceRowLockedProducts, formatINR, normalizeProductName } from '../lib/api';
import { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeletons';

const MATERIALS = [
  'Natural Botanical',
  'Brass',
  'Copper',
  'Silver & Brass',
  'Marble & Brass',
  'Teak Wood & Marble',
  'Cotton & Silk',
  'Silk & Zari',
  'Sacred Beads',
  'Complete Kit',
  'Stone & Brass',
  'Archival Print',
];

const PAGE_SIZE = 24;

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [startPage, setStartPage] = useState(1);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeRequestRef = useRef(0);
  const seenProductIds = useMemo(() => new Set(products.map((p) => p.id)), [products]);
  const seenNormalizedNames = useMemo(() => new Set(products.map((p) => normalizeProductName(p.title))), [products]);

  const category = searchParams.get('category') || 'all';
  const q = searchParams.get('q') || '';
  const material = searchParams.get('material') || '';
  const minPrice = Number(searchParams.get('minPrice') || 0);
  const maxPrice = Number(searchParams.get('maxPrice') || 20000);
  const minRating = searchParams.get('minRating') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const bestseller = searchParams.get('bestseller') === 'true';
  const sort = searchParams.get('sort') || 'featured';

  useEffect(() => {
    apiFetch<{ categories: Category[] }>('/api/categories').then((res) => setCategories(res.categories));
  }, []);

  const buildQuery = (pageNum: number, customLimit = PAGE_SIZE) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category !== 'all') params.set('category', category);
    if (material) params.set('material', material);
    if (minPrice > 0) params.set('minPrice', String(minPrice));
    if (maxPrice < 20000) params.set('maxPrice', String(maxPrice));
    if (minRating) params.set('minRating', minRating);
    if (inStock) params.set('inStock', 'true');
    if (bestseller) params.set('bestseller', 'true');
    if (sort) params.set('sort', sort);
    params.set('limit', String(customLimit));
    params.set('page', String(pageNum));
    return params.toString();
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [category, bestseller, q]);

  useEffect(() => {
    const reqId = ++activeRequestRef.current;
    setLoading(true);
    setStartPage(1);
    setPage(1);

    apiFetch<{ products: Product[]; total: number; hasMore: boolean }>(`/api/products?${buildQuery(1)}`)
      .then((res) => {
        if (reqId !== activeRequestRef.current) return;
        setProducts(enforceRowLockedProducts([], res.products));
        setTotalCount(res.total);
        setHasMore(res.hasMore);
      })
      .finally(() => {
        if (reqId === activeRequestRef.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, material, minPrice, maxPrice, minRating, inStock, bestseller, sort]);

  const handleLoadMore = async () => {
    if (loadingMore || !hasMore) return;
    const nextPage = page + 1;
    const reqId = ++activeRequestRef.current;
    setLoadingMore(true);
    try {
      const res = await apiFetch<{ products: Product[]; total: number; hasMore: boolean }>(
        `/api/products?${buildQuery(nextPage)}`
      );
      if (reqId !== activeRequestRef.current) return;
      setProducts((prev) => enforceRowLockedProducts(prev, res.products));
      setTotalCount(res.total);
      setHasMore(res.hasMore);
      setPage(nextPage);
    } finally {
      if (reqId === activeRequestRef.current) setLoadingMore(false);
    }
  };

  const handleJumpBatch = async (targetBatch: number) => {
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
    const safeBatch = Math.min(Math.max(1, targetBatch), totalPages);
    if (loadingMore) return;
    const reqId = ++activeRequestRef.current;
    setLoadingMore(true);
    try {
      const res = await apiFetch<{ products: Product[]; total: number; hasMore: boolean }>(
        `/api/products?${buildQuery(safeBatch)}`
      );
      if (reqId !== activeRequestRef.current) return;
      setProducts(enforceRowLockedProducts([], res.products));
      setStartPage(safeBatch);
      setPage(safeBatch);
      setTotalCount(res.total);
      setHasMore(res.hasMore);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      if (reqId === activeRequestRef.current) setLoadingMore(false);
    }
  };

  const handleShowAll = async () => {
    if (loadingMore || products.length >= totalCount) return;
    const reqId = ++activeRequestRef.current;
    setLoadingMore(true);
    try {
      const res = await apiFetch<{ products: Product[]; total: number; hasMore: boolean }>(
        `/api/products?${buildQuery(1, Math.max(totalCount, 1000))}`
      );
      if (reqId !== activeRequestRef.current) return;
      setProducts(enforceRowLockedProducts([], res.products));
      setStartPage(1);
      setPage(Math.max(1, Math.ceil(res.total / PAGE_SIZE)));
      setTotalCount(res.total);
      setHasMore(false);
    } finally {
      if (reqId === activeRequestRef.current) setLoadingMore(false);
    }
  };

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const toggleMaterial = (mat: string) => {
    const current = material ? material.split(',').filter(Boolean) : [];
    const exists = current.includes(mat);
    const next = exists ? current.filter((m) => m !== mat) : [...current, mat];
    updateParam('material', next.length > 0 ? next.join(',') : null);
  };

  const clearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  const selectedMaterials = material ? material.split(',').filter(Boolean) : [];
  const activeCatObj = categories.find((c) => c.slug === category);

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#C89B3C]/25">
        <h2 className="font-display text-base font-bold text-[#5B1A1A]">Refine Offerings</h2>
        <button onClick={clearAll} className="text-xs font-semibold text-[#D96B27] hover:underline cursor-pointer">
          Reset All
        </button>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#2A1810] mb-3">
          Category ({categories.length})
        </h3>
        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          <button
            onClick={() => updateParam('category', null)}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              category === 'all'
                ? 'bg-[#5B1A1A] text-white'
                : 'text-[#2A1810] hover:bg-[#F4ECE0]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateParam('category', cat.slug)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                category === cat.slug
                  ? 'bg-[#5B1A1A] text-white'
                  : 'text-[#2A1810] hover:bg-[#F4ECE0]'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className={`text-[10px] shrink-0 ${category === cat.slug ? 'text-[#E8D5A7]' : 'text-[#6E5A4F]'}`}>
                {cat.product_count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2A1810]">Price Range</h3>
          <span className="text-xs font-bold text-[#5B1A1A]">₹0 – {formatINR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={20000}
          step={100}
          value={maxPrice}
          onChange={(e) => updateParam('maxPrice', Number(e.target.value) >= 20000 ? null : e.target.value)}
          className="w-full dk-range cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-[#6E5A4F] mt-1">
          <span>₹0</span>
          <span>₹5,000</span>
          <span>₹10,000</span>
          <span>₹20,000</span>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <button
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.delete('minPrice');
              next.set('maxPrice', '250');
              setSearchParams(next);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-[#C89B3C]/35 text-[11px] font-medium hover:bg-[#F4ECE0] cursor-pointer"
          >
            Under ₹250
          </button>
          <button
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.set('minPrice', '1500');
              next.delete('maxPrice');
              setSearchParams(next);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-[#C89B3C]/35 text-[11px] font-medium hover:bg-[#F4ECE0] cursor-pointer"
          >
            ₹1,500+ Heirloom
          </button>
        </div>
      </div>

      {/* Material */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#2A1810] mb-3">Material & Craft</h3>
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {MATERIALS.map((mat) => (
            <label key={mat} className="flex items-center gap-2.5 text-xs text-[#2A1810] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedMaterials.includes(mat)}
                onChange={() => toggleMaterial(mat)}
                className="rounded border-[#C89B3C] accent-[#5B1A1A]"
              />
              <span>{mat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#2A1810] mb-3">Minimum Rating</h3>
        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          {['4.8', '4.5', '4'].map((r) => (
            <button
              key={r}
              onClick={() => updateParam('minRating', minRating === r ? null : r)}
              className={`w-full flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                minRating === r
                  ? 'border-[#5B1A1A] bg-[#5B1A1A] text-white'
                  : 'border-[#C89B3C]/25 bg-white text-[#2A1810] hover:bg-[#F4ECE0]'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-[#C89B3C] text-[#C89B3C]" />
              <span>{r}+ Stars</span>
            </button>
          ))}
        </div>
      </div>

      {/* In-stock */}
      <label className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white border border-[#C89B3C]/25 cursor-pointer">
        <span className="text-xs font-semibold text-[#2A1810]">In Stock Only</span>
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)}
          className="accent-[#5B1A1A] w-4 h-4"
        />
      </label>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6 sm:p-8 mb-8 shadow-xs">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A3810]">
          DevKalash Sacred Catalog
        </span>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#5B1A1A] mt-1">
          {activeCatObj ? activeCatObj.name : q ? `Search Results for "${q}"` : 'All Pooja Samagri & Sacred Essentials'}
        </h1>
        <p className="text-sm text-[#4A362B] mt-1.5 max-w-3xl">
          {activeCatObj
            ? activeCatObj.description
            : 'Explore 700 authentic daily tilak essentials, lamps, havan herbs, brassware, rudrakshas, scriptures, and complete ceremony kits.'}
        </p>

        {(activeCatObj || q || bestseller || minPrice > 0 || maxPrice < 20000 || selectedMaterials.length > 0 || minRating || inStock) && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-[#C89B3C]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A362B] mr-1">
              Active Filters:
            </span>
            {activeCatObj && (
              <button
                onClick={() => updateParam('category', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5B1A1A] text-white text-xs font-semibold cursor-pointer"
              >
                <span>{activeCatObj.name}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {q && (
              <button
                onClick={() => updateParam('q', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F9EFE0] border border-[#C89B3C]/45 text-[#5B1A1A] text-xs font-semibold cursor-pointer"
              >
                <span>Search: "{q}"</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {bestseller && (
              <button
                onClick={() => updateParam('bestseller', null)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F9EFE0] border border-[#C89B3C]/45 text-[#5B1A1A] text-xs font-semibold cursor-pointer"
              >
                <span>Bestsellers</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {(minPrice > 0 || maxPrice < 20000) && (
              <button
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('minPrice');
                  next.delete('maxPrice');
                  setSearchParams(next);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F9EFE0] border border-[#C89B3C]/45 text-[#5B1A1A] text-xs font-semibold cursor-pointer"
              >
                <span>{formatINR(minPrice)} – {formatINR(maxPrice)}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            <button
              onClick={clearAll}
              className="text-xs font-bold text-[#9A3810] hover:underline ml-auto cursor-pointer"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 bg-white rounded-2xl border border-[#C89B3C]/25 p-5 self-start sticky top-32">
          {FilterPanel}
        </aside>

        {/* Main Grid */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#C89B3C]/40 text-xs font-semibold text-[#5B1A1A]"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
              </button>
              <p className="text-xs sm:text-sm text-[#6E5A4F]">
                Showing <strong className="text-[#5B1A1A]">{products.length}</strong> of{' '}
                <strong className="text-[#5B1A1A]">{totalCount}</strong> sacred offerings
                {totalCount > PAGE_SIZE && (
                  <span className="ml-1.5 text-[11px] text-[#9A3810] font-semibold">
                    (Items {totalCount === 0 ? 0 : (startPage - 1) * PAGE_SIZE + 1}–
                    {Math.min(totalCount, (startPage - 1) * PAGE_SIZE + products.length)} ·{' '}
                    {seenProductIds.size === seenNormalizedNames.size ? `${seenProductIds.size} unique` : `${products.length} unique`})
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs text-[#6E5A4F]">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs font-semibold text-[#2A1810] focus:outline-none focus:border-[#5B1A1A]"
              >
                <option value="featured">Featured & Curated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-12 text-center">
              <Search className="w-10 h-10 text-[#C89B3C] mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-[#5B1A1A] mb-2">
                No Matching Sacred Items Found
              </h3>
              <p className="text-sm text-[#6E5A4F] max-w-md mx-auto mb-5">
                Try clearing one or more filters or broadening your price range to explore our full catalog.
              </p>
              <button
                onClick={clearAll}
                className="px-6 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-semibold hover:bg-[#3F1010] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {(hasMore || products.length > PAGE_SIZE || startPage > 1) && (() => {
                const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
                const rangeStart = totalCount === 0 ? 0 : (startPage - 1) * PAGE_SIZE + 1;
                const rangeEnd = Math.min(totalCount, rangeStart + products.length - 1);
                const remainingAfterEnd = Math.max(0, totalCount - rangeEnd);

                const pagePills: Array<number | '...'> = [];
                if (totalPages <= 7) {
                  for (let i = 1; i <= totalPages; i++) pagePills.push(i);
                } else {
                  pagePills.push(1);
                  if (page > 3) pagePills.push('...');
                  for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
                    pagePills.push(i);
                  }
                  if (page < totalPages - 2) pagePills.push('...');
                  pagePills.push(totalPages);
                }

                return (
                  <div className="mt-10 bg-white rounded-2xl border border-[#C89B3C]/25 p-5 sm:p-6 text-center space-y-4 shadow-xs">
                    <p className="text-xs font-medium text-[#4A362B]">
                      Showing <strong className="text-[#5B1A1A]">{products.length}</strong> of{' '}
                      <strong className="text-[#5B1A1A]">{totalCount}</strong> sacred offerings
                      {totalCount > 0 && (
                        <span>
                          {' '}
                          · Items <strong className="text-[#5B1A1A]">{rangeStart}–{rangeEnd}</strong>
                        </span>
                      )}
                      {totalPages > 1 && (
                        <span>
                          {' '}
                          · {startPage === page ? `Batch ${page} of ${totalPages}` : `Batches ${startPage}–${page} of ${totalPages}`}
                        </span>
                      )}
                    </p>
                    {totalCount > 0 && (
                      <div className="max-w-xs mx-auto h-1.5 rounded-full bg-[#EFE4D4] overflow-hidden">
                        <div
                          className="h-full bg-[#5B1A1A] transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.round((rangeEnd / totalCount) * 100))}%` }}
                        />
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      {hasMore && remainingAfterEnd > 0 && (
                        <button
                          type="button"
                          onClick={handleLoadMore}
                          disabled={loadingMore}
                          className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] disabled:opacity-60 text-white text-xs font-bold tracking-wide transition-colors cursor-pointer shadow-sm"
                        >
                          <span>
                            {loadingMore
                              ? 'Loading More Offerings...'
                              : `Load More Offerings (${Math.min(PAGE_SIZE, remainingAfterEnd)} more)`}
                          </span>
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      )}
                      {products.length < totalCount && (
                        <button
                          type="button"
                          onClick={handleShowAll}
                          disabled={loadingMore}
                          className="px-5 py-3 rounded-xl border border-[#C89B3C]/50 bg-[#F9EFE0] hover:bg-[#EFE4D4] disabled:opacity-60 text-[#5B1A1A] text-xs font-bold tracking-wide transition-colors cursor-pointer"
                        >
                          Show All ({totalCount})
                        </button>
                      )}
                      {(products.length > PAGE_SIZE || startPage > 1) && (
                        <button
                          type="button"
                          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                          className="px-5 py-3 rounded-xl border border-[#C89B3C]/45 bg-[#FDF8F0] hover:bg-[#EFE4D4] text-[#5B1A1A] text-xs font-bold tracking-wide transition-colors cursor-pointer"
                        >
                          Back to Top
                        </button>
                      )}
                    </div>

                    {totalPages > 1 && (
                      <div className="pt-3 border-t border-[#C89B3C]/15 flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleJumpBatch(page - 1)}
                          disabled={loadingMore || page <= 1}
                          className="px-3 py-1.5 rounded-lg border border-[#C89B3C]/35 text-xs font-semibold text-[#5B1A1A] hover:bg-[#F9EFE0] disabled:opacity-40 cursor-pointer"
                        >
                          Prev
                        </button>
                        {pagePills.map((pill, idx) =>
                          pill === '...' ? (
                            <span key={`el-${idx}`} className="px-1.5 text-xs text-[#6E5A4F]">
                              …
                            </span>
                          ) : (
                            <button
                              key={pill}
                              type="button"
                              onClick={() => handleJumpBatch(pill)}
                              disabled={loadingMore}
                              className={`min-w-[32px] px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                pill >= startPage && pill <= page
                                  ? 'bg-[#5B1A1A] text-white'
                                  : 'border border-[#C89B3C]/35 bg-white text-[#2A1810] hover:bg-[#F9EFE0]'
                              }`}
                            >
                              {pill}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => handleJumpBatch(page + 1)}
                          disabled={loadingMore || page >= totalPages}
                          className="px-3 py-1.5 rounded-lg border border-[#C89B3C]/35 text-xs font-semibold text-[#5B1A1A] hover:bg-[#F9EFE0] disabled:opacity-40 cursor-pointer"
                        >
                          Next
                        </button>

                        <div className="flex items-center gap-1.5 ml-2">
                          <label htmlFor="batch-jump-select" className="text-[11px] text-[#6E5A4F] font-medium">
                            Jump:
                          </label>
                          <select
                            id="batch-jump-select"
                            value={page}
                            disabled={loadingMore}
                            onChange={(e) => handleJumpBatch(Number(e.target.value))}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FDF8F0] border border-[#C89B3C]/40 text-xs font-semibold text-[#5B1A1A] focus:outline-none focus:border-[#5B1A1A]"
                          >
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((b) => {
                              const bStart = (b - 1) * PAGE_SIZE + 1;
                              const bEnd = Math.min(totalCount, b * PAGE_SIZE);
                              return (
                                <option key={b} value={b}>
                                  Batch {b} ({bStart}–{bEnd})
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#2A1810]/55" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 w-80 max-w-full bg-[#FDF8F0] h-full overflow-y-auto p-5">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full bg-white border border-[#C89B3C]/30 text-[#5B1A1A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
