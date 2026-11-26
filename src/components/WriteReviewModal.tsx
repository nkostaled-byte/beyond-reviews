import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { Business, CategoryId, Province, Review } from '../types';
import { CATEGORIES, PROVINCES, slugify } from '../data/demoData';
import { InteractiveRatingPicker } from './RatingStars';

interface WriteReviewModalProps {
  businesses: Business[];
  preselectedBusinessId?: string | null;
  onClose: () => void;
  onSubmitReview: (payload: {
    review: Review;
    newBusiness?: Business;
  }) => void;
}

const PROVINCE_CODE_MAP: Record<Exclude<Province, 'All Provinces'>, string> = {
  Gauteng: 'GP',
  'Western Cape': 'WC',
  'KwaZulu-Natal': 'KZN',
  'Eastern Cape': 'EC',
  'Free State': 'FS',
};

export function WriteReviewModal({
  businesses,
  preselectedBusinessId,
  onClose,
  onSubmitReview,
}: WriteReviewModalProps) {
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>(
    preselectedBusinessId || businesses[0]?.id || 'new'
  );
  const [customBusinessName, setCustomBusinessName] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [customProvince, setCustomProvince] =
    useState<Exclude<Province, 'All Provinces'>>('Gauteng');
  const [customCategory, setCustomCategory] =
    useState<Exclude<CategoryId, 'all'>>('home-services');

  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerCity, setReviewerCity] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const isNewBusiness = selectedBusinessId === 'new';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.');
      return;
    }

    if (isNewBusiness && (!customBusinessName.trim() || !customCity.trim())) {
      setError('Please enter the business name and South African city.');
      return;
    }

    if (title.trim().length < 5) {
      setError('Please add a brief headline (at least 5 characters).');
      return;
    }

    if (body.trim().length < 20) {
      setError('Please share a few details about your experience (at least 20 characters).');
      return;
    }

    if (!reviewerName.trim()) {
      setError('Please enter a display name (for example, Sipho M.).');
      return;
    }

    let targetBusiness = businesses.find((b) => b.id === selectedBusinessId);
    let createdBusiness: Business | undefined;

    if (isNewBusiness) {
      const cleanName = customBusinessName.trim();
      const baseSlug = slugify(cleanName) || 'south-african-business';
      const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
      const words = cleanName.split(/\s+/).filter(Boolean);
      const monogram =
        words.length >= 2
          ? `${words[0][0]}${words[1][0]}`.toUpperCase()
          : cleanName.slice(0, 2).toUpperCase();
      const catInfo =
        CATEGORIES.find((c) => c.id === customCategory) || CATEGORIES[0];
      const provCode = PROVINCE_CODE_MAP[customProvince];

      createdBusiness = {
        id: uniqueSlug,
        slug: uniqueSlug,
        name: cleanName,
        monogram,
        monogramBg: '#E8EFEA',
        monogramText: '#0D4F3C',
        categoryId: catInfo.id,
        categoryName: catInfo.name,
        profileStatus: 'unclaimed-demo',
        services: [catInfo.name, customCity.trim()],
        city: customCity.trim(),
        province: customProvince,
        provinceCode: provCode,
        address: `${customCity.trim()}, ${customProvince} · Community-added demo service area`,
        contactPhone: '+27 (0)00 000 0000 (demo)',
        contactEmail: `info@${baseSlug.slice(0, 18)}.example.co.za`,
        operatingHours: 'Hours not yet added (demo)',
        establishedYear: 2026,
        domain: `${baseSlug.slice(0, 18)}.example.co.za`,
        summary: `Community-added South African demo business in ${customCity.trim()}, ${customProvince}.`,
        aboutLong: `${cleanName} was added during this interactive demo session as a sample South African business operating in ${customCity.trim()}, ${customProvince}.`,
        typicalSpendZar: 'Varies by service',
        responseNote: 'Unclaimed sample profile',
        baseRating: 0,
        baseReviewCount: 0,
        baseDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        isDemo: true,
      };
      targetBusiness = createdBusiness;
    }

    if (!targetBusiness) return;

    const paragraphs = body
      .trim()
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const reviewSlug = `${slugify(targetBusiness.name).slice(0, 24)}-${slugify(title).slice(0, 32)}-${Date.now().toString().slice(-4)}`;

    const newReview: Review = {
      id: `rev-user-${Date.now()}`,
      slug: reviewSlug,
      businessId: targetBusiness.id,
      businessSlug: targetBusiness.slug,
      businessName: targetBusiness.name,
      businessCity: `${targetBusiness.city}, ${targetBusiness.provinceCode}`,
      reviewerName: reviewerName.trim(),
      reviewerCity:
        reviewerCity.trim() || `${targetBusiness.city}, ${targetBusiness.provinceCode}`,
      reviewerReviewCount: 1,
      reviewerMemberSince: '2026',
      rating,
      title: title.trim(),
      body: paragraphs[0] || body.trim(),
      fullContent: paragraphs.length > 0 ? paragraphs : [body.trim()],
      reviewDate: '26 Nov 2026',
      publishedAtIso: new Date().toISOString(),
      experienceDate: 'November 2026',
      helpfulCount: 0,
      isUserSubmitted: true,
    };

    onSubmitReview({ review: newReview, newBusiness: createdBusiness });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#151B18]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-review-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[600px] max-h-[90vh] bg-white border border-[#E5E2DA] rounded-2xl shadow-[0_24px_60px_-20px_rgba(21,27,24,0.28)] overflow-y-auto"
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#EFECE5] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2
              id="write-review-title"
              className="font-display text-xl font-semibold text-[#151B18]"
            >
              Write a review
            </h2>
            <p className="text-xs text-[#6C7771] mt-0.5">
              Demo submission · Updates the directory preview immediately
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close write review dialog"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#48534D] hover:text-[#151B18] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
          {/* Business Picker */}
          <div>
            <label
              htmlFor="review-business"
              className="block text-xs font-medium text-[#48534D] mb-1.5"
            >
              Which South African business are you reviewing?
            </label>
            <select
              id="review-business"
              value={selectedBusinessId}
              onChange={(e) => setSelectedBusinessId(e.target.value)}
              className="br-select w-full h-11 pl-3 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
            >
              {businesses.map((biz) => (
                <option key={biz.id} value={biz.id}>
                  {biz.name} ({biz.city}, {biz.provinceCode})
                </option>
              ))}
              <option value="new">+ Add another South African business</option>
            </select>
          </div>

          {isNewBusiness && (
            <div className="p-4 bg-[#FAF9F6] border border-[#E5E2DA] rounded-xl space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-biz-name"
                    className="block text-xs font-medium text-[#48534D] mb-1"
                  >
                    Business name
                  </label>
                  <input
                    id="new-biz-name"
                    type="text"
                    value={customBusinessName}
                    onChange={(e) => setCustomBusinessName(e.target.value)}
                    placeholder="e.g. Franschhoek Plumbing Co."
                    className="w-full h-10 px-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] focus:border-[#0D4F3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-biz-city"
                    className="block text-xs font-medium text-[#48534D] mb-1"
                  >
                    City or suburb
                  </label>
                  <input
                    id="new-biz-city"
                    type="text"
                    value={customCity}
                    onChange={(e) => setCustomCity(e.target.value)}
                    placeholder="e.g. Paarl"
                    className="w-full h-10 px-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] focus:border-[#0D4F3C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-biz-province"
                    className="block text-xs font-medium text-[#48534D] mb-1"
                  >
                    Province
                  </label>
                  <select
                    id="new-biz-province"
                    value={customProvince}
                    onChange={(e) =>
                      setCustomProvince(
                        e.target.value as Exclude<Province, 'All Provinces'>
                      )
                    }
                    className="br-select w-full h-10 pl-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] focus:border-[#0D4F3C] focus:outline-none"
                  >
                    {PROVINCES.filter((p) => p !== 'All Provinces').map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="new-biz-category"
                    className="block text-xs font-medium text-[#48534D] mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="new-biz-category"
                    value={customCategory}
                    onChange={(e) =>
                      setCustomCategory(
                        e.target.value as Exclude<CategoryId, 'all'>
                      )
                    }
                    className="br-select w-full h-10 pl-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] focus:border-[#0D4F3C] focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Star Rating Picker */}
          <div>
            <span className="block text-xs font-medium text-[#48534D] mb-2">
              Overall rating
            </span>
            <InteractiveRatingPicker value={rating} onChange={setRating} />
          </div>

          {/* Review Title */}
          <div>
            <label
              htmlFor="review-title"
              className="block text-xs font-medium text-[#48534D] mb-1.5"
            >
              Review headline
            </label>
            <input
              id="review-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarise your experience in one clear sentence"
              className="w-full h-11 px-3.5 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
            />
          </div>

          {/* Review Body */}
          <div>
            <label
              htmlFor="review-body"
              className="block text-xs font-medium text-[#48534D] mb-1.5"
            >
              Tell others what happened
            </label>
            <textarea
              id="review-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What went well or what could be improved? Mention turnaround time, communication, or approximate ZAR value if helpful."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:bg-white focus:border-[#0D4F3C] focus:outline-none resize-y"
            />
          </div>

          {/* Reviewer Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reviewer-name"
                className="block text-xs font-medium text-[#48534D] mb-1.5"
              >
                Your display name
              </label>
              <input
                id="reviewer-name"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. Kagiso T."
                className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reviewer-city"
                className="block text-xs font-medium text-[#48534D] mb-1.5"
              >
                Your city or suburb (optional)
              </label>
              <input
                id="reviewer-city"
                type="text"
                value={reviewerCity}
                onChange={(e) => setReviewerCity(e.target.value)}
                placeholder="e.g. Rosebank, Johannesburg"
                className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#B0362F]">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-[#EFECE5] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[#48534D] hover:text-[#151B18] rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors whitespace-nowrap"
            >
              Publish Demo Review
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
