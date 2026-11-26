import { ArrowRight, MapPin, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { Business, CategoryId, Province } from '../types';
import { CATEGORIES, PROVINCES } from '../data/demoData';
import { RatingStars } from './RatingStars';

export type SortOption = 'highest' | 'most-reviewed' | 'alphabetical';

interface DirectorySectionProps {
  businesses: Business[];
  selectedCategory: CategoryId;
  selectedProvince: Province;
  sortBy: SortOption;
  searchQuery: string;
  onSelectCategory: (cat: CategoryId) => void;
  onSelectProvince: (prov: Province) => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onSelectBusiness: (businessSlug: string) => void;
  getComputedStats: (business: Business) => { rating: number; count: number };
}

export function DirectorySection({
  businesses,
  selectedCategory,
  selectedProvince,
  sortBy,
  searchQuery,
  onSelectCategory,
  onSelectProvince,
  onSortChange,
  onResetFilters,
  onSelectBusiness,
  getComputedStats,
}: DirectorySectionProps) {
  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedProvince !== 'All Provinces' ||
    searchQuery.trim().length > 0;

  const activeCategoryName =
    selectedCategory === 'all'
      ? null
      : CATEGORIES.find((c) => c.id === selectedCategory)?.name;

  return (
    <section
      id="featured-businesses"
      className="py-16 sm:py-24 border-b border-[#E5E2DA]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Section Heading & Bespoke Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#0D4F3C] mb-2">
              Featured businesses · Sample South African directory
            </p>
            <h2
              className="font-display font-semibold text-[#151B18] tracking-[-0.02em] leading-[1.12]"
              style={{
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                textWrap: 'balance',
              }}
            >
              {activeCategoryName
                ? `${activeCategoryName} across South Africa`
                : 'Discover businesses people talk about'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <label className="inline-flex items-center">
              <span className="sr-only">Filter by province</span>
              <select
                value={selectedProvince}
                onChange={(e) => onSelectProvince(e.target.value as Province)}
                aria-label="Filter by South African province"
                className="br-select h-10 bg-white border border-[#D3CFC5] hover:border-[#0D4F3C] rounded-lg pl-3 text-sm text-[#151B18] focus:outline-none focus:border-[#0D4F3C] transition-colors"
              >
                {PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </label>

            <label className="inline-flex items-center gap-2">
              <SlidersHorizontal
                className="w-4 h-4 text-[#6C7771] hidden sm:block"
                aria-hidden="true"
              />
              <span className="sr-only">Sort businesses</span>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort businesses"
                className="br-select h-10 bg-white border border-[#D3CFC5] hover:border-[#0D4F3C] rounded-lg pl-3 text-sm text-[#151B18] focus:outline-none focus:border-[#0D4F3C] transition-colors"
              >
                <option value="highest">Highest rated</option>
                <option value="most-reviewed">Most reviewed</option>
                <option value="alphabetical">Name (A–Z)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Filter Status Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6C7771]">
          <p className="tabular-nums">
            Showing{' '}
            <strong className="font-semibold text-[#151B18]">
              {businesses.length}
            </strong>{' '}
            sample demo {businesses.length === 1 ? 'business' : 'businesses'}
            {activeCategoryName ? ` in ${activeCategoryName}` : ''}
            {selectedProvince !== 'All Provinces' ? ` · ${selectedProvince}` : ''}
            {searchQuery.trim() ? ` · matching "${searchQuery.trim()}"` : ''}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[#0D4F3C] font-medium hover:underline underline-offset-4 whitespace-nowrap"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Business Cards Grid or Empty State */}
        {businesses.length === 0 ? (
          <div className="mt-8 bg-white border border-[#E5E2DA] rounded-2xl p-10 text-center">
            <h3 className="font-display text-xl font-semibold text-[#151B18]">
              No sample businesses match those criteria
            </h3>
            <p className="mt-2 text-sm text-[#48534D] max-w-md mx-auto">
              Reset your search or province filter to explore all sample South
              African listings across our eight categories.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 px-4 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
            >
              Show all sample businesses
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((business, idx) => {
              const stats = getComputedStats(business);
              return (
                <motion.article
                  key={business.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.24,
                    delay: Math.min(idx * 0.03, 0.18),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => onSelectBusiness(business.slug)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectBusiness(business.slug);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View business profile for ${business.name}`}
                  className="group bg-white border border-[#E5E2DA] hover:border-[#0D4F3C]/45 rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-20px_rgba(21,27,24,0.18)] cursor-pointer text-left"
                >
                  <div>
                    {/* Business Header Row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className="w-11 h-11 rounded-xl ring-1 ring-inset ring-black/6 flex items-center justify-center text-sm font-semibold tracking-tight shrink-0"
                          style={{
                            backgroundColor: business.monogramBg,
                            color: business.monogramText,
                          }}
                          aria-hidden="true"
                        >
                          {business.monogram}
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-display text-[18px] font-semibold text-[#151B18] group-hover:text-[#0D4F3C] transition-colors tracking-[-0.015em] leading-snug">
                            {business.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#6C7771] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectCategory(business.categoryId);
                              }}
                              className="hover:text-[#0D4F3C] transition-colors"
                            >
                              {business.categoryName}
                            </button>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin
                                className="w-3 h-3 shrink-0"
                                aria-hidden="true"
                              />
                              {business.city}, {business.provinceCode}
                            </span>
                          </p>
                        </div>
                      </div>

                      <span className="text-[11px] text-[#7D8781] shrink-0 pt-0.5">
                        Demo
                      </span>
                    </div>

                    {/* Recessed Borderless Rating Band */}
                    <div className="mt-5 px-3.5 py-2.5 rounded-xl bg-[#F7F6F2] flex flex-wrap items-center justify-between gap-2">
                      <RatingStars
                        rating={stats.rating}
                        size="md"
                        showNumeric
                        showDescriptor
                      />
                      <span className="text-xs font-medium text-[#57625C] tabular-nums">
                        {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
                      </span>
                    </div>

                    {/* Summary & Unboxed Service Line */}
                    <p className="mt-4 text-sm leading-[1.62] text-[#414C46] line-clamp-2">
                      {business.summary}
                    </p>

                    <p className="mt-3 text-xs text-[#6C7771] truncate">
                      {business.services.slice(0, 3).join(' · ')}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 pt-4 border-t border-[#EFECE5] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#6C7771] tabular-nums truncate">
                      Typical:{' '}
                      <strong className="font-medium text-[#2F3934]">
                        {business.typicalSpendZar}
                      </strong>
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D4F3C] group-hover:text-[#093B2C] whitespace-nowrap shrink-0">
                      <span>View business</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
