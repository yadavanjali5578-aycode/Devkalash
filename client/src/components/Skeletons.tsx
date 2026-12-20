import React, { useEffect, useState } from 'react';

export const ProductCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-[#C89B3C]/15 overflow-hidden animate-pulse">
    <div className="aspect-square bg-[#EFE6D8]" />
    <div className="p-4 space-y-3">
      <div className="h-3 w-24 bg-[#EFE6D8] rounded" />
      <div className="h-4 w-full bg-[#EFE6D8] rounded" />
      <div className="h-3 w-3/4 bg-[#EFE6D8] rounded" />
      <div className="pt-3 flex items-center justify-between">
        <div className="h-5 w-16 bg-[#EFE6D8] rounded" />
        <div className="h-8 w-20 bg-[#EFE6D8] rounded-xl" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton: React.FC<{ count?: number; showColdStartNotice?: boolean }> = ({
  count = 8,
  showColdStartNotice = true,
}) => {
  const [slowWake, setSlowWake] = useState(false);

  useEffect(() => {
    if (!showColdStartNotice) return;
    const timer = setTimeout(() => setSlowWake(true), 2200);
    return () => clearTimeout(timer);
  }, [showColdStartNotice]);

  return (
    <div className="space-y-4">
      {slowWake && (
        <div className="rounded-xl bg-[#FDF8F0] border border-[#C89B3C]/40 px-4 py-2.5 text-xs font-medium text-[#5B1A1A] flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#D96B27] animate-ping" />
          <span>Waking DevKalash Sacred Catalog server — loading 700 offerings cleanly...</span>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};

export const CategoryGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="rounded-2xl overflow-hidden bg-white border border-[#C89B3C]/20 animate-pulse">
        <div className="aspect-[4/3] bg-[#EFE6D8]" />
        <div className="p-4 space-y-2.5">
          <div className="h-3 w-28 bg-[#EFE6D8] rounded" />
          <div className="h-4 w-3/4 bg-[#EFE6D8] rounded" />
          <div className="h-3 w-full bg-[#EFE6D8] rounded" />
        </div>
      </div>
    ))}
  </div>
);
