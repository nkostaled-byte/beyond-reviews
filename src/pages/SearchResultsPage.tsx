import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  PenLine,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Business, CategoryId, Province } from '../types';
import { CATEGORIES, PROVINCES } from '../data/demoData';
import { usePlatform } from '../context/PlatformContext';
import { RatingStars } from '../components/RatingStars';

type SearchSortOption = 'relevance' | 'highest' | 'most-reviewed' | 'recent';

const PAGE_SIZE = 5;

const MIN_RATING_OPTIONS = [
  { value: 0, label: 'Any rating' },
  { value: 4.5, label: '4.5+ stars' },
  { value: 4.0, label: '4.0+ stars' },
  { value: 3.5, label: '3.5+ stars' },
  { value: 3.0, label: '3.0+ stars' },
];

const MIN_REVIEWS_OPTIONS = [
  { value: 0, label: 'Any review count' },
  { value: 50, label: '50+ reviews' },
  { value: 75, label: '75+ reviews' },
  { value: 100, label: '100+ reviews' },
];

function normalizeLocationParam(raw: string | null): Province {
  if (!raw) return 'All Provinces';
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'all' || trimmed === 'all provinces' || trimmed === 'south africa') {
    return 'All Provinces';
  }
  const exact = PROVINCES.find((p) => p.toLowerCase() === trimmed);
  return exact || 'All Provinces';
}

function normalizeCategoryParam(raw: string | null): CategoryId {
  if (!raw) return 'all';
  const match = CATEGORIES.find((c) => c.id === raw);
  return match ? match.id : 'all';
}

function normalizeSortParam(raw: string | null): SearchSortOption {
  if (
    raw === 'relevance' ||
    raw === 'highest' ||
    raw === 'most-reviewed' ||
    raw === 'recent'
  ) {
    return raw;
  }
  return 'relevance';
}

function matchesAndScoresBusiness(business: Business, rawQuery: string): number {
  const clean = rawQuery.trim().toLowerCase();
  if (!clean) return 1;

  const terms = clean.split(/\s+/).filter(Boolean);
  const nameLower = business.name.toLowerCase();
  const catLower = business.categoryName.toLowerCase();
  const cityLower = business.city.toLowerCase();
  const provLower = business.province.toLowerCase();
  const provCodeLower = business.provinceCode.toLowerCase();
  const summaryLower = business.summary.toLowerCase();
  const aboutLower = business.aboutLong.toLowerCase();
  const addressLower = business.address.toLowerCase();
  const servicesLower = business.services.map((s) => s.toLowerCase());

  const combined = [
    nameLower,
    catLower,
    cityLower,
    provLower,
    provCodeLower,
    summaryLower,
    aboutLower,
    addressLower,
    ...servicesLower,
  ].join(' ');

  // Require every word in a multi-word search to match at least one business attribute
  for (const term of terms) {
    if (!combined.includes(term)) {
      return 0;
    }
  }

  let score = 10;
  if (nameLower === clean) score += 120;
  else if (nameLower.startsWith(clean)) score += 80;
  else if (nameLower.includes(clean)) score += 55;

  for (const term of terms) {
    if (nameLower.includes(term)) score += 35;
    if (catLower.includes(term)) score += 25;
    if (cityLower.includes(term) || provLower.includes(term) || provCodeLower === term) {
      score += 22;
    }
    if (servicesLower.some((s) => s.includes(term))) score += 20;
    if (summaryLower.includes(term) || aboutLower.includes(term) || addressLower.includes(term)) {
      score += 10;
    }
  }

  return score;
}

interface FilterControlsProps {
  selectedCategory: CategoryId;
  selectedLocation: Province;
  minRating: number;
  minReviews: number;
  hasActiveFilters: boolean;
  onCategoryChange: (cat: CategoryId) => void;
  onLocationChange: (loc: Province) => void;
  onMinRatingChange: (val: number) => void;
  onMinReviewsChange: (val: number) => void;
  onClearAll: () => void;
}

function FilterControls({
  selectedCategory,
  selectedLocation,
  minRating,
  minReviews,
  hasActiveFilters,
  onCategoryChange,
  onLocationChange,
  onMinRatingChange,
  onMinReviewsChange,
  onClearAll,
}: FilterControlsProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#EFECE5]">
        <h2 className="font-display text-base font-semibold text-[#151B18]">
          Filter results
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-medium text-[#0D4F3C] hover:underline underline-offset-4"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold text-[#151B18] mb-2.5">
          Business category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#EDF4F1] text-[#0D4F3C] font-medium'
                : 'text-[#48534D] hover:bg-[#FAF9F6] hover:text-[#151B18]'
            }`}
          >
            All categories
          </button>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(active ? 'all' : cat.id)}
                aria-pressed={active}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-[#EDF4F1] text-[#0D4F3C] font-medium'
                    : 'text-[#48534D] hover:bg-[#FAF9F6] hover:text-[#151B18]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Location / Province Filter */}
      <div className="pt-5 border-t border-[#EFECE5]">
        <label
          htmlFor="sidebar-location-filter"
          className="block text-xs font-semibold text-[#151B18] mb-2.5"
        >
          Province
        </label>
        <select
          id="sidebar-location-filter"
          value={selectedLocation}
          onChange={(e) => onLocationChange(e.target.value as Province)}
          className="br-select w-full h-10 bg-[#FAF9F6] border border-[#D3CFC5] hover:border-[#0D4F3C] rounded-lg pl-3 text-sm text-[#151B18] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
        >
          {PROVINCES.map((prov) => (
            <option key={prov} value={prov}>
              {prov === 'All Provinces' ? 'All South Africa' : prov}
            </option>
          ))}
        </select>
      </div>

      {/* Minimum Rating Filter */}
      <div className="pt-5 border-t border-[#EFECE5]">
        <h3 className="text-xs font-semibold text-[#151B18] mb-2.5">
          Minimum rating
        </h3>
        <div className="space-y-1">
          {MIN_RATING_OPTIONS.map((opt) => {
            const active = minRating === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onMinRatingChange(opt.value)}
                aria-pressed={active}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors tabular-nums ${
                  active
                    ? 'bg-[#EDF4F1] text-[#0D4F3C] font-medium'
                    : 'text-[#48534D] hover:bg-[#FAF9F6] hover:text-[#151B18]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Number of Reviews Filter */}
      <div className="pt-5 border-t border-[#EFECE5]">
        <h3 className="text-xs font-semibold text-[#151B18] mb-2.5">
          Number of reviews
        </h3>
        <div className="space-y-1">
          {MIN_REVIEWS_OPTIONS.map((opt) => {
            const active = minReviews === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onMinReviewsChange(opt.value)}
                aria-pressed={active}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors tabular-nums ${
                  active
                    ? 'bg-[#EDF4F1] text-[#0D4F3C] font-medium'
                    : 'text-[#48534D] hover:bg-[#FAF9F6] hover:text-[#151B18]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    businesses,
    getComputedStats,
    getLatestReviewForBusiness,
    openWriteReview,
  } = usePlatform();

  // Derive URL-backed state
  const urlQuery = searchParams.get('q') || '';
  const urlLocation = normalizeLocationParam(searchParams.get('location'));
  const urlCategory = normalizeCategoryParam(searchParams.get('category'));
  const urlMinRating = Number(searchParams.get('minRating') || '0') || 0;
  const urlMinReviews = Number(searchParams.get('minReviews') || '0') || 0;
  const urlSort = normalizeSortParam(searchParams.get('sort'));
  const rawPage = Number(searchParams.get('page') || '1');
  const urlPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  // Draft search header inputs synced with URL (for Back/Forward support)
  const [draftQuery, setDraftQuery] = useState(urlQuery);
  const [draftLocation, setDraftLocation] = useState<Province>(urlLocation);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const resultsTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDraftQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setDraftLocation(urlLocation);
  }, [urlLocation]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFiltersOpen(false);
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileFiltersOpen]);

  const updateParams = (
    updates: Partial<{
      q: string;
      location: Province;
      category: CategoryId;
      minRating: number;
      minReviews: number;
      sort: SearchSortOption;
      page: number;
    }>
  ) => {
    const nextQ = updates.q !== undefined ? updates.q.trim() : urlQuery;
    const nextLocation =
      updates.location !== undefined ? updates.location : urlLocation;
    const nextCategory =
      updates.category !== undefined ? updates.category : urlCategory;
    const nextMinRating =
      updates.minRating !== undefined ? updates.minRating : urlMinRating;
    const nextMinReviews =
      updates.minReviews !== undefined ? updates.minReviews : urlMinReviews;
    const nextSort = updates.sort !== undefined ? updates.sort : urlSort;
    const nextPage = updates.page !== undefined ? updates.page : 1;

    const params = new URLSearchParams();
    if (nextQ) params.set('q', nextQ);
    if (nextLocation !== 'All Provinces') params.set('location', nextLocation);
    if (nextCategory !== 'all') params.set('category', nextCategory);
    if (nextMinRating > 0) params.set('minRating', String(nextMinRating));
    if (nextMinReviews > 0) params.set('minReviews', String(nextMinReviews));
    if (nextSort !== 'relevance') params.set('sort', nextSort);
    if (nextPage > 1) params.set('page', String(nextPage));

    setSearchParams(params);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      q: draftQuery,
      location: draftLocation,
      page: 1,
    });
  };

  const handleClearAll = () => {
    setDraftQuery('');
    setDraftLocation('All Provinces');
    setSearchParams(new URLSearchParams());
    setMobileFiltersOpen(false);
  };

  // Compute filtered + scored + sorted results from centralized data
  const matchingResults = useMemo(() => {
    const rawLocationParam = searchParams.get('location')?.trim() || '';

    const entries = businesses
      .map((business) => {
        const relevance = matchesAndScoresBusiness(business, urlQuery);
        const stats = getComputedStats(business);
        const latestReview = getLatestReviewForBusiness(business.id);
        return {
          business,
          relevance,
          stats,
          latestReview,
        };
      })
      .filter(({ business, relevance, stats }) => {
        if (urlQuery.trim() && relevance === 0) return false;

        if (urlCategory !== 'all' && business.categoryId !== urlCategory) {
          return false;
        }

        if (urlLocation !== 'All Provinces') {
          if (business.province !== urlLocation) return false;
        } else if (
          rawLocationParam &&
          rawLocationParam.toLowerCase() !== 'all' &&
          rawLocationParam.toLowerCase() !== 'all provinces' &&
          rawLocationParam.toLowerCase() !== 'south africa'
        ) {
          // Support direct city URLs like /search?location=Centurion or /search?location=Cape+Town
          const locLower = rawLocationParam.toLowerCase();
          const cityMatch =
            business.city.toLowerCase().includes(locLower) ||
            business.province.toLowerCase().includes(locLower) ||
            business.address.toLowerCase().includes(locLower);
          if (!cityMatch) return false;
        }

        if (urlMinRating > 0 && stats.rating < urlMinRating) return false;
        if (urlMinReviews > 0 && stats.count < urlMinReviews) return false;

        return true;
      });

    return [...entries].sort((a, b) => {
      if (urlSort === 'highest') {
        if (b.stats.rating !== a.stats.rating) {
          return b.stats.rating - a.stats.rating;
        }
        return b.stats.count - a.stats.count;
      }

      if (urlSort === 'most-reviewed') {
        if (b.stats.count !== a.stats.count) {
          return b.stats.count - a.stats.count;
        }
        return b.stats.rating - a.stats.rating;
      }

      if (urlSort === 'recent') {
        const isoA = a.latestReview?.publishedAtIso || '';
        const isoB = b.latestReview?.publishedAtIso || '';
        if (isoB !== isoA) return isoB.localeCompare(isoA);
        return b.stats.rating - a.stats.rating;
      }

      // Default: Relevance (weighted match score, then rating & review volume)
      if (b.relevance !== a.relevance) return b.relevance - a.relevance;
      if (b.stats.rating !== a.stats.rating) return b.stats.rating - a.stats.rating;
      return b.stats.count - a.stats.count;
    });
  }, [
    businesses,
    searchParams,
    urlQuery,
    urlCategory,
    urlLocation,
    urlMinRating,
    urlMinReviews,
    urlSort,
    getComputedStats,
    getLatestReviewForBusiness,
  ]);

  const totalMatches = matchingResults.length;
  const totalPages = Math.max(1, Math.ceil(totalMatches / PAGE_SIZE));
  const currentPage = Math.min(urlPage, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedResults = matchingResults.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const activeFilterCount =
    (urlCategory !== 'all' ? 1 : 0) +
    (urlLocation !== 'All Provinces' ? 1 : 0) +
    (urlMinRating > 0 ? 1 : 0) +
    (urlMinReviews > 0 ? 1 : 0);

  const rawLocationLabel =
    urlLocation !== 'All Provinces'
      ? urlLocation
      : searchParams.get('location')?.trim() || '';

  const activeCategoryName =
    urlCategory !== 'all'
      ? CATEGORIES.find((c) => c.id === urlCategory)?.name
      : null;

  const hasAnyCriteria = Boolean(urlQuery.trim() || rawLocationLabel || activeFilterCount > 0);

  const handlePageChange = (nextPage: number) => {
    updateParams({ page: nextPage });
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-20">
      {/* 1. Search Header Band */}
      <section className="bg-white border-b border-[#E5E2DA] pt-7 pb-8 sm:pt-9 sm:pb-10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-[#6C7771] mb-5"
          >
            <Link to="/" className="hover:text-[#0D4F3C] transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#151B18] font-medium">Search businesses</span>
          </nav>

          {/* Editable Dual-Zone Search Form */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search South African businesses"
            className="bg-[#FAF9F6] border border-[#CFCBC0] focus-within:bg-white focus-within:border-[#0D4F3C] focus-within:ring-4 focus-within:ring-[#0D4F3C]/10 rounded-2xl p-2 transition-all duration-150"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
              <div className="flex items-center flex-1 min-w-0">
                <Search
                  className="w-5 h-5 text-[#0D4F3C] ml-3 shrink-0"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={draftQuery}
                  onChange={(e) => setDraftQuery(e.target.value)}
                  placeholder="Search business name, category, service, or city..."
                  aria-label="Search query"
                  className="w-full bg-transparent px-3 py-2.5 text-[15px] text-[#151B18] placeholder:text-[#7A847E] focus:outline-none"
                />
                {draftQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftQuery('');
                      updateParams({ q: '', page: 1 });
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search text"
                    className="p-2 text-[#6C7771] hover:text-[#151B18] transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 sm:gap-0 border-t sm:border-t-0 sm:border-l border-[#E5E2DA] pt-2 sm:pt-0 sm:pl-2">
                <div className="relative flex-1 sm:flex-none flex items-center">
                  <MapPin
                    className="w-4 h-4 text-[#6C7771] ml-2.5 sm:ml-2 pointer-events-none shrink-0"
                    aria-hidden="true"
                  />
                  <select
                    value={draftLocation}
                    onChange={(e) =>
                      setDraftLocation(e.target.value as Province)
                    }
                    aria-label="Select South African province"
                    className="br-select w-full sm:w-[168px] h-11 bg-transparent pl-2 text-sm font-medium text-[#2F3934] focus:outline-none"
                  >
                    {PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov === 'All Provinces' ? 'All South Africa' : prov}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="h-11 px-6 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] active:scale-[0.98] rounded-xl transition-all whitespace-nowrap shrink-0"
                >
                  Search
                </button>
              </div>
            </div>
          </form>

          {/* Current Query & Matching Count Summary */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1
                className="font-display font-bold text-[#151B18] tracking-[-0.025em] leading-[1.15]"
                style={{
                  fontSize: 'clamp(1.6rem, 2.8vw, 2.3rem)',
                  textWrap: 'balance',
                }}
              >
                {urlQuery.trim()
                  ? `Search results for “${urlQuery.trim()}”`
                  : activeCategoryName
                  ? activeCategoryName
                  : 'Browse South African businesses'}
                {rawLocationLabel ? ` in ${rawLocationLabel}` : ''}
              </h1>

              <p className="mt-1.5 text-sm text-[#48534D] tabular-nums">
                <strong className="font-semibold text-[#151B18]">
                  {totalMatches}
                </strong>{' '}
                matching sample {totalMatches === 1 ? 'business' : 'businesses'}
                {totalMatches > 0 && (
                  <span className="text-[#6C7771]">
                    {' '}
                    · Showing {startIndex + 1}–
                    {Math.min(startIndex + PAGE_SIZE, totalMatches)} of{' '}
                    {totalMatches}
                  </span>
                )}
              </p>
            </div>

            <p className="text-xs text-[#6C7771]">
              Sample directory · Illustrative South African demo listings
            </p>
          </div>
        </div>
      </section>

      {/* Main Layout: Sidebar Filters + Results Column */}
      <div
        ref={resultsTopRef}
        className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 2. Desktop Filter Sidebar */}
          <aside
            aria-label="Search filters"
            className="hidden lg:block lg:col-span-3 bg-white border border-[#E5E2DA] rounded-2xl p-6 sticky top-24"
          >
            <FilterControls
              selectedCategory={urlCategory}
              selectedLocation={urlLocation}
              minRating={urlMinRating}
              minReviews={urlMinReviews}
              hasActiveFilters={activeFilterCount > 0}
              onCategoryChange={(category) => updateParams({ category, page: 1 })}
              onLocationChange={(location) => updateParams({ location, page: 1 })}
              onMinRatingChange={(minRating) =>
                updateParams({ minRating, page: 1 })
              }
              onMinReviewsChange={(minReviews) =>
                updateParams({ minReviews, page: 1 })
              }
              onClearAll={handleClearAll}
            />
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9">
            {/* Mobile Filter Trigger + Sort Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E5E2DA]">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 h-10 px-3.5 bg-white border border-[#D3CFC5] hover:border-[#0D4F3C] rounded-lg text-sm font-medium text-[#151B18] transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#0D4F3C]" />
                  <span>
                    Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                  </span>
                </button>

                {/* Active Filter Text Summary (Zero Pills) */}
                {hasAnyCriteria && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#48534D]">
                    {activeCategoryName && (
                      <button
                        type="button"
                        onClick={() => updateParams({ category: 'all', page: 1 })}
                        className="inline-flex items-center gap-1 hover:text-[#0D4F3C]"
                      >
                        <span>Category: {activeCategoryName}</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {urlMinRating > 0 && (
                      <button
                        type="button"
                        onClick={() => updateParams({ minRating: 0, page: 1 })}
                        className="inline-flex items-center gap-1 hover:text-[#0D4F3C] tabular-nums"
                      >
                        <span>{urlMinRating}+ stars</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    {urlMinReviews > 0 && (
                      <button
                        type="button"
                        onClick={() => updateParams({ minReviews: 0, page: 1 })}
                        className="inline-flex items-center gap-1 hover:text-[#0D4F3C] tabular-nums"
                      >
                        <span>{urlMinReviews}+ reviews</span>
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="text-[#0D4F3C] font-medium hover:underline underline-offset-4"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>

              {/* 4. Sorting Control */}
              <label className="inline-flex items-center gap-2 text-xs text-[#48534D] ml-auto">
                <span>Sort by</span>
                <select
                  value={urlSort}
                  onChange={(e) =>
                    updateParams({
                      sort: e.target.value as SearchSortOption,
                      page: 1,
                    })
                  }
                  aria-label="Sort search results"
                  className="br-select h-10 bg-white border border-[#D3CFC5] hover:border-[#0D4F3C] rounded-lg pl-3 text-sm text-[#151B18] focus:outline-none focus:border-[#0D4F3C]"
                >
                  <option value="relevance">Relevance</option>
                  <option value="highest">Highest rated</option>
                  <option value="most-reviewed">Most reviewed</option>
                  <option value="recent">Most recently reviewed</option>
                </select>
              </label>
            </div>

            {/* 6. Empty State OR 3. Business Results List */}
            {paginatedResults.length === 0 ? (
              <div className="mt-8 bg-white border border-[#E5E2DA] rounded-2xl p-8 sm:p-12 text-center">
                <p className="text-xs font-medium text-[#0D4F3C] mb-2">
                  No matching results
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#151B18]">
                  {urlQuery.trim()
                    ? `No sample businesses found for “${urlQuery.trim()}”`
                    : 'No sample businesses match your current filters'}
                </h2>
                <p className="mt-3 text-sm text-[#48534D] max-w-lg mx-auto leading-relaxed">
                  Try using a broader service keyword (such as{' '}
                  <button
                    type="button"
                    onClick={() => updateParams({ q: 'Solar', page: 1 })}
                    className="font-medium text-[#0D4F3C] hover:underline underline-offset-4"
                  >
                    Solar
                  </button>
                  ,{' '}
                  <button
                    type="button"
                    onClick={() => updateParams({ q: 'Fibre', page: 1 })}
                    className="font-medium text-[#0D4F3C] hover:underline underline-offset-4"
                  >
                    Fibre
                  </button>
                  , or{' '}
                  <button
                    type="button"
                    onClick={() => updateParams({ q: 'Dental', page: 1 })}
                    className="font-medium text-[#0D4F3C] hover:underline underline-offset-4"
                  >
                    Dental
                  </button>
                  ), switching to All South Africa, or lowering your minimum
                  rating and review filters.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
                  >
                    Clear all filters
                  </button>
                  <Link
                    to="/"
                    className="px-5 py-2.5 text-sm font-medium text-[#48534D] bg-[#FAF9F6] border border-[#D3CFC5] hover:border-[#0D4F3C] hover:text-[#151B18] rounded-lg transition-colors"
                  >
                    Back to homepage
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {paginatedResults.map(
                  ({ business, stats, latestReview }, idx) => (
                    <motion.article
                      key={business.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(idx * 0.03, 0.14),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="group bg-white border border-[#E5E2DA] hover:border-[#0D4F3C]/45 rounded-2xl p-5 sm:p-6 transition-all duration-150 hover:shadow-[0_14px_32px_-20px_rgba(21,27,24,0.16)]"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                        {/* Left Main Info */}
                        <div className="flex items-start gap-4 min-w-0 flex-1">
                          <Link
                            to={`/business/${business.slug}`}
                            aria-label={`View ${business.name}`}
                            className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl ring-1 ring-inset ring-black/6 flex items-center justify-center text-base font-semibold tracking-tight shrink-0"
                            style={{
                              backgroundColor: business.monogramBg,
                              color: business.monogramText,
                            }}
                          >
                            {business.monogram}
                          </Link>

                          <div className="min-w-0 flex-1">
                            {/* Category, Location & Honest Claimed Status */}
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6C7771]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateParams({
                                    category: business.categoryId,
                                    page: 1,
                                  })
                                }
                                className="font-medium text-[#0D4F3C] hover:underline underline-offset-4"
                              >
                                {business.categoryName}
                              </button>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin
                                  className="w-3 h-3 shrink-0"
                                  aria-hidden="true"
                                />
                                {business.city}, {business.province}
                              </span>
                              {business.profileStatus === 'claimed-demo' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Claimed profile (demo)</span>
                                </>
                              )}
                            </div>

                            {/* Business Name */}
                            <h2 className="mt-1 font-display text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] text-[#151B18] leading-snug">
                              <Link
                                to={`/business/${business.slug}`}
                                className="hover:text-[#0D4F3C] transition-colors"
                              >
                                {business.name}
                              </Link>
                            </h2>

                            {/* Rating & Clickable Review Count Row */}
                            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                              <RatingStars
                                rating={stats.rating}
                                size="md"
                                showNumeric
                                showDescriptor
                              />
                              <span
                                aria-hidden="true"
                                className="text-[#D3CFC5] hidden sm:inline"
                              >
                                |
                              </span>
                              <Link
                                to={`/business/${business.slug}#customer-reviews`}
                                className="text-xs font-medium text-[#0D4F3C] hover:underline underline-offset-4 tabular-nums"
                              >
                                {stats.count}{' '}
                                {stats.count === 1 ? 'review' : 'reviews'}
                              </Link>
                              {latestReview && (
                                <span className="text-xs text-[#6C7771] tabular-nums">
                                  · Latest review {latestReview.reviewDate}
                                </span>
                              )}
                            </div>

                            {/* Description */}
                            <p className="mt-3 text-sm leading-[1.65] text-[#414C46] max-w-[64ch]">
                              {business.summary}
                            </p>

                            {/* Services & Typical Spend Metadata */}
                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6C7771]">
                              <span>
                                {business.services.slice(0, 3).join(' · ')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                Typical spend:{' '}
                                <strong className="font-medium text-[#2F3934]">
                                  {business.typicalSpendZar}
                                </strong>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Action Column */}
                        <div className="flex sm:flex-row md:flex-col items-stretch sm:items-center md:items-stretch justify-end gap-2.5 pt-4 md:pt-0 border-t md:border-t-0 border-[#EFECE5] md:w-[190px] shrink-0">
                          <Link
                            to={`/business/${business.slug}`}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors whitespace-nowrap"
                          >
                            <span>View profile</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>

                          <button
                            type="button"
                            onClick={() => openWriteReview(business.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0D4F3C] bg-[#FAF9F6] border border-[#0D4F3C]/30 hover:border-[#0D4F3C] hover:bg-[#EDF4F1]/60 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Write a review</span>
                          </button>

                          <p className="hidden md:block text-[11px] text-[#7D8781] text-center pt-1">
                            Demo listing
                          </p>
                        </div>
                      </div>
                    </motion.article>
                  )
                )}
              </div>
            )}

            {/* 5. Accessible Pagination */}
            {totalMatches > PAGE_SIZE && (
              <nav
                aria-label="Search results pagination"
                className="mt-8 pt-6 border-t border-[#E5E2DA] flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <p className="text-xs text-[#6C7771] tabular-nums">
                  Page{' '}
                  <strong className="font-semibold text-[#151B18]">
                    {currentPage}
                  </strong>{' '}
                  of{' '}
                  <strong className="font-semibold text-[#151B18]">
                    {totalPages}
                  </strong>{' '}
                  ({totalMatches} sample results)
                </p>

                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="inline-flex items-center gap-1 h-10 px-3 rounded-lg text-sm font-medium border border-[#E5E2DA] bg-white text-[#151B18] hover:border-[#0D4F3C] disabled:opacity-40 disabled:hover:border-[#E5E2DA] disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => {
                      const isCurrent = pageNum === currentPage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => handlePageChange(pageNum)}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={`w-10 h-10 rounded-lg text-sm font-medium tabular-nums transition-colors ${
                            isCurrent
                              ? 'bg-[#0D4F3C] text-white'
                              : 'bg-white border border-[#E5E2DA] text-[#48534D] hover:border-[#0D4F3C] hover:text-[#151B18]'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                  )}

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="inline-flex items-center gap-1 h-10 px-3 rounded-lg text-sm font-medium border border-[#E5E2DA] bg-white text-[#151B18] hover:border-[#0D4F3C] disabled:opacity-40 disabled:hover:border-[#E5E2DA] disabled:cursor-not-allowed transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Slide-Over Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex justify-end bg-[#151B18]/45 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label="Filter business search results"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileFiltersOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[360px] h-full bg-white border-l border-[#E5E2DA] flex flex-col"
            >
              <div className="px-5 py-4 border-b border-[#EFECE5] flex items-center justify-between gap-3">
                <span className="font-display text-lg font-semibold text-[#151B18]">
                  Filters
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#48534D] hover:bg-[#F3F1EC]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <FilterControls
                  selectedCategory={urlCategory}
                  selectedLocation={urlLocation}
                  minRating={urlMinRating}
                  minReviews={urlMinReviews}
                  hasActiveFilters={activeFilterCount > 0}
                  onCategoryChange={(category) =>
                    updateParams({ category, page: 1 })
                  }
                  onLocationChange={(location) =>
                    updateParams({ location, page: 1 })
                  }
                  onMinRatingChange={(minRating) =>
                    updateParams({ minRating, page: 1 })
                  }
                  onMinReviewsChange={(minReviews) =>
                    updateParams({ minReviews, page: 1 })
                  }
                  onClearAll={handleClearAll}
                />
              </div>

              <div className="p-4 border-t border-[#E5E2DA] bg-[#FAF9F6] flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors tabular-nums"
                >
                  Show {totalMatches}{' '}
                  {totalMatches === 1 ? 'result' : 'results'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
