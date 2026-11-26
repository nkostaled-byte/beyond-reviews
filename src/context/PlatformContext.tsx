import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  Business,
  CategoryId,
  InfoModalTopic,
  Province,
  Review,
} from '../types';
import { INITIAL_BUSINESSES, INITIAL_REVIEWS } from '../data/demoData';
import { SortOption } from '../components/DirectorySection';

export interface ComputedBusinessStats {
  rating: number;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

interface PlatformContextValue {
  businesses: Business[];
  reviews: Review[];
  searchQuery: string;
  selectedCategory: CategoryId;
  selectedProvince: Province;
  sortBy: SortOption;
  helpfulVotedIds: Set<string>;
  reportedReviewIds: Set<string>;
  setSearchQuery: (q: string) => void;
  setSelectedCategory: (cat: CategoryId) => void;
  setSelectedProvince: (prov: Province) => void;
  setSortBy: (sort: SortOption) => void;
  resetFilters: () => void;
  getComputedStats: (business: Business) => ComputedBusinessStats;
  getBusinessBySlug: (slug: string | undefined) => Business | undefined;
  getBusinessById: (id: string | undefined) => Business | undefined;
  getReviewBySlug: (slug: string | undefined) => Review | undefined;
  getReviewsForBusiness: (businessId: string) => Review[];
  getLatestReviewForBusiness: (businessId: string) => Review | undefined;
  toggleHelpful: (reviewId: string) => void;
  markReviewReported: (reviewId: string) => void;
  submitReview: (payload: { review: Review; newBusiness?: Business }) => void;
  openWriteReview: (businessId?: string) => void;
  openAuthModal: (mode: 'login' | 'signup') => void;
  openInfoModal: (topic: InfoModalTopic) => void;
  writeReviewOpen: boolean;
  writeReviewPreselectId: string | null;
  closeWriteReview: () => void;
  authModalMode: 'login' | 'signup' | null;
  closeAuthModal: () => void;
  infoModalTopic: InfoModalTopic | null;
  closeInfoModal: () => void;
  toastNotice: { message: string; businessSlug?: string; reviewSlug?: string } | null;
  dismissToast: () => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [businesses, setBusinesses] = useState<Business[]>(INITIAL_BUSINESSES);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedProvince, setSelectedProvince] =
    useState<Province>('All Provinces');
  const [sortBy, setSortBy] = useState<SortOption>('highest');

  const [helpfulVotedIds, setHelpfulVotedIds] = useState<Set<string>>(
    () => new Set()
  );
  const [reportedReviewIds, setReportedReviewIds] = useState<Set<string>>(
    () => new Set()
  );

  const [writeReviewOpen, setWriteReviewOpen] = useState(false);
  const [writeReviewPreselectId, setWriteReviewPreselectId] = useState<
    string | null
  >(null);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup' | null>(
    null
  );
  const [infoModalTopic, setInfoModalTopic] = useState<InfoModalTopic | null>(
    null
  );
  const [toastNotice, setToastNotice] = useState<{
    message: string;
    businessSlug?: string;
    reviewSlug?: string;
  } | null>(null);

  const userSubmittedByBusiness = useMemo(() => {
    const map = new Map<string, Review[]>();
    for (const review of reviews) {
      if (!review.isUserSubmitted) continue;
      const existing = map.get(review.businessId) || [];
      existing.push(review);
      map.set(review.businessId, existing);
    }
    return map;
  }, [reviews]);

  const getComputedStats = useCallback(
    (business: Business): ComputedBusinessStats => {
      const added = userSubmittedByBusiness.get(business.id) || [];
      const totalCount = business.baseReviewCount + added.length;
      if (totalCount === 0) {
        return {
          rating: 0,
          count: 0,
          distribution: { ...business.baseDistribution },
        };
      }

      const baseSum = business.baseRating * business.baseReviewCount;
      const addedSum = added.reduce((sum, r) => sum + r.rating, 0);
      const average = (baseSum + addedSum) / totalCount;

      const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
        ...business.baseDistribution,
      };
      for (const r of added) {
        const star = Math.min(5, Math.max(1, Math.round(r.rating))) as
          | 1
          | 2
          | 3
          | 4
          | 5;
        distribution[star] = (distribution[star] || 0) + 1;
      }

      return {
        rating: Number(average.toFixed(1)),
        count: totalCount,
        distribution,
      };
    },
    [userSubmittedByBusiness]
  );

  const getBusinessBySlug = useCallback(
    (slug: string | undefined) => {
      if (!slug) return undefined;
      return businesses.find((b) => b.slug === slug || b.id === slug);
    },
    [businesses]
  );

  const getBusinessById = useCallback(
    (id: string | undefined) => {
      if (!id) return undefined;
      return businesses.find((b) => b.id === id);
    },
    [businesses]
  );

  const getReviewBySlug = useCallback(
    (slug: string | undefined) => {
      if (!slug) return undefined;
      return reviews.find((r) => r.slug === slug || r.id === slug);
    },
    [reviews]
  );

  const getReviewsForBusiness = useCallback(
    (businessId: string) => reviews.filter((r) => r.businessId === businessId),
    [reviews]
  );

  const getLatestReviewForBusiness = useCallback(
    (businessId: string) => {
      const bizReviews = reviews.filter((r) => r.businessId === businessId);
      if (bizReviews.length === 0) return undefined;
      return bizReviews.reduce((latest, current) =>
        current.publishedAtIso > latest.publishedAtIso ? current : latest
      );
    },
    [reviews]
  );

  const toggleHelpful = useCallback((reviewId: string) => {
    setHelpfulVotedIds((prev) => {
      const next = new Set(prev);
      if (next.has(reviewId)) {
        next.delete(reviewId);
      } else {
        next.add(reviewId);
      }
      return next;
    });
  }, []);

  const markReviewReported = useCallback((reviewId: string) => {
    setReportedReviewIds((prev) => {
      const next = new Set(prev);
      next.add(reviewId);
      return next;
    });
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedProvince('All Provinces');
    setSortBy('highest');
  }, []);

  const openWriteReview = useCallback((businessId?: string) => {
    setWriteReviewPreselectId(businessId || null);
    setWriteReviewOpen(true);
  }, []);

  const closeWriteReview = useCallback(() => {
    setWriteReviewOpen(false);
    setWriteReviewPreselectId(null);
  }, []);

  const submitReview = useCallback(
    ({ review, newBusiness }: { review: Review; newBusiness?: Business }) => {
      if (newBusiness) {
        setBusinesses((prev) => [newBusiness, ...prev]);
      }
      setReviews((prev) => [review, ...prev]);
      setWriteReviewOpen(false);
      setWriteReviewPreselectId(null);
      setToastNotice({
        message: `Your demo review for ${review.businessName} is now live.`,
        businessSlug: review.businessSlug,
        reviewSlug: review.slug,
      });
    },
    []
  );

  const value = useMemo<PlatformContextValue>(
    () => ({
      businesses,
      reviews,
      searchQuery,
      selectedCategory,
      selectedProvince,
      sortBy,
      helpfulVotedIds,
      reportedReviewIds,
      setSearchQuery,
      setSelectedCategory,
      setSelectedProvince,
      setSortBy,
      resetFilters,
      getComputedStats,
      getBusinessBySlug,
      getBusinessById,
      getReviewBySlug,
      getReviewsForBusiness,
      getLatestReviewForBusiness,
      toggleHelpful,
      markReviewReported,
      submitReview,
      openWriteReview,
      openAuthModal: (mode) => setAuthModalMode(mode),
      openInfoModal: (topic) => setInfoModalTopic(topic),
      writeReviewOpen,
      writeReviewPreselectId,
      closeWriteReview,
      authModalMode,
      closeAuthModal: () => setAuthModalMode(null),
      infoModalTopic,
      closeInfoModal: () => setInfoModalTopic(null),
      toastNotice,
      dismissToast: () => setToastNotice(null),
    }),
    [
      businesses,
      reviews,
      searchQuery,
      selectedCategory,
      selectedProvince,
      sortBy,
      helpfulVotedIds,
      reportedReviewIds,
      resetFilters,
      getComputedStats,
      getBusinessBySlug,
      getBusinessById,
      getReviewBySlug,
      getReviewsForBusiness,
      getLatestReviewForBusiness,
      toggleHelpful,
      markReviewReported,
      submitReview,
      openWriteReview,
      writeReviewOpen,
      writeReviewPreselectId,
      closeWriteReview,
      authModalMode,
      infoModalTopic,
      toastNotice,
    ]
  );

  return (
    <PlatformContext.Provider value={value}>
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return ctx;
}
