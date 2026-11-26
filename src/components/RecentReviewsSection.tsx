import { useState } from 'react';
import { ArrowRight, MessageSquareText, ThumbsUp } from 'lucide-react';
import { motion } from 'motion/react';
import { Review } from '../types';
import { RatingStars } from './RatingStars';

interface RecentReviewsSectionProps {
  reviews: Review[];
  helpfulVotedIds: Set<string>;
  onToggleHelpful: (reviewId: string) => void;
  onSelectBusiness: (businessSlug: string) => void;
  onSelectReview: (reviewSlug: string) => void;
  onOpenWriteReview: () => void;
}

type RatingFilter = 'all' | 'positive' | 'critical';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function RecentReviewsSection({
  reviews,
  helpfulVotedIds,
  onToggleHelpful,
  onSelectBusiness,
  onSelectReview,
  onOpenWriteReview,
}: RecentReviewsSectionProps) {
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('all');
  const [showAll, setShowAll] = useState(false);

  const filteredReviews = reviews.filter((review) => {
    if (ratingFilter === 'positive') return review.rating >= 4;
    if (ratingFilter === 'critical') return review.rating <= 3;
    return true;
  });

  const visibleReviews = showAll ? filteredReviews : filteredReviews.slice(0, 6);

  return (
    <section
      id="reviews"
      className="py-16 sm:py-24 bg-[#F4F2EC] border-b border-[#E5E2DA]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#0D4F3C] mb-2">
              Latest customer reviews · Illustrative demo data
            </p>
            <h2
              className="font-display font-semibold text-[#151B18] tracking-[-0.02em] leading-[1.12]"
              style={{
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                textWrap: 'balance',
              }}
            >
              What South African customers are sharing
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-[#48534D] max-w-[56ch] leading-relaxed">
              Clear, balanced perspectives on service delivery, pricing, and
              support. Click any review to read the full experience.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter reviews by rating"
            className="flex items-center gap-1 p-1 bg-[#E8E5DD] rounded-lg self-start md:self-auto shrink-0"
          >
            {(
              [
                { id: 'all', label: 'All reviews' },
                { id: 'positive', label: '4–5 stars' },
                { id: 'critical', label: '1–3 stars' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={ratingFilter === tab.id}
                onClick={() => {
                  setRatingFilter(tab.id);
                  setShowAll(false);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  ratingFilter === tab.id
                    ? 'bg-white text-[#151B18] shadow-xs'
                    : 'text-[#48534D] hover:text-[#151B18]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column Author-First Editorial Review Cards */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleReviews.map((review, idx) => {
            const isHelpful = helpfulVotedIds.has(review.id);
            const displayHelpful = review.helpfulCount + (isHelpful ? 1 : 0);

            return (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.24,
                  delay: Math.min(idx * 0.03, 0.16),
                  ease: [0.16, 1, 0.3, 1],
                }}
                onClick={() => onSelectReview(review.slug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectReview(review.slug);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Read full review: ${review.title} on ${review.businessName}`}
                className="group bg-white border border-[#E5E2DA] hover:border-[#0D4F3C]/45 rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-20px_rgba(21,27,24,0.18)] cursor-pointer text-left"
              >
                <div>
                  {/* Author Header Row */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-full bg-[#EFECE5] text-[#2F3934] text-xs font-semibold inline-flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        {getInitials(review.reviewerName)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#151B18] leading-tight truncate">
                          {review.reviewerName}
                        </p>
                        <p className="text-[11px] text-[#6C7771] truncate mt-0.5">
                          {review.reviewerCity}
                        </p>
                      </div>
                    </div>

                    <time
                      dateTime={review.publishedAtIso}
                      className="text-xs text-[#6C7771] tabular-nums shrink-0"
                    >
                      {review.reviewDate}
                    </time>
                  </div>

                  {/* Rating & Reviewed Business Anchor */}
                  <div className="mt-4 pt-4 border-t border-[#F2F0EB]">
                    <RatingStars
                      rating={review.rating}
                      size="sm"
                      showNumeric
                      showDescriptor
                    />

                    <p className="mt-2 text-xs text-[#6C7771] truncate">
                      Reviewed{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectBusiness(review.businessSlug);
                        }}
                        className="font-semibold text-[#0D4F3C] hover:underline underline-offset-4"
                      >
                        {review.businessName}
                      </button>
                    </p>
                  </div>

                  {/* Review Title & Readable Body */}
                  <h3 className="mt-3.5 font-display text-[17px] font-semibold text-[#151B18] group-hover:text-[#0D4F3C] transition-colors tracking-[-0.015em] leading-[1.32]">
                    {review.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.68] text-[#3B4640] line-clamp-4">
                    {review.body}
                  </p>
                </div>

                {/* Business Reply Cue & Quiet Footer */}
                <div className="mt-5">
                  {review.businessReply && (
                    <div className="mb-4 pt-3.5 border-t border-[#EFECE5]">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#151B18]">
                        <MessageSquareText
                          className="w-3.5 h-3.5 text-[#0D4F3C] shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          Business replied · {review.businessReply.dateLabel}
                        </span>
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-[#57625C] line-clamp-2">
                        {review.businessReply.message}
                      </p>
                    </div>
                  )}

                  <div className="pt-3.5 border-t border-[#EFECE5] flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleHelpful(review.id);
                      }}
                      aria-pressed={isHelpful}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 -ml-2 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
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

                    <span className="inline-flex items-center gap-1 font-medium text-[#0D4F3C] whitespace-nowrap shrink-0">
                      <span>Read full review</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Footer Actions: Show More + Write Review */}
        <div className="mt-10 pt-8 border-t border-[#E5E2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {filteredReviews.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-sm font-medium text-[#0D4F3C] hover:underline underline-offset-4"
              >
                {showAll
                  ? 'Show fewer reviews'
                  : `View all ${filteredReviews.length} sample reviews`}
              </button>
            )}
            <span className="text-xs text-[#6C7771]">
              Demo preview · Submitted reviews recalculate ratings live
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenWriteReview}
            className="px-4 py-2.5 text-sm font-medium text-[#0D4F3C] bg-white border border-[#0D4F3C]/35 hover:border-[#0D4F3C] hover:bg-[#EDF4F1]/60 active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Write a review
          </button>
        </div>
      </div>
    </section>
  );
}
