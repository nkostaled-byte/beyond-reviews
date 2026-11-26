import { RefObject, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CategoryId, Province } from '../types';
import { usePlatform } from '../context/PlatformContext';
import { HeroSection } from '../components/HeroSection';
import { CategoriesSection } from '../components/CategoriesSection';
import { DirectorySection } from '../components/DirectorySection';
import { RecentReviewsSection } from '../components/RecentReviewsSection';
import { ForBusinessesSection } from '../components/ForBusinessesSection';

interface HomePageProps {
  searchInputRef: RefObject<HTMLInputElement | null>;
}

export function HomePage({ searchInputRef }: HomePageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    businesses,
    reviews,
    searchQuery,
    selectedCategory,
    selectedProvince,
    sortBy,
    helpfulVotedIds,
    setSearchQuery,
    setSelectedCategory,
    setSelectedProvince,
    setSortBy,
    resetFilters,
    getComputedStats,
    toggleHelpful,
    openWriteReview,
  } = usePlatform();

  useEffect(() => {
    const state = location.state as
      | { scrollToId?: string; focusSearch?: boolean }
      | null;

    if (state?.focusSearch) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 220);
      return () => clearTimeout(timer);
    }

    const targetId =
      state?.scrollToId ||
      (location.hash ? location.hash.replace(/^#/, '') : null);

    if (targetId) {
      const timer = setTimeout(() => {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [location.hash, location.state, searchInputRef]);

  const filteredBusinesses = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();

    const filtered = businesses.filter((business) => {
      if (
        selectedCategory !== 'all' &&
        business.categoryId !== selectedCategory
      ) {
        return false;
      }
      if (
        selectedProvince !== 'All Provinces' &&
        business.province !== selectedProvince
      ) {
        return false;
      }
      if (normalized) {
        const matches =
          business.name.toLowerCase().includes(normalized) ||
          business.city.toLowerCase().includes(normalized) ||
          business.province.toLowerCase().includes(normalized) ||
          business.categoryName.toLowerCase().includes(normalized) ||
          business.services.some((s) => s.toLowerCase().includes(normalized)) ||
          business.summary.toLowerCase().includes(normalized);
        if (!matches) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const statsA = getComputedStats(a);
      const statsB = getComputedStats(b);
      if (sortBy === 'highest') {
        if (statsB.rating !== statsA.rating) return statsB.rating - statsA.rating;
        return statsB.count - statsA.count;
      }
      if (sortBy === 'most-reviewed') {
        return statsB.count - statsA.count;
      }
      return a.name.localeCompare(b.name);
    });
  }, [
    businesses,
    searchQuery,
    selectedCategory,
    selectedProvince,
    sortBy,
    getComputedStats,
  ]);

  const handleOpenBusiness = (businessSlug: string) => {
    navigate(`/business/${businessSlug}`);
  };

  const handleOpenReview = (reviewSlug: string) => {
    navigate(`/review/${reviewSlug}`);
  };

  const handleSubmitSearch = ({
    query,
    location: loc,
    category,
  }: {
    query?: string;
    location?: Province;
    category?: CategoryId;
  }) => {
    const params = new URLSearchParams();
    if (query && query.trim()) params.set('q', query.trim());
    if (loc && loc !== 'All Provinces') params.set('location', loc);
    if (category && category !== 'all') params.set('category', category);
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : '/search');
  };

  return (
    <>
      <HeroSection
        businesses={businesses}
        spotlightReviews={reviews.slice(0, 3)}
        searchQuery={searchQuery}
        selectedProvince={selectedProvince}
        searchInputRef={searchInputRef}
        onSearchChange={setSearchQuery}
        onSubmitSearch={handleSubmitSearch}
        onSelectBusiness={handleOpenBusiness}
        onSelectReview={handleOpenReview}
        onSelectCategory={setSelectedCategory}
        onSelectProvince={setSelectedProvince}
        getComputedStats={getComputedStats}
      />

      <CategoriesSection
        businesses={businesses}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <DirectorySection
        businesses={filteredBusinesses}
        selectedCategory={selectedCategory}
        selectedProvince={selectedProvince}
        sortBy={sortBy}
        searchQuery={searchQuery}
        onSelectCategory={setSelectedCategory}
        onSelectProvince={setSelectedProvince}
        onSortChange={setSortBy}
        onResetFilters={resetFilters}
        onSelectBusiness={handleOpenBusiness}
        getComputedStats={getComputedStats}
      />

      <RecentReviewsSection
        reviews={reviews}
        helpfulVotedIds={helpfulVotedIds}
        onToggleHelpful={toggleHelpful}
        onSelectBusiness={handleOpenBusiness}
        onSelectReview={handleOpenReview}
        onOpenWriteReview={() => openWriteReview()}
      />

      <ForBusinessesSection />
    </>
  );
}
