import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Clock,
  ExternalLink,
  Globe,
  Info,
  Mail,
  MapPin,
  MessageSquareText,
  PenLine,
  Phone,
  ThumbsUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePlatform } from '../context/PlatformContext';
import { getRelatedBusinesses } from '../data/demoData';
import { RatingStars } from '../components/RatingStars';

type ReviewSortOption = 'recent' | 'highest' | 'lowest';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function BusinessProfilePage() {
  const { businessSlug } = useParams<{ businessSlug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    businesses,
    getBusinessBySlug,
    getReviewsForBusiness,
    getComputedStats,
    helpfulVotedIds,
    toggleHelpful,
    openWriteReview,
  } = usePlatform();

  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [reviewSort, setReviewSort] = useState<ReviewSortOption>('recent');
  const [websiteNoticeVisible, setWebsiteNoticeVisible] = useState(false);

  const business = getBusinessBySlug(businessSlug);

  const rawReviews = useMemo(
    () => (business ? getReviewsForBusiness(business.id) : []),
    [business, getReviewsForBusiness]
  );

  const sortedFilteredReviews = useMemo(() => {
    const filtered = starFilter
      ? rawReviews.filter((r) => r.rating === starFilter)
      : rawReviews;

    return [...filtered].sort((a, b) => {
      if (reviewSort === 'highest') {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.publishedAtIso.localeCompare(a.publishedAtIso);
      }
      if (reviewSort === 'lowest') {
        if (a.rating !== b.rating) return a.rating - b.rating;
        return b.publishedAtIso.localeCompare(a.publishedAtIso);
      }
      return b.publishedAtIso.localeCompare(a.publishedAtIso);
    });
  }, [rawReviews, starFilter, reviewSort]);

  useEffect(() => {
    if (location.hash === '#customer-reviews') {
      const timer = setTimeout(() => {
        document
          .getElementById('customer-reviews')
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [location.hash, businessSlug]);

  if (!business) {
    return (
      <section className="py-20 sm:py-28">
        <div className="max-w-[680px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs font-medium text-[#0D4F3C] mb-3">
            Business profile not found
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#151B18]">
            We couldn&rsquo;t find that South African business
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#48534D] leading-relaxed">
            This profile link may not exist in our sample directory yet. Return
            to the homepage to search or browse all sample South African
            listings.
          </p>
          <div className="mt-8">
            <Link
              to="/"
              className="inline-flex px-5 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
            >
              Return to homepage
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const stats = getComputedStats(business);
  const relatedBusinesses = getRelatedBusinesses(business, businesses, 3);

  const handleCategoryClick = () => {
    navigate(`/search?category=${encodeURIComponent(business.categoryId)}`);
  };

  return (
    <div className="pb-20">
      {/* Top Business Header Band */}
      <section className="bg-white border-b border-[#E5E2DA] pt-7 pb-10 sm:pt-9 sm:pb-12">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[#6C7771] mb-7"
          >
            <Link to="/" className="hover:text-[#0D4F3C] transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={handleCategoryClick}
              className="hover:text-[#0D4F3C] transition-colors"
            >
              {business.categoryName}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#151B18] font-medium">{business.name}</span>
          </nav>

          {/* Identity + Primary CTA Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                <div
                  className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl ring-1 ring-inset ring-black/8 flex items-center justify-center text-xl font-semibold tracking-tight shrink-0"
                  style={{
                    backgroundColor: business.monogramBg,
                    color: business.monogramText,
                  }}
                  aria-hidden="true"
                >
                  {business.monogram}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6C7771]">
                    <button
                      type="button"
                      onClick={handleCategoryClick}
                      className="font-medium text-[#0D4F3C] hover:underline underline-offset-4"
                    >
                      {business.categoryName}
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>
                      {business.profileStatus === 'claimed-demo'
                        ? 'Claimed profile (demo)'
                        : 'Unclaimed profile (demo)'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Sample South African listing</span>
                  </div>

                  <h1
                    className="mt-2 font-display font-bold text-[#151B18] tracking-[-0.028em] leading-[1.12]"
                    style={{
                      fontSize: 'clamp(1.85rem, 3.4vw, 2.7rem)',
                      textWrap: 'balance',
                    }}
                  >
                    {business.name}
                  </h1>

                  <p className="mt-3 text-sm sm:text-[15.5px] leading-[1.68] text-[#48534D] max-w-[62ch]">
                    {business.summary}
                  </p>

                  {/* Location & Website Row */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] text-[#48534D]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin
                        className="w-4 h-4 text-[#6C7771] shrink-0"
                        aria-hidden="true"
                      />
                      {business.city}, {business.province}
                    </span>

                    <button
                      type="button"
                      onClick={() => setWebsiteNoticeVisible((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-[#0D4F3C] font-medium hover:underline underline-offset-4"
                    >
                      <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{business.domain}</span>
                      <ExternalLink
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {websiteNoticeVisible && (
                    <p className="mt-3 text-xs text-[#6C7771] bg-[#FAF9F6] border border-[#E5E2DA] rounded-lg px-3.5 py-2.5 max-w-[56ch]">
                      Demo domain notice: <strong>{business.domain}</strong> is a
                      placeholder address for this illustrative South African
                      demo business.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Right Header Quick Rating + Write a Review CTA */}
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch justify-between gap-4 bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl p-5 sm:p-6">
              <div>
                <p className="text-xs text-[#6C7771]">Overall sample rating</p>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold tracking-[-0.025em] text-[#151B18] tabular-nums">
                    {stats.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-[#6C7771] tabular-nums">
                    / 5.0 · {stats.count}{' '}
                    {stats.count === 1 ? 'review' : 'reviews'}
                  </span>
                </div>
                <div className="mt-2">
                  <RatingStars
                    rating={stats.rating}
                    size="md"
                    showDescriptor
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => openWriteReview(business.id)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] active:scale-[0.98] rounded-xl transition-all whitespace-nowrap"
              >
                <PenLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Write a review</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sidebar Grid */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Primary Column: Rating Overview + Customer Reviews */}
          <div className="lg:col-span-8 space-y-8">
            {/* Rating Overview & 1-to-5 Distribution */}
            <section
              aria-labelledby="rating-overview-heading"
              className="bg-white border border-[#E5E2DA] rounded-2xl p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-[#EFECE5]">
                <h2
                  id="rating-overview-heading"
                  className="font-display text-xl font-semibold text-[#151B18]"
                >
                  Rating overview
                </h2>
                <span className="text-xs text-[#6C7771]">
                  Click any bar to filter written reviews
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-5xl font-bold text-[#151B18] tabular-nums tracking-[-0.03em]">
                      {stats.rating.toFixed(1)}
                    </span>
                    <span className="text-sm text-[#6C7771] tabular-nums">
                      out of 5
                    </span>
                  </div>
                  <div className="mt-3">
                    <RatingStars
                      rating={stats.rating}
                      size="lg"
                      showDescriptor
                    />
                  </div>
                  <p className="mt-2.5 text-xs text-[#6C7771] tabular-nums">
                    Based on {stats.count} illustrative sample{' '}
                    {stats.count === 1 ? 'review' : 'reviews'}
                  </p>
                </div>

                {/* 5-star to 1-star Distribution Bars */}
                <div className="sm:col-span-7 space-y-2">
                  {([5, 4, 3, 2, 1] as const).map((star) => {
                    const count = stats.distribution[star] ?? 0;
                    const pct =
                      stats.count > 0
                        ? Math.round((count / stats.count) * 100)
                        : 0;
                    const isSelected = starFilter === star;

                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setStarFilter(isSelected ? null : star)}
                        aria-pressed={isSelected}
                        className={`w-full flex items-center gap-3 text-xs py-1.5 px-2 rounded-lg transition-colors ${
                          isSelected
                            ? 'bg-[#EDF4F1] text-[#0D4F3C]'
                            : 'hover:bg-[#FAF9F6] text-[#151B18]'
                        }`}
                      >
                        <span className="w-14 text-left font-medium tabular-nums shrink-0">
                          {star} {star === 1 ? 'star' : 'stars'}
                        </span>
                        <div className="flex-1 h-2.5 bg-[#ECEAE3] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0D4F3C] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-medium text-[#48534D] tabular-nums shrink-0">
                          {pct}%
                        </span>
                        <span className="w-9 text-right text-[#6C7771] tabular-nums shrink-0 hidden sm:inline">
                          ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Customer Reviews List + Sorting & Rating Filters */}
            <section
              id="customer-reviews"
              aria-labelledby="customer-reviews-heading"
              className="scroll-mt-24"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2
                    id="customer-reviews-heading"
                    className="font-display text-2xl font-semibold text-[#151B18]"
                  >
                    Customer reviews
                  </h2>
                  <p className="mt-1 text-xs text-[#6C7771] tabular-nums">
                    Showing {sortedFilteredReviews.length} written sample{' '}
                    {sortedFilteredReviews.length === 1 ? 'review' : 'reviews'}
                    {starFilter ? ` · Filtered to ${starFilter} stars` : ''}
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-[#48534D]">
                  <span>Sort by</span>
                  <select
                    value={reviewSort}
                    onChange={(e) =>
                      setReviewSort(e.target.value as ReviewSortOption)
                    }
                    aria-label="Sort customer reviews"
                    className="br-select h-10 bg-white border border-[#D3CFC5] hover:border-[#0D4F3C] rounded-lg pl-3 text-sm text-[#151B18] focus:outline-none focus:border-[#0D4F3C]"
                  >
                    <option value="recent">Most recent</option>
                    <option value="highest">Highest rating</option>
                    <option value="lowest">Lowest rating</option>
                  </select>
                </label>
              </div>

              {/* Interactive Star Rating Filter Row */}
              <div
                role="tablist"
                aria-label="Filter reviews by star rating"
                className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={starFilter === null}
                  onClick={() => setStarFilter(null)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    starFilter === null
                      ? 'bg-[#0D4F3C] text-white'
                      : 'bg-white border border-[#E5E2DA] text-[#48534D] hover:border-[#0D4F3C]/45 hover:text-[#151B18]'
                  }`}
                >
                  All stars
                </button>
                {[5, 4, 3, 2, 1].map((star) => {
                  const active = starFilter === star;
                  return (
                    <button
                      key={star}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStarFilter(active ? null : star)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        active
                          ? 'bg-[#0D4F3C] text-white'
                          : 'bg-white border border-[#E5E2DA] text-[#48534D] hover:border-[#0D4F3C]/45 hover:text-[#151B18]'
                      }`}
                    >
                      {star} {star === 1 ? 'star' : 'stars'}
                    </button>
                  );
                })}
              </div>

              {/* Reviews Stack */}
              {sortedFilteredReviews.length === 0 ? (
                <div className="mt-6 bg-white border border-[#E5E2DA] rounded-2xl p-8 text-center">
                  <p className="font-display text-lg font-semibold text-[#151B18]">
                    No written reviews match this rating filter yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#48534D]">
                    {starFilter
                      ? `Try viewing all stars to read other sample customer experiences for ${business.name}.`
                      : `Share the first demo review for ${business.name}.`}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    {starFilter !== null && (
                      <button
                        type="button"
                        onClick={() => setStarFilter(null)}
                        className="px-4 py-2 text-sm font-medium text-[#0D4F3C] bg-[#EDF4F1] hover:bg-[#DFEBE6] rounded-lg transition-colors"
                      >
                        Show all reviews
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openWriteReview(business.id)}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
                    >
                      Write a review
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {sortedFilteredReviews.map((review) => {
                    const isHelpful = helpfulVotedIds.has(review.id);
                    const displayHelpful =
                      review.helpfulCount + (isHelpful ? 1 : 0);

                    return (
                      <article
                        key={review.id}
                        className="bg-white border border-[#E5E2DA] hover:border-[#0D4F3C]/40 rounded-2xl p-6 transition-all duration-150 hover:shadow-[0_12px_28px_-18px_rgba(21,27,24,0.14)]"
                      >
                        {/* Reviewer Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="w-9 h-9 rounded-full bg-[#EFECE5] text-[#2F3934] text-xs font-semibold inline-flex items-center justify-center shrink-0"
                              aria-hidden="true"
                            >
                              {getInitials(review.reviewerName)}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#151B18] leading-tight">
                                {review.reviewerName}
                              </p>
                              <p className="text-xs text-[#6C7771] mt-0.5">
                                {review.reviewerCity} ·{' '}
                                {review.isUserSubmitted
                                  ? 'Demo submission'
                                  : 'Sample review'}
                              </p>
                            </div>
                          </div>

                          <time
                            dateTime={review.publishedAtIso}
                            className="text-xs text-[#6C7771] tabular-nums"
                          >
                            {review.reviewDate}
                          </time>
                        </div>

                        {/* Rating & Title */}
                        <div className="mt-4 pt-4 border-t border-[#F2F0EB]">
                          <RatingStars
                            rating={review.rating}
                            size="sm"
                            showNumeric
                            showDescriptor
                          />

                          <h3 className="mt-3 font-display text-[18px] sm:text-[19px] font-semibold tracking-[-0.015em] text-[#151B18] leading-snug">
                            <Link
                              to={`/review/${review.slug}`}
                              className="hover:text-[#0D4F3C] transition-colors"
                            >
                              {review.title}
                            </Link>
                          </h3>

                          <p className="mt-2 text-sm sm:text-[15px] leading-[1.68] text-[#3B4640]">
                            {review.body}
                          </p>
                        </div>

                        {/* Business Response Preview */}
                        {review.businessReply && (
                          <div className="mt-4 pt-4 border-t border-[#EFECE5]">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[#151B18]">
                                <MessageSquareText
                                  className="w-3.5 h-3.5 text-[#0D4F3C] shrink-0"
                                  aria-hidden="true"
                                />
                                Response from {business.name}
                              </span>
                              <span className="text-[#6C7771] tabular-nums">
                                {review.businessReply.dateLabel}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[13px] leading-relaxed text-[#48534D] line-clamp-2">
                              {review.businessReply.message}
                            </p>
                          </div>
                        )}

                        {/* Card Footer Actions */}
                        <div className="mt-5 pt-4 border-t border-[#EFECE5] flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => toggleHelpful(review.id)}
                            aria-pressed={isHelpful}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                              isHelpful
                                ? 'bg-[#EDF4F1] text-[#0D4F3C]'
                                : 'text-[#48534D] hover:bg-[#F3F1EC] hover:text-[#151B18]'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="tabular-nums">
                              Helpful ({displayHelpful})
                            </span>
                          </button>

                          <Link
                            to={`/review/${review.slug}`}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D4F3C] hover:text-[#093B2C] transition-colors whitespace-nowrap"
                          >
                            <span>Read full review</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right Sidebar: Business Information & Business Transparency */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Business Information Panel */}
            <section
              aria-labelledby="business-info-heading"
              className="bg-white border border-[#E5E2DA] rounded-2xl p-6"
            >
              <h2
                id="business-info-heading"
                className="font-display text-lg font-semibold text-[#151B18]"
              >
                Business information
              </h2>

              <p className="mt-3 text-sm leading-[1.68] text-[#48534D]">
                {business.aboutLong}
              </p>

              <dl className="mt-5 pt-5 border-t border-[#EFECE5] space-y-3.5 text-xs sm:text-[13px]">
                <div className="flex items-start gap-2.5">
                  <Building2
                    className="w-4 h-4 text-[#6C7771] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#6C7771]">Category</dt>
                    <dd className="font-medium text-[#151B18] mt-0.5">
                      {business.categoryName} · Est. {business.establishedYear}{' '}
                      (demo)
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-[#6C7771] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#6C7771]">Address &amp; service area</dt>
                    <dd className="text-[#151B18] mt-0.5 leading-relaxed">
                      {business.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone
                    className="w-4 h-4 text-[#6C7771] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#6C7771]">Phone</dt>
                    <dd className="text-[#151B18] mt-0.5 tabular-nums">
                      {business.contactPhone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail
                    className="w-4 h-4 text-[#6C7771] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#6C7771]">Email</dt>
                    <dd className="text-[#151B18] mt-0.5 break-all">
                      {business.contactEmail}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock
                    className="w-4 h-4 text-[#6C7771] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#6C7771]">Hours</dt>
                    <dd className="text-[#151B18] mt-0.5">
                      {business.operatingHours}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Globe
                    className="w-4 h-4 text-[#6C7771] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#6C7771]">Website</dt>
                    <dd className="text-[#0D4F3C] font-medium mt-0.5 break-all">
                      {business.domain}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 pt-4 border-t border-[#EFECE5] text-xs text-[#6C7771]">
                Typical spend:{' '}
                <strong className="font-medium text-[#151B18] tabular-nums">
                  {business.typicalSpendZar}
                </strong>
              </div>
            </section>

            {/* Business Transparency Panel */}
            <section
              aria-labelledby="transparency-heading"
              className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl p-6"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#0D4F3C]">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Business transparency</span>
              </div>

              <h2
                id="transparency-heading"
                className="mt-2 font-display text-lg font-semibold text-[#151B18]"
              >
                How reviews work on Beyond Reviews
              </h2>

              <ul className="mt-3.5 space-y-3 text-xs sm:text-[13px] leading-[1.65] text-[#48534D]">
                <li>
                  <strong className="font-semibold text-[#151B18]">
                    Collection:
                  </strong>{' '}
                  Anyone with a first-hand customer experience can publish a
                  review. Businesses cannot pay to hide critical feedback or
                  alter their rating score.
                </li>
                <li>
                  <strong className="font-semibold text-[#151B18]">
                    Moderation:
                  </strong>{' '}
                  Community members and businesses can report reviews that
                  breach guidelines (such as spam, abusive language, or personal
                  data exposure).
                </li>
                <li>
                  <strong className="font-semibold text-[#151B18]">
                    Display &amp; demo status:
                  </strong>{' '}
                  Reviews are displayed chronologically or by rating without
                  selective hiding. In this Phase 1 preview, listings and
                  reviews are illustrative demo data and are not independently
                  purchase-verified or fact-checked.
                </li>
              </ul>
            </section>
          </aside>
        </div>

        {/* Related Businesses Band */}
        {relatedBusinesses.length > 0 && (
          <section
            aria-labelledby="related-businesses-heading"
            className="mt-16 pt-12 border-t border-[#E5E2DA]"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#0D4F3C] mb-1.5">
                  Similar businesses · Demo directory
                </p>
                <h2
                  id="related-businesses-heading"
                  className="font-display text-2xl font-semibold text-[#151B18]"
                >
                  Related South African businesses
                </h2>
              </div>

              <Link
                to="/search"
                className="text-sm font-medium text-[#0D4F3C] hover:underline underline-offset-4"
              >
                Browse all businesses
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBusinesses.map((rel) => {
                const relStats = getComputedStats(rel);
                return (
                  <Link
                    key={rel.id}
                    to={`/business/${rel.slug}`}
                    className="group bg-white border border-[#E5E2DA] hover:border-[#0D4F3C]/45 rounded-2xl p-6 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(21,27,24,0.16)]"
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <span
                          className="w-10 h-10 rounded-xl ring-1 ring-inset ring-black/6 flex items-center justify-center text-xs font-semibold shrink-0"
                          style={{
                            backgroundColor: rel.monogramBg,
                            color: rel.monogramText,
                          }}
                          aria-hidden="true"
                        >
                          {rel.monogram}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-[17px] font-semibold text-[#151B18] group-hover:text-[#0D4F3C] transition-colors leading-snug">
                            {rel.name}
                          </h3>
                          <p className="text-xs text-[#6C7771] mt-0.5">
                            {rel.categoryName} · {rel.city}, {rel.provinceCode}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <RatingStars
                          rating={relStats.rating}
                          size="sm"
                          showNumeric
                          showDescriptor
                        />
                        <span className="text-xs text-[#6C7771] tabular-nums">
                          {relStats.count} reviews
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-[#EFECE5] flex items-center justify-between text-xs">
                      <span className="text-[#6C7771]">Demo listing</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#0D4F3C]">
                        <span>View business</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
