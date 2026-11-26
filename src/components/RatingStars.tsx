import { useState } from 'react';
import { getRatingColor, getRatingDescriptor } from '../data/demoData';

interface RatingStarsProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  showNumeric?: boolean;
  showDescriptor?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'w-[18px] h-[18px] rounded-[3px]', icon: 'w-2.5 h-2.5', gap: 'gap-[3px]' },
  md: { box: 'w-[22px] h-[22px] rounded-[4px]', icon: 'w-3 h-3', gap: 'gap-1' },
  lg: { box: 'w-[28px] h-[28px] rounded-[5px]', icon: 'w-4 h-4', gap: 'gap-1.5' },
};

function StarGlyph({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 1.8l2.38 4.82 5.32.77-3.85 3.75.91 5.3L10 13.94l-4.76 2.5.91-5.3L2.3 7.39l5.32-.77L10 1.8z" />
    </svg>
  );
}

export function RatingStars({
  rating,
  size = 'md',
  showNumeric = false,
  showDescriptor = false,
  className = '',
}: RatingStarsProps) {
  const activeColor = getRatingColor(rating);
  const descriptor = getRatingDescriptor(rating);
  const dims = SIZE_MAP[size];
  const clamped = Math.max(0, Math.min(5, rating));

  return (
    <div
      className={`inline-flex items-center gap-2 ${className}`}
      aria-label={`Rated ${clamped.toFixed(1)} out of 5 (${descriptor})`}
    >
      <div className={`inline-flex items-center ${dims.gap}`}>
        {[1, 2, 3, 4, 5].map((index) => {
          const fillFraction = Math.max(0, Math.min(1, clamped - (index - 1)));
          const isFull = fillFraction >= 0.75;
          const isHalf = !isFull && fillFraction >= 0.25;

          return (
            <span
              key={index}
              className={`relative inline-flex items-center justify-center overflow-hidden ${dims.box}`}
              style={{ backgroundColor: '#E4E2DB' }}
            >
              {isFull && (
                <span
                  className="absolute inset-0"
                  style={{ backgroundColor: activeColor }}
                />
              )}
              {isHalf && (
                <span
                  className="absolute inset-y-0 left-0 w-1/2"
                  style={{ backgroundColor: activeColor }}
                />
              )}
              <StarGlyph className={`relative z-10 text-white ${dims.icon}`} />
            </span>
          );
        })}
      </div>

      {(showNumeric || showDescriptor) && (
        <span className="inline-flex items-baseline gap-1.5 text-sm leading-none">
          {showNumeric && (
            <span className="font-semibold text-[#151B18] tabular-nums">
              {clamped.toFixed(1)}
            </span>
          )}
          {showDescriptor && (
            <span className="text-xs font-medium text-[#48534D]">
              {descriptor}
            </span>
          )}
        </span>
      )}
    </div>
  );
}

interface InteractiveRatingPickerProps {
  value: number;
  onChange: (value: number) => void;
}

export function InteractiveRatingPicker({
  value,
  onChange,
}: InteractiveRatingPickerProps) {
  const [hovered, setHovered] = useState<number>(0);
  const displayValue = hovered || value;
  const activeColor = displayValue > 0 ? getRatingColor(displayValue) : '#E4E2DB';
  const descriptor = displayValue > 0 ? getRatingDescriptor(displayValue) : 'Select a rating';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        className="inline-flex items-center gap-1.5"
        role="radiogroup"
        aria-label="Star rating"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= displayValue;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} ${star === 1 ? 'star' : 'stars'} — ${getRatingDescriptor(star)}`}
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(star)}
              onBlur={() => setHovered(0)}
              onClick={() => onChange(star)}
              className="w-11 h-11 rounded-[6px] inline-flex items-center justify-center transition-transform duration-150 hover:scale-[1.04] active:scale-[0.98]"
              style={{
                backgroundColor: isFilled ? activeColor : '#E4E2DB',
              }}
            >
              <StarGlyph className="w-5 h-5 text-white" />
            </button>
          );
        })}
      </div>
      <span className="text-sm font-medium text-[#151B18] tabular-nums">
        {displayValue > 0 ? `${displayValue}.0 · ${descriptor}` : descriptor}
      </span>
    </div>
  );
}
