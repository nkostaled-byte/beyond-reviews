import { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { InfoModalTopic } from '../types';

interface InfoModalProps {
  topic: InfoModalTopic;
  onClose: () => void;
}

const INFO_CONTENT: Record<
  InfoModalTopic,
  { kicker: string; title: string; paragraphs: string[] }
> = {
  about: {
    kicker: 'About Beyond Reviews',
    title: 'Built to raise everyday trust across South Africa',
    paragraphs: [
      'Beyond Reviews is a South African business review and customer intelligence platform designed to help everyday consumers make confident spending decisions—and to help accountable businesses earn lasting trust.',
      'Phase 1 focuses on public business discovery, clear star ratings, and transparent company replies. Future phases will expand into structured customer surveys, market research, and a vetted South African mystery-shopping marketplace.',
    ],
  },
  'how-reviews-work': {
    kicker: 'Trust & Guidelines',
    title: 'How reviews work on Beyond Reviews',
    paragraphs: [
      'Every review reflects a customer experience rated on a 1-to-5 scale paired with clear language descriptors (Poor through Excellent) so scores are effortless to interpret.',
      'Businesses cannot pay to remove critical reviews or inflate scores. Instead, claimed businesses are invited to respond publicly so prospective customers see both sides of the story.',
      'Note: All listings, scores, and reviews currently visible on this homepage are clearly labeled illustrative demo data.',
    ],
  },
  contact: {
    kicker: 'Contact',
    title: 'Get in touch with the Beyond Reviews team',
    paragraphs: [
      'For general enquiries, business onboarding questions, or media requests in South Africa, reach our team at hello@beyondreviews.example.co.za.',
      'Headquarters preview office: Rosebank, Johannesburg · Regional coverage across Gauteng, Western Cape, KwaZulu-Natal, Eastern Cape, and Free State.',
    ],
  },
  privacy: {
    kicker: 'Privacy Policy',
    title: 'Respecting your privacy and POPIA principles',
    paragraphs: [
      'Beyond Reviews is designed in alignment with South Africa’s Protection of Personal Information Act (POPIA). Only essential account and review attribution details will be collected when live accounts launch.',
      'In this interactive Phase 1 preview, any demo reviews or business registration forms submitted stay strictly in your browser session and are not transmitted to external servers.',
    ],
  },
  terms: {
    kicker: 'Terms of Service',
    title: 'Fair, constructive community standards',
    paragraphs: [
      'Reviews published on Beyond Reviews must describe genuine first-hand customer experiences, remain free from defamatory or abusive language, and avoid conflicts of interest.',
      'Business owners agree to respond constructively and never incentivise or fabricate customer ratings.',
    ],
  },
};

export function InfoModal({ topic, onClose }: InfoModalProps) {
  const content = INFO_CONTENT[topic];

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151B18]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[540px] bg-white border border-[#E5E2DA] rounded-2xl shadow-[0_24px_60px_-20px_rgba(21,27,24,0.28)] overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#EFECE5] flex items-center justify-between gap-4">
          <span className="text-xs font-medium text-[#0D4F3C]">
            {content.kicker}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close information dialog"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#48534D] hover:text-[#151B18] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-7">
          <h2
            id="info-modal-title"
            className="font-display text-2xl font-semibold text-[#151B18] leading-snug"
          >
            {content.title}
          </h2>

          <div className="mt-4 space-y-3.5 text-sm leading-[1.7] text-[#48534D]">
            {content.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-[#EFECE5] flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
