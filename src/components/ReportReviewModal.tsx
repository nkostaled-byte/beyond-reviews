import { useEffect, useState } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { motion } from 'motion/react';

interface ReportReviewModalProps {
  reviewTitle: string;
  businessName: string;
  onConfirmReport: (reason: string, details: string) => void;
  onClose: () => void;
}

const REPORT_REASONS = [
  'Spam or promotional content',
  'Abusive, defamatory, or hateful language',
  'Personal or private contact information shared',
  'Suspected conflict of interest',
  'Incorrect business listed',
];

export function ReportReviewModal({
  reviewTitle,
  businessName,
  onConfirmReport,
  onClose,
}: ReportReviewModalProps) {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmReport(selectedReason, details.trim());
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151B18]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-review-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[500px] bg-white border border-[#E5E2DA] rounded-2xl shadow-[0_24px_60px_-20px_rgba(21,27,24,0.28)] overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#EFECE5] flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#48534D]">
            <Flag className="w-3.5 h-3.5 text-[#0D4F3C]" aria-hidden="true" />
            Report review
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report review modal"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#48534D] hover:text-[#151B18] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="py-3 text-center">
              <CheckCircle2
                className="w-8 h-8 text-[#0D4F3C] mx-auto"
                strokeWidth={1.75}
              />
              <h2
                id="report-review-title"
                className="mt-4 font-display text-2xl font-semibold text-[#151B18]"
              >
                Report recorded in preview
              </h2>
              <p className="mt-2 text-sm text-[#48534D] leading-relaxed">
                Thank you for helping keep Beyond Reviews constructive. In a live
                production environment, our moderation team reviews flagged
                entries against community guidelines.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h2
                  id="report-review-title"
                  className="font-display text-xl font-semibold text-[#151B18]"
                >
                  Flag this review for moderation
                </h2>
                <p className="mt-1.5 text-xs text-[#6C7771] leading-relaxed">
                  Review on <strong className="text-[#151B18]">{businessName}</strong>:{' '}
                  &ldquo;{reviewTitle}&rdquo;
                </p>
              </div>

              <fieldset className="space-y-2 pt-1">
                <legend className="text-xs font-medium text-[#48534D] mb-2">
                  Select a reason
                </legend>
                {REPORT_REASONS.map((reason) => (
                  <label
                    key={reason}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                      selectedReason === reason
                        ? 'bg-[#EDF4F1]/65 border-[#0D4F3C]/45 text-[#151B18]'
                        : 'bg-[#FAF9F6] border-[#E5E2DA] text-[#48534D] hover:bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="report-reason"
                      value={reason}
                      checked={selectedReason === reason}
                      onChange={() => setSelectedReason(reason)}
                      className="mt-0.5 accent-[#0D4F3C]"
                    />
                    <span>{reason}</span>
                  </label>
                ))}
              </fieldset>

              <div>
                <label
                  htmlFor="report-details"
                  className="block text-xs font-medium text-[#48534D] mb-1.5"
                >
                  Additional context (optional)
                </label>
                <textarea
                  id="report-details"
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Share any relevant details for our moderation review..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:bg-white focus:border-[#0D4F3C] focus:outline-none resize-y"
                />
              </div>

              <div className="pt-2 border-t border-[#EFECE5] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-[#48534D] hover:text-[#151B18] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
                >
                  Submit report
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
