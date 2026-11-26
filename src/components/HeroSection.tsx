import { Fragment, RefObject, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Business, CategoryId, Province, Review } from '../types';
import { CATEGORIES, EDITORIAL_IMAGES, PROVINCES } from '../data/demoData';
import { EditorialImage } from './EditorialImage';
import { RatingStars } from './RatingStars';

interface HeroSectionProps {
  businesses: Business[];
  spotlightReviews: Review[];
  searchQuery: string;
  selectedProvince: Province;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSearchChange: (query: string) => void;
  onSubmitSearch: (params: {
    query?: string;
    location?: Province;
    category?: CategoryId;
  }) => void;
  onSelectBusiness: (businessSlug: string) => void;
  onSelectReview: (reviewSlug: string) => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onSelectProvince: (province: Province) => void;
  getComputedStats: (business: Business) => { rating: number; count: number };
}

const SUGGESTED_SEARCHES = [
  { label: 'Solar panels', query: 'Solar' },
  { label: 'Car service', query: 'service' },
  { label: 'Uncapped fibre', query: 'Fibre' },
  { label: 'Cape Town', query: 'Cape Town' },
  { label: 'Insurance', query: 'Insurance' },
];

type SuggestionItem =
  | { type: 'business'; id: string; business: Business; matchedService?: string }
  | { type: 'category'; id: Exclude<CategoryId, 'all'>; name: string; description: string }
  | { type: 'province'; id: string; province: Province };

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const cleanQuery = query.trim();
  if (!cleanQuery) return <>{text}</>;
  const escaped = cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === cleanQuery.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-[#EDF4F1] text-[#0D4F3C] font-semibold rounded-[2px] px-0.5"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        )
      )}
    </>
  );
}

export function HeroSection({
  businesses,
  spotlightReviews,
  searchQuery,
  selectedProvince,
  searchInputRef,
  onSearchChange,
  onSubmitSearch,
  onSelectBusiness,
  onSelectReview,
  onSelectCategory,
  onSelectProvince,
  getComputedStats,
}: HeroSectionProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const safeSpotlightReviews =
    spotlightReviews.length > 0 ? spotlightReviews : [];
  const activeReview =
    safeSpotlightReviews[spotlightIndex % Math.max(1, safeSpotlightReviews.length)];

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const normalized = searchQuery.trim().toLowerCase();

  const suggestions = useMemo<SuggestionItem[]>(() => {
    const items: SuggestionItem[] = [];

    const provinceFiltered =
      selectedProvince === 'All Provinces'
        ? businesses
        : businesses.filter((b) => b.province === selectedProvince);

    const matchedBusinesses = normalized
      ? provinceFiltered
          .filter(
            (b) =>
              b.name.toLowerCase().includes(normalized) ||
              b.city.toLowerCase().includes(normalized) ||
              b.province.toLowerCase().includes(normalized) ||
              b.categoryName.toLowerCase().includes(normalized) ||
              b.services.some((s) => s.toLowerCase().includes(normalized)) ||
              b.summary.toLowerCase().includes(normalized)
          )
          .slice(0, 4)
      : provinceFiltered.slice(0, 3);

    for (const business of matchedBusinesses) {
      const matchedService = normalized
        ? business.services.find((s) => s.toLowerCase().includes(normalized))
        : undefined;
      items.push({
        type: 'business',
        id: business.id,
        business,
        matchedService,
      });
    }

    if (normalized) {
      const matchedCats = CATEGORIES.filter(
        (c) =>
          c.name.toLowerCase().includes(normalized) ||
          c.description.toLowerCase().includes(normalized)
      ).slice(0, 2);
      for (const cat of matchedCats) {
        items.push({
          type: 'category',
          id: cat.id,
          name: cat.name,
          description: cat.description,
        });
      }

      const matchedProvs = PROVINCES.filter(
        (p) => p !== 'All Provinces' && p.toLowerCase().includes(normalized)
      ).slice(0, 2);
      for (const prov of matchedProvs) {
        items.push({
          type: 'province',
          id: prov,
          province: prov,
        });
      }
    }

    return items;
  }, [businesses, normalized, selectedProvince]);

  const executeSuggestion = (item: SuggestionItem) => {
    setIsDropdownOpen(false);
    setActiveIndex(-1);

    if (item.type === 'business') {
      onSelectBusiness(item.business.slug);
      return;
    }
    if (item.type === 'category') {
      onSelectCategory(item.id);
      onSubmitSearch({ category: item.id, location: selectedProvince });
      return;
    }
    onSelectProvince(item.province);
    onSubmitSearch({ location: item.province });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDropdownOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      executeSuggestion(suggestions[activeIndex]);
      return;
    }
    setIsDropdownOpen(false);
    setActiveIndex(-1);
    onSubmitSearch({ query: searchQuery, location: selectedProvince });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!isDropdownOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    }
  };

  const applySuggestedQuery = (query: string) => {
    onSearchChange(query);
    setIsDropdownOpen(false);
    setActiveIndex(-1);
    onSubmitSearch({ query, location: selectedProvince });
  };

  const cycleSpotlight = (delta: number) => {
    if (safeSpotlightReviews.length <= 1) return;
    setSpotlightIndex(
      (prev) =>
        (prev + delta + safeSpotlightReviews.length) %
        safeSpotlightReviews.length
    );
  };

  return (
    <section
      id="top"
      className="pt-10 pb-16 sm:pt-16 sm:pb-24 border-b border-[#E5E2DA]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Primary Editorial Focus Column */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-[13px] font-medium text-[#0D4F3C] tracking-[-0.005em] mb-4">
              South Africa · Independent Consumer Review Platform
            </p>

            <h1
              className="font-display font-bold text-[#151B18] tracking-[-0.03em] leading-[1.08] max-w-[15ch]"
              style={{
                fontSize: 'clamp(2.4rem, 4.5vw, 3.85rem)',
                textWrap: 'balance',
              }}
            >
              Find businesses worth trusting.
            </h1>

            <p className="mt-5 text-[17px] sm:text-[19px] leading-[1.55] text-[#48534D] max-w-[44ch] font-normal">
              Real customer experiences. Better business decisions.
            </p>

            {/* Primary Dual-Zone Search Experience (Query + Province) */}
            <div ref={searchContainerRef} className="relative mt-9 max-w-[660px]">
              <form
                onSubmit={handleSubmit}
                role="search"
                aria-label="Search South African businesses, services, categories, or locations"
                className="bg-white border border-[#CCC7BB] focus-within:border-[#0D4F3C] focus-within:ring-4 focus-within:ring-[#0D4F3C]/12 rounded-2xl p-2 shadow-[0_14px_38px_-16px_rgba(21,27,24,0.18)] transition-all duration-150"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
                  {/* Search Query Input */}
                  <div className="flex items-center flex-1 min-w-0">
                    <Search
                      className="w-5 h-5 text-[#0D4F3C] ml-3 shrink-0"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onFocus={() => setIsDropdownOpen(true)}
                      onChange={(e) => {
                        onSearchChange(e.target.value);
                        setIsDropdownOpen(true);
                        setActiveIndex(-1);
                      }}
                      onKeyDown={handleKeyDown}
                      placeholder="Business name, service, category, or city..."
                      aria-label="Search businesses, services, categories, or cities"
                      aria-autocomplete="list"
                      aria-expanded={isDropdownOpen}
                      className="w-full bg-transparent px-3 py-3 text-[15px] sm:text-[15.5px] text-[#151B18] placeholder:text-[#7A847E] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          onSearchChange('');
                          setActiveIndex(-1);
                          searchInputRef.current?.focus();
                        }}
                        aria-label="Clear search query"
                        className="p-2 text-[#6C7771] hover:text-[#151B18] transition-colors shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Subtle Vertical Hairline + Province Picker */}
                  <div className="flex items-center gap-2 sm:gap-0 border-t sm:border-t-0 sm:border-l border-[#ECE9E2] pt-2 sm:pt-0 sm:pl-2">
                    <div className="relative flex-1 sm:flex-none flex items-center">
                      <MapPin
                        className="w-4 h-4 text-[#6C7771] ml-2.5 sm:ml-2 pointer-events-none shrink-0"
                        aria-hidden="true"
                      />
                      <select
                        value={selectedProvince}
                        onChange={(e) =>
                          onSelectProvince(e.target.value as Province)
                        }
                        aria-label="Filter search by South African province"
                        className="br-select w-full sm:w-[152px] h-11 bg-transparent pl-2 text-sm font-medium text-[#2F3934] focus:outline-none"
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
                      className="h-11 px-6 text-sm sm:text-[15px] font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] active:scale-[0.98] rounded-xl transition-all duration-150 whitespace-nowrap shrink-0"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </form>

              {/* Live Grouped Keyboard-Navigable Autocomplete */}
              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    role="listbox"
                    aria-label="Search suggestions"
                    className="absolute left-0 right-0 top-full mt-2 bg-white border border-[#DFDCD3] rounded-2xl shadow-[0_24px_52px_-16px_rgba(21,27,24,0.2)] z-30 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 border-b border-[#EFECE5] flex items-center justify-between text-xs text-[#6C7771]">
                      <span>
                        {normalized
                          ? 'Matching sample businesses, categories & locations'
                          : selectedProvince === 'All Provinces'
                          ? 'Featured sample listings'
                          : `Sample listings in ${selectedProvince}`}
                      </span>
                      <span className="hidden sm:inline">
                        Use ↑ ↓ and Enter
                      </span>
                    </div>

                    {suggestions.length === 0 ? (
                      <div className="px-4 py-6 text-sm text-[#48534D]">
                        No sample listings match &ldquo;{searchQuery}&rdquo;
                        {selectedProvince !== 'All Provinces'
                          ? ` in ${selectedProvince}`
                          : ''}
                        . Try searching{' '}
                        <button
                          type="button"
                          onClick={() => applySuggestedQuery('Solar')}
                          className="font-medium text-[#0D4F3C] underline underline-offset-4"
                        >
                          Solar
                        </button>{' '}
                        or{' '}
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProvince('All Provinces');
                            onSearchChange('');
                          }}
                          className="font-medium text-[#0D4F3C] underline underline-offset-4"
                        >
                          view all provinces
                        </button>
                        .
                      </div>
                    ) : (
                      <div className="divide-y divide-[#F2F0EB]">
                        {suggestions.map((item, idx) => {
                          const isHighlighted = idx === activeIndex;
                          if (item.type === 'business') {
                            const stats = getComputedStats(item.business);
                            return (
                              <button
                                key={`biz-${item.id}`}
                                type="button"
                                role="option"
                                aria-selected={isHighlighted}
                                onMouseEnter={() => setActiveIndex(idx)}
                                onClick={() => executeSuggestion(item)}
                                className={`w-full px-4 py-3 flex items-center justify-between gap-4 text-left transition-colors ${
                                  isHighlighted ? 'bg-[#F5F4EF]' : 'hover:bg-[#FAF9F6]'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0"
                                    style={{
                                      backgroundColor: item.business.monogramBg,
                                      color: item.business.monogramText,
                                    }}
                                    aria-hidden="true"
                                  >
                                    {item.business.monogram}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-semibold text-[#151B18] truncate">
                                      <HighlightMatch
                                        text={item.business.name}
                                        query={searchQuery}
                                      />
                                    </p>
                                    <p className="text-xs text-[#6C7771] truncate mt-0.5">
                                      {item.business.categoryName} ·{' '}
                                      <HighlightMatch
                                        text={item.business.city}
                                        query={searchQuery}
                                      />
                                      , {item.business.provinceCode}
                                      {item.matchedService && (
                                        <>
                                          {' '}
                                          · Service:{' '}
                                          <HighlightMatch
                                            text={item.matchedService}
                                            query={searchQuery}
                                          />
                                        </>
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="shrink-0">
                                  <RatingStars
                                    rating={stats.rating}
                                    size="sm"
                                    showNumeric
                                  />
                                </div>
                              </button>
                            );
                          }

                          if (item.type === 'category') {
                            return (
                              <button
                                key={`cat-${item.id}`}
                                type="button"
                                role="option"
                                aria-selected={isHighlighted}
                                onMouseEnter={() => setActiveIndex(idx)}
                                onClick={() => executeSuggestion(item)}
                                className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors text-xs text-[#48534D] ${
                                  isHighlighted
                                    ? 'bg-[#EDF4F1]'
                                    : 'bg-[#FAF9F6]/70 hover:bg-[#F3F1EC]'
                                }`}
                              >
                                <span className="truncate">
                                  Category:{' '}
                                  <strong className="font-semibold text-[#151B18]">
                                    <HighlightMatch
                                      text={item.name}
                                      query={searchQuery}
                                    />
                                  </strong>{' '}
                                  · {item.description}
                                </span>
                                <ArrowRight className="w-3.5 h-3.5 text-[#0D4F3C] shrink-0 ml-2" />
                              </button>
                            );
                          }

                          return (
                            <button
                              key={`prov-${item.id}`}
                              type="button"
                              role="option"
                              aria-selected={isHighlighted}
                              onMouseEnter={() => setActiveIndex(idx)}
                              onClick={() => executeSuggestion(item)}
                              className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors text-xs text-[#48534D] ${
                                isHighlighted
                                  ? 'bg-[#EDF4F1]'
                                  : 'bg-[#FAF9F6]/70 hover:bg-[#F3F1EC]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#0D4F3C]" />
                                Location:{' '}
                                <strong className="font-semibold text-[#151B18]">
                                  <HighlightMatch
                                    text={item.province}
                                    query={searchQuery}
                                  />
                                </strong>
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#0D4F3C] shrink-0 ml-2" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Clean Inline Search Suggestions */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs text-[#6C7771]">
              <span className="font-medium text-[#48534D]">Popular searches:</span>
              {SUGGESTED_SEARCHES.map((item, idx) => (
                <span key={item.label} className="inline-flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => applySuggestedQuery(item.query)}
                    className="text-[#48534D] hover:text-[#0D4F3C] underline underline-offset-4 decoration-[#D3CFC5] hover:decoration-[#0D4F3C] transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </button>
                  {idx < SUGGESTED_SEARCHES.length - 1 && (
                    <span aria-hidden="true" className="text-[#D3CFC5]">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>

            {/* Quiet Platform Scope Line */}
            <div className="mt-9 pt-6 border-t border-[#E5E2DA] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#6C7771]">
              <span>Public consumer ratings</span>
              <span aria-hidden="true" className="text-[#D3CFC5]">
                ·
              </span>
              <span>Transparent company replies</span>
              <span aria-hidden="true" className="text-[#D3CFC5]">
                ·
              </span>
              <span>Illustrative South African demo directory</span>
            </div>
          </motion.div>

          {/* Right Editorial Composition: Photography + Interactive Sample Review Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="bg-white border border-[#E5E2DA] rounded-2xl overflow-hidden shadow-[0_18px_46px_-26px_rgba(21,27,24,0.18)]">
              {/* Top Editorial Photography */}
              <div className="aspect-[16/10] bg-[#EAE7DF] overflow-hidden">
                <EditorialImage
                  src={EDITORIAL_IMAGES.heroCourtyard}
                  alt="Sunlit South African courtyard cafe with native fynbos and everyday customers"
                  fallbackTitle="Everyday South African businesses"
                  priority
                  className="w-full h-full object-cover object-center"
                />
              </div>

              {/* Integrated Interactive Sample Review Preview */}
              {activeReview && (
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-medium text-[#6C7771]">
                      Sample review preview ·{' '}
                      <span className="tabular-nums">
                        {spotlightIndex + 1} / {safeSpotlightReviews.length}
                      </span>
                    </span>

                    {safeSpotlightReviews.length > 1 && (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => cycleSpotlight(-1)}
                          aria-label="Previous sample review"
                          className="w-7 h-7 rounded-md border border-[#E5E2DA] text-[#48534D] hover:text-[#151B18] hover:border-[#0D4F3C]/50 inline-flex items-center justify-center transition-colors"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => cycleSpotlight(1)}
                          aria-label="Next sample review"
                          className="w-7 h-7 rounded-md border border-[#E5E2DA] text-[#48534D] hover:text-[#151B18] hover:border-[#0D4F3C]/50 inline-flex items-center justify-center transition-colors"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeReview.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <RatingStars
                          rating={activeReview.rating}
                          size="sm"
                          showNumeric
                          showDescriptor
                        />
                        <time className="text-xs text-[#6C7771] tabular-nums">
                          {activeReview.reviewDate}
                        </time>
                      </div>

                      <h2 className="mt-3 font-display text-[17px] font-semibold tracking-[-0.015em] text-[#151B18] leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectReview(activeReview.slug)}
                          className="text-left hover:text-[#0D4F3C] transition-colors"
                        >
                          &ldquo;{activeReview.title}&rdquo;
                        </button>
                      </h2>

                      <p className="mt-2 text-sm leading-[1.6] text-[#48534D] line-clamp-2">
                        {activeReview.body}
                      </p>

                      <div className="mt-4 pt-3.5 border-t border-[#EFECE5] flex items-center justify-between gap-3 text-xs">
                        <span className="text-[#48534D] truncate">
                          <strong className="font-medium text-[#151B18]">
                            {activeReview.reviewerName}
                          </strong>{' '}
                          on{' '}
                          <button
                            type="button"
                            onClick={() =>
                              onSelectBusiness(activeReview.businessSlug)
                            }
                            className="font-semibold text-[#0D4F3C] hover:underline underline-offset-4"
                          >
                            {activeReview.businessName}
                          </button>
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectReview(activeReview.slug)}
                          className="font-medium text-[#0D4F3C] hover:underline underline-offset-4 shrink-0"
                        >
                          Read review
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
