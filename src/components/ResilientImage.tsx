import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { LEGACY_ASSET_MAP } from '../data/seedCatalog';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src ? LEGACY_ASSET_MAP[src] || src : undefined;

  if (!resolvedSrc || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-teal-50/40 flex flex-col items-center justify-center p-4 text-center">
        <ShieldCheck className="w-8 h-8 text-teal-700/60 mb-2" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="text-xs font-medium text-slate-600 line-clamp-2">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
