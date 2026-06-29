import React from 'react';

export const SkeletonBox = ({ className = '' }) => (
  <div className={`skeleton ${className}`.trim()} />
);

export const PageHeaderSkeleton = () => (
  <div className="module-hero">
    <div className="module-hero-inner">
      <div className="w-full max-w-2xl space-y-4">
        <SkeletonBox className="h-8 w-40 rounded-full bg-white/20" />
        <SkeletonBox className="h-12 w-3/4 rounded-2xl bg-white/15" />
        <SkeletonBox className="h-5 w-full max-w-xl rounded-xl bg-white/10" />
      </div>
      <SkeletonBox className="h-36 w-full max-w-sm rounded-[28px] bg-white/15" />
    </div>
  </div>
);

export const StatsSkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {[...Array(4)].map((_, index) => (
      <div key={index} className="surface-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            <SkeletonBox className="h-4 w-24 rounded-lg" />
            <SkeletonBox className="h-9 w-16 rounded-xl" />
            <SkeletonBox className="h-3 w-28 rounded-lg" />
          </div>
          <SkeletonBox className="h-12 w-12 rounded-2xl" />
        </div>
      </div>
    ))}
  </div>
);

export const CardGridSkeleton = ({ cards = 3, detailRows = 3 }) => (
  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
    {[...Array(cards)].map((_, index) => (
      <div key={index} className="surface-card overflow-hidden p-6">
        <SkeletonBox className="mb-5 h-2 w-full rounded-full" />
        <div className="mb-4 flex items-start gap-3">
          <SkeletonBox className="h-12 w-12 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <SkeletonBox className="h-5 w-3/4 rounded-lg" />
            <SkeletonBox className="h-6 w-24 rounded-full" />
          </div>
        </div>
        <div className="space-y-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900/60">
          {[...Array(detailRows)].map((__, row) => (
            <SkeletonBox key={row} className="h-4 w-full rounded-lg" />
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 pt-4">
          <SkeletonBox className="h-10 rounded-xl" />
          <SkeletonBox className="h-10 rounded-xl" />
        </div>
      </div>
    ))}
  </div>
);

export const FormSkeleton = ({ sidePanel = true }) => (
  <div className="module-page max-w-6xl mx-auto">
    <SkeletonBox className="h-5 w-36 rounded-lg" />
    <div className="module-form-shell">
      <div className="h-2 w-full skeleton" />
      <div className={`grid gap-0 ${sidePanel ? 'lg:grid-cols-[1.25fr_0.75fr]' : ''}`}>
        <div className="space-y-5 p-6 md:p-8">
          <div className="flex items-start gap-4">
            <SkeletonBox className="h-12 w-12 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <SkeletonBox className="h-8 w-2/3 rounded-xl" />
              <SkeletonBox className="h-4 w-full max-w-md rounded-lg" />
            </div>
          </div>
          {[...Array(5)].map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonBox className="h-4 w-32 rounded-lg" />
              <SkeletonBox className="h-11 w-full rounded-xl" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <SkeletonBox className="h-12 rounded-2xl" />
            <SkeletonBox className="h-12 rounded-2xl" />
          </div>
        </div>
        {sidePanel && (
          <div className="space-y-5 border-t border-slate-100 p-6 md:p-8 lg:border-l lg:border-t-0 dark:border-slate-800">
            <SkeletonBox className="h-5 w-32 rounded-lg" />
            <SkeletonBox className="h-48 w-full rounded-[24px]" />
            <SkeletonBox className="h-40 w-full rounded-[24px]" />
          </div>
        )}
      </div>
    </div>
  </div>
);
