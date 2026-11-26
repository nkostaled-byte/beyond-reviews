import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Flag,
  MapPin,
  Share2,
  ThumbsUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import { usePlatform } from '../context/PlatformContext';
import { RatingStars } from '../components/RatingStars';
import { ReportReviewModal } from '../components/ReportReviewModal';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function ReviewDetailPage() {
  const { reviewSlug } = useParams<{ reviewSlug: string }>();
  const {
    getReviewBySlug,
    getBusinessById,
    getBusinessBySlug,
    getComputedStats,
    getReviewsForBusiness,
    helpfulVotedIds,
    reportedReviewIds,
    toggleHelpful,
    markReviewReported,
    openWriteReview,
  } = usePlatform();

  const [shareCopied, setShareCopied] = useState(false);
  const [shareFallbackUrl, setShareFallbackUrl] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const review = getReviewBySlug(reviewSlug);
  const business = review
    ? getBusinessById(review.businessId) ||
      getBusinessBySlug(review.businessSlug)
    : undefined;

  if (!review || !business) {
    return (
      <section className="py-20 sm:py-28">
        <div className="max-w-[680px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs font-medium text-[#0D4F3C] mb-3">
            Review not found
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#151B18]">
            We couldn&rsquo;t find that customer review
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#48534D] leading-relaxed">
            The review link may have moved or belongs to a previous demo session.
            Explore our South African business directory to browse active sample
            reviews.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
            >
              Return to homepage
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const businessStats = getComputedStats(business);
  const isHelpful = helpfulVotedIds.has(review.id);
  const displayHelpful = review.helpfulCount + (isHelpful ? 1 : 0);
  const isReported = reportedReviewIds.has(review.id);
  const otherBusinessReviews = getReviewsForBusiness(business.id)
    .filter((r) => r.id !== review.id)
    .slice(0, 2);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setShareCopied(true);
        setShareFallbackUrl(null);
        setTimeout(() => setShareCopied(false), 2600);
        return;
      }
    } catch {
      // Fallback below if clipboard permission is unavailable
    }
    setShareFallbackUrl(url);
  };

  return (
    <div className="py-8 sm:py-12 pb-20">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
        {/* Breadcrumb Trail & Clear Return Path */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5E2DA]">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[#6C7771]"
          >
            <Link to="/" className="hover:text-[#0D4F3C] transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/business/${business.slug}`}
              className="hover:text-[#0D4F3C] transition-colors"
            >
              {business.name}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#151B18] font-medium">Review</span>
          </nav>

          <Link
            to={`/business/${business.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D4F3C] hover:text-[#093B2C] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to {business.name}</span>
          </Link>
        </div>

        {/* Main 2-Column Editorial Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Primary Editorial Review Card */}
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 bg-white border border-[#E5E2DA] rounded-2xl p-6 sm:p-9 shadow-[0_14px_38px_-26px_rgba(21,27,24,0.16)]"
          >
            {/* Reviewed Business Anchor */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EFECE5]">
              <Link
                to={`/business/${business.slug}`}
                className="group inline-flex items-center gap-3.5 min-w-0"
              >
                <span
                  className="w-11 h-11 rounded-xl ring-1 ring-inset ring-black/6 flex items-center justify-center text-sm font-semibold shrink-0"
                  style={{
                    backgroundColor: business.monogramBg,
                    color: business.monogramText,
                  }}
                  aria-hidden="true"
                >
                  {business.monogram}
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-[#6C7771]">Review of</p>
                  <p className="font-display text-lg font-semibold text-[#151B18] group-hover:text-[#0D4F3C] transition-colors truncate">
                    {business.name}
                  </p>
                </div>
              </Link>

              <span className="text-xs text-[#6C7771]">
                {review.isUserSubmitted
                  ? 'Demo submission · Added in this session'
                  : 'Sample review · Illustrative demo data'}
              </span>
            </div>

            {/* Reviewer Profile Header */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span
                  className="w-11 h-11 rounded-full bg-[#EFECE5] text-[#2F3934] text-sm font-semibold inline-flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  {getInitials(review.reviewerName)}
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-[#151B18]">
                    {review.reviewerName}
                  </p>
                  <p className="text-xs text-[#6C7771] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                      {review.reviewerCity}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {review.reviewerReviewCount}{' '}
                      {review.reviewerReviewCount === 1
                        ? 'sample review'
                        : 'sample reviews'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Joined {review.reviewerMemberSince}</span>
                  </p>
                </div>
              </div>

              <time
                dateTime={review.publishedAtIso}
                className="text-xs text-[#6C7771] tabular-nums"
              >
                Published {review.reviewDate}
              </time>
            </div>

            {/* Rating Stars */}
            <div className="mt-6">
              <RatingStars
                rating={review.rating}
                size="lg"
                showNumeric
                showDescriptor
              />
            </div>

            {/* Full Editorial Title & Unabridged Body Prose */}
            <h1
              className="mt-5 font-display font-bold text-[#151B18] tracking-[-0.025em] leading-[1.2]"
              style={{
                fontSize: 'clamp(1.55rem, 2.8vw, 2.15rem)',
                textWrap: 'balance',
              }}
            >
              {review.title}
            </h1>

            <div className="mt-5 space-y-4 text-[15.5px] sm:text-[16px] leading-[1.76] text-[#2B342F] max-w-[68ch]">
              {review.fullContent.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {/* Date of Experience Metadata Line */}
            <div className="mt-7 pt-5 border-t border-[#EFECE5] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6C7771]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Date of experience:{' '}
                <strong className="font-medium text-[#151B18]">
                  {review.experienceDate}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Not independently purchase-verified (demo preview)</span>
            </div>

            {/* Interactive Utility Bar: Helpful, Share, Report */}
            <div className="mt-6 pt-5 border-t border-[#EFECE5] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleHelpful(review.id)}
                  aria-pressed={isHelpful}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    isHelpful
                      ? 'bg-[#EDF4F1] border-[#0D4F3C]/35 text-[#0D4F3C]'
                      : 'bg-white border-[#E5E2DA] text-[#35403A] hover:border-[#0D4F3C]/45 hover:bg-[#FAF9F6]'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                  <span className="tabular-nums">
                    Helpful ({displayHelpful})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-[#E5E2DA] text-[#35403A] hover:border-[#0D4F3C]/45 hover:bg-[#FAF9F6] transition-colors"
                >
                  {shareCopied ? (
                    <>
                      <Check
                        className="w-4 h-4 text-[#0D4F3C]"
                        aria-hidden="true"
                      />
                      <span className="text-[#0D4F3C]">Link copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" aria-hidden="true" />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setReportModalOpen(true)}
                disabled={isReported}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  isReported
                    ? 'text-[#6C7771] cursor-default'
                    : 'text-[#6C7771] hover:text-[#B0362F] hover:bg-[#FAF9F6]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isReported ? 'Reported in preview' : 'Report review'}</span>
              </button>
            </div>

            {shareFallbackUrl && (
              <div className="mt-4 p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E2DA] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#48534D] break-all">
                  Shareable link: <strong className="text-[#151B18]">{shareFallbackUrl}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShareFallbackUrl(null)}
                  className="text-[#0D4F3C] font-medium hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Business Public Response Block */}
            {review.businessReply && (
              <section
                aria-label={`Public response from ${business.name}`}
                className="mt-8 pt-7 border-t border-[#E5E2DA]"
              >
                <div className="bg-[#FAF9F6] border border-[#E5E2DA] rounded-xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-base font-semibold text-[#151B18]">
                      Response from {business.name}
                    </h2>
                    <span className="text-xs text-[#6C7771] tabular-nums">
                      {review.businessReply.dateLabel}
                    </span>
                  </div>
                  <p className="mt-3 text-sm sm:text-[15px] leading-[1.7] text-[#35403A]">
                    {review.businessReply.message}
                  </p>
                  <p className="mt-3 text-xs text-[#6C7771]">
                    {review.businessReply.authorName} ·{' '}
                    {review.businessReply.authorRole}
                  </p>
                </div>
              </section>
            )}
          </motion.article>

          {/* Right Context Sidebar: Business Summary & More Reviews */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E5E2DA] rounded-2xl p-6">
              <p className="text-xs font-medium text-[#0D4F3C] mb-3">
                About this business
              </p>

              <div className="flex items-start gap-3">
                <span
                  className="w-10 h-10 rounded-xl ring-1 ring-inset ring-black/6 flex items-center justify-center text-xs font-semibold shrink-0"
                  style={{
                    backgroundColor: business.monogramBg,
                    color: business.monogramText,
                  }}
                  aria-hidden="true"
                >
                  {business.monogram}
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold text-[#151B18] leading-snug">
                    <Link
                      to={`/business/${business.slug}`}
                      className="hover:text-[#0D4F3C] transition-colors"
                    >
                      {business.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-[#6C7771] mt-0.5">
                    {business.categoryName} · {business.city},{' '}
                    {business.provinceCode}
                  </p>
                </div>
              </div>

              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#F7F6F2] flex items-center justify-between gap-2">
                <RatingStars
                  rating={businessStats.rating}
                  size="sm"
                  showNumeric
                  showDescriptor
                />
                <span className="text-xs text-[#57625C] tabular-nums">
                  {businessStats.count} reviews
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#48534D]">
                {business.summary}
              </p>

              <div className="mt-5 pt-5 border-t border-[#EFECE5] flex flex-col gap-2.5">
                <Link
                  to={`/business/${business.slug}`}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <span>View business profile</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => openWriteReview(business.id)}
                  className="w-full py-2.5 px-4 text-sm font-medium text-[#0D4F3C] bg-white border border-[#0D4F3C]/35 hover:border-[#0D4F3C] hover:bg-[#EDF4F1]/60 rounded-lg transition-colors"
                >
                  Write a review
                </button>
              </div>
            </div>

            {/* Other Sample Reviews for the Same Business */}
            {otherBusinessReviews.length > 0 && (
              <div className="bg-white border border-[#E5E2DA] rounded-2xl p-6">
                <h2 className="font-display text-base font-semibold text-[#151B18]">
                  More reviews of {business.name}
                </h2>
                <div className="mt-4 divide-y divide-[#EFECE5]">
                  {otherBusinessReviews.map((other) => (
                    <div key={other.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <RatingStars rating={other.rating} size="sm" showNumeric />
                        <span className="text-xs text-[#6C7771] tabular-nums">
                          {other.reviewDate}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-[15px] font-semibold text-[#151B18] leading-snug">
                        <Link
                          to={`/review/${other.slug}`}
                          className="hover:text-[#0D4F3C] transition-colors"
                        >
                          {other.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-[#57625C] line-clamp-2 leading-relaxed">
                        {other.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {reportModalOpen && (
        <ReportReviewModal
          reviewTitle={review.title}
          businessName={business.name}
          onConfirmReport={() => markReviewReported(review.id)}
          onClose={() => setReportModalOpen(false)}
        />
      )}
    </div>
  );
}
