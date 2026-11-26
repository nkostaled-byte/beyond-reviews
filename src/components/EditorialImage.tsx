import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  fallbackTitle,
  className = '',
  priority = false,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#ECEAE3] text-[#48534D] p-8 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-3 text-[#0D4F3C]" strokeWidth={1.5} />
        <p className="text-sm font-medium text-[#151B18]">{fallbackTitle}</p>
        <p className="text-xs text-[#6C7771] mt-1">Beyond Reviews · South Africa</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
