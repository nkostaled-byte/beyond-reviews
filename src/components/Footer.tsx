import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CategoryId, InfoModalTopic } from '../types';
import { CATEGORIES } from '../data/demoData';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onSelectCategory: (categoryId: CategoryId) => void;
  onOpenWriteReview: () => void;
  onOpenInfoModal: (topic: InfoModalTopic) => void;
}

const SOCIAL_LINKS = [
  {
    name: 'LinkedIn',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: 'X',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-4 h-4" aria-hidden="true">
        <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
        <circle cx="12" cy="12" r="4.25" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
        <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13c-.29-.04-1.3-.13-2.48-.13-2.45 0-4.13 1.5-4.13 4.24V9.6H7.4v3.2h2.78V21h3.32z" />
      </svg>
    ),
  },
];

export function Footer({
  onSelectCategory,
  onOpenWriteReview,
  onOpenInfoModal,
}: FooterProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const navigateToSection = (sectionId: string) => {
    if (location.pathname === '/') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/', { state: { scrollToId: sectionId } });
    }
  };

  return (
    <footer className="bg-[#FAF9F6] pt-14 pb-12 border-t border-[#E5E2DA]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E5E2DA]">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link
              to="/"
              onClick={() => {
                if (location.pathname === '/') {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="inline-flex items-center gap-2.5 text-[18px] font-bold tracking-[-0.025em] text-[#151B18] font-display"
            >
              <BrandMark className="w-7 h-7" />
              <span>Beyond Reviews</span>
            </Link>
            <p className="mt-4 text-sm leading-[1.65] text-[#48534D] max-w-[36ch]">
              South Africa&rsquo;s business review and customer intelligence
              platform. Clear ratings, balanced reviews, and transparent
              responses.
            </p>

            {/* Social Links */}
            <div className="mt-5 flex items-center gap-2" aria-label="Social links">
              {SOCIAL_LINKS.map((social) => (
                <button
                  key={social.name}
                  type="button"
                  onClick={() => onOpenInfoModal('contact')}
                  aria-label={`Beyond Reviews on ${social.name}`}
                  className="w-9 h-9 rounded-lg border border-[#E5E2DA] bg-white text-[#48534D] hover:text-[#0D4F3C] hover:border-[#0D4F3C]/45 inline-flex items-center justify-center transition-colors"
                >
                  {social.svg}
                </button>
              ))}
            </div>
          </div>

          {/* Company Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#151B18] mb-3.5">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[#48534D]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('about')}
                  className="hover:text-[#0D4F3C] transition-colors text-left"
                >
                  About Beyond Reviews
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('how-reviews-work')}
                  className="hover:text-[#0D4F3C] transition-colors text-left"
                >
                  How reviews work
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateToSection('for-businesses')}
                  className="hover:text-[#0D4F3C] transition-colors text-left"
                >
                  Business solutions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('contact')}
                  className="hover:text-[#0D4F3C] transition-colors text-left"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Explore Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#151B18] mb-3.5">
              Popular categories
            </h3>
            <ul className="space-y-2.5 text-sm text-[#48534D]">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      navigateToSection('featured-businesses');
                    }}
                    className="hover:text-[#0D4F3C] transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenWriteReview}
                  className="font-medium text-[#0D4F3C] hover:underline underline-offset-4 text-left"
                >
                  Write a review
                </button>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold text-[#151B18] mb-3.5">
              Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-[#48534D]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('privacy')}
                  className="hover:text-[#0D4F3C] transition-colors text-left"
                >
                  Privacy policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('terms')}
                  className="hover:text-[#0D4F3C] transition-colors text-left"
                >
                  Terms of service
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Honest Demo Notice */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6C7771]">
          <p>© {new Date().getFullYear()} Beyond Reviews · South Africa</p>
          <p>
            Demo preview · Fictional South African businesses &amp; sample reviews
          </p>
        </div>
      </div>
    </footer>
  );
}
