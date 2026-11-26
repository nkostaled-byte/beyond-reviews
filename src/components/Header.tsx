import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, PenLine, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  onOpenWriteReview: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export function Header({
  onOpenWriteReview,
  onOpenAuth,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMobile = () => setMobileMenuOpen(false);

  const navigateToHomeSection = (sectionId: string) => {
    closeMobile();
    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollToId: sectionId } });
    }
  };

  const handleSearchClick = () => {
    closeMobile();
    navigate('/search');
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b transition-shadow duration-200 ${
        isScrolled
          ? 'border-[#DFDCD3] shadow-[0_6px_24px_-16px_rgba(21,27,24,0.16)]'
          : 'border-[#E8E5DD]'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => {
            closeMobile();
            if (location.pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="inline-flex items-center gap-2.5 text-[18px] font-bold tracking-[-0.025em] text-[#151B18] font-display whitespace-nowrap shrink-0 group"
        >
          <BrandMark className="w-7 h-7 shrink-0 transition-transform duration-200 group-hover:scale-[1.04]" />
          <span>Beyond Reviews</span>
        </Link>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#48534D]"
        >
          <button
            type="button"
            onClick={handleSearchClick}
            className={`py-1.5 whitespace-nowrap shrink-0 underline-offset-[6px] hover:underline decoration-[#0D4F3C]/45 transition-colors duration-150 ${
              location.pathname === '/search'
                ? 'text-[#0D4F3C] font-semibold'
                : 'hover:text-[#151B18]'
            }`}
          >
            Search businesses
          </button>
          <button
            type="button"
            onClick={() => navigateToHomeSection('categories')}
            className="py-1.5 whitespace-nowrap shrink-0 hover:text-[#151B18] underline-offset-[6px] hover:underline decoration-[#0D4F3C]/45 transition-colors duration-150"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => navigateToHomeSection('for-businesses')}
            className="py-1.5 whitespace-nowrap shrink-0 hover:text-[#151B18] underline-offset-[6px] hover:underline decoration-[#0D4F3C]/45 transition-colors duration-150"
          >
            For businesses
          </button>
          <button
            type="button"
            onClick={onOpenWriteReview}
            className="inline-flex items-center gap-1.5 py-1.5 whitespace-nowrap shrink-0 text-[#0D4F3C] hover:text-[#093B2C] underline-offset-[6px] hover:underline decoration-[#0D4F3C]/50 transition-colors duration-150"
          >
            <PenLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Write a review</span>
          </button>
        </nav>

        {/* Zone 3: Account Access & Primary CTA */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="hidden sm:inline-flex items-center px-2 py-1.5 text-sm font-medium text-[#48534D] hover:text-[#151B18] transition-colors whitespace-nowrap shrink-0"
          >
            Log in
          </button>

          <span
            className="hidden sm:block w-px h-4 bg-[#DDD9CF]"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] active:scale-[0.98] rounded-lg transition-all duration-150 whitespace-nowrap shrink-0"
          >
            Sign up
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#151B18] hover:bg-[#EFECE5] transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-[#E5E2DA] bg-[#FAF9F6] px-5 py-5 shadow-[0_18px_36px_-18px_rgba(21,27,24,0.2)]"
          >
            <nav className="flex flex-col gap-0.5" aria-label="Mobile navigation">
              <button
                type="button"
                onClick={handleSearchClick}
                className="min-h-[44px] px-3 text-left text-[15px] font-medium text-[#151B18] hover:bg-[#F0EDE6] hover:text-[#0D4F3C] rounded-lg transition-colors"
              >
                Search businesses
              </button>
              <button
                type="button"
                onClick={() => navigateToHomeSection('categories')}
                className="min-h-[44px] px-3 text-left text-[15px] font-medium text-[#151B18] hover:bg-[#F0EDE6] hover:text-[#0D4F3C] rounded-lg transition-colors"
              >
                Categories
              </button>
              <button
                type="button"
                onClick={() => navigateToHomeSection('for-businesses')}
                className="min-h-[44px] px-3 text-left text-[15px] font-medium text-[#151B18] hover:bg-[#F0EDE6] hover:text-[#0D4F3C] rounded-lg transition-colors"
              >
                For businesses
              </button>
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  onOpenWriteReview();
                }}
                className="min-h-[44px] px-3 inline-flex items-center gap-2 text-left text-[15px] font-medium text-[#0D4F3C] hover:bg-[#EDF4F1] rounded-lg transition-colors"
              >
                <PenLine className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Write a review</span>
              </button>
            </nav>

            <div className="mt-4 pt-4 border-t border-[#E5E2DA] grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  onOpenAuth('login');
                }}
                className="min-h-[44px] px-4 text-sm font-medium text-[#151B18] bg-white border border-[#D3CFC5] hover:border-[#0D4F3C] rounded-lg transition-colors whitespace-nowrap"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  onOpenAuth('signup');
                }}
                className="min-h-[44px] px-4 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors whitespace-nowrap"
              >
                Sign up
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
