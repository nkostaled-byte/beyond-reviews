import { useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WriteReviewModal } from './components/WriteReviewModal';
import { AuthModal } from './components/AuthModal';
import { InfoModal } from './components/InfoModal';
import { HomePage } from './pages/HomePage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { BusinessProfilePage } from './pages/BusinessProfilePage';
import { ReviewDetailPage } from './pages/ReviewDetailPage';

function ScrollToTopOnRouteChange() {
  const { pathname, hash, state } = useLocation();

  useEffect(() => {
    const navState = state as
      | { scrollToId?: string; focusSearch?: boolean }
      | null;
    if (hash || navState?.scrollToId || navState?.focusSearch) {
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash, state]);

  return null;
}

function AppShell() {
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const {
    businesses,
    setSelectedCategory,
    openWriteReview,
    openAuthModal,
    openInfoModal,
    writeReviewOpen,
    writeReviewPreselectId,
    closeWriteReview,
    submitReview,
    authModalMode,
    closeAuthModal,
    infoModalTopic,
    closeInfoModal,
    toastNotice,
    dismissToast,
  } = usePlatform();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#151B18]">
      <ScrollToTopOnRouteChange />

      <Header
        onOpenWriteReview={() => openWriteReview()}
        onOpenAuth={openAuthModal}
      />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={<HomePage searchInputRef={searchInputRef} />}
          />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route
            path="/business/:businessSlug"
            element={<BusinessProfilePage />}
          />
          <Route path="/review/:reviewSlug" element={<ReviewDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer
        onSelectCategory={setSelectedCategory}
        onOpenWriteReview={() => openWriteReview()}
        onOpenInfoModal={openInfoModal}
      />

      {/* Global Write Review Composer */}
      {writeReviewOpen && (
        <WriteReviewModal
          businesses={businesses}
          preselectedBusinessId={writeReviewPreselectId}
          onClose={closeWriteReview}
          onSubmitReview={submitReview}
        />
      )}

      {/* Global Log In / Sign Up Modal */}
      {authModalMode && (
        <AuthModal initialMode={authModalMode} onClose={closeAuthModal} />
      )}

      {/* Global Footer Information / Policy Modal */}
      {infoModalTopic && (
        <InfoModal topic={infoModalTopic} onClose={closeInfoModal} />
      )}

      {/* Confirmation Banner After Publishing Demo Review */}
      {toastNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md bg-[#151B18] text-[#FAF9F6] rounded-xl px-4 py-3.5 shadow-[0_16px_40px_-12px_rgba(21,27,24,0.38)] flex items-start gap-3"
        >
          <CheckCircle2
            className="w-5 h-5 text-[#6FD0A8] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="text-sm leading-snug">
            <p>{toastNotice.message}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-medium text-[#A4E4C8]">
              {toastNotice.reviewSlug && (
                <Link
                  to={`/review/${toastNotice.reviewSlug}`}
                  onClick={dismissToast}
                  className="hover:underline underline-offset-4"
                >
                  Open review page
                </Link>
              )}
              {toastNotice.businessSlug && (
                <Link
                  to={`/business/${toastNotice.businessSlug}`}
                  onClick={dismissToast}
                  className="hover:underline underline-offset-4"
                >
                  View business profile
                </Link>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-[#9FA8A3] hover:text-white p-1 -mr-1 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PlatformProvider>
        <AppShell />
      </PlatformProvider>
    </BrowserRouter>
  );
}
