import React from 'react';

export const SkeletonBox = ({ className = '' }) => (
  <div className={`skeleton ${className}`.trim()} />
);

export const PageHeaderSkeleton = () => (
  <div className="page-header">
    <div className="page-heading">
      <SkeletonBox className="h-[46px] w-[46px] rounded-[11px]" />
      <div className="space-y-2.5">
        <SkeletonBox className="h-9 w-56 max-w-[60vw] rounded-lg" />
        <SkeletonBox className="h-4 w-80 max-w-[70vw] rounded-md" />
      </div>
    </div>
    <div className="page-actions">
      <SkeletonBox className="h-10 w-32 rounded-[10px]" />
    </div>
  </div>
);

export const StatsSkeleton = () => (
  <div className="kpi-strip">
    {[...Array(4)].map((_, index) => (
      <div key={index} className="kpi-item">
        <SkeletonBox className="h-[38px] w-[38px] rounded-[10px]" />
        <div className="flex-1 space-y-2">
          <SkeletonBox className="h-3 w-20 rounded-md" />
          <SkeletonBox className="h-7 w-12 rounded-lg" />
          <SkeletonBox className="h-3 w-24 rounded-md" />
        </div>
      </div>
    ))}
  </div>
);

export const CardGridSkeleton = ({ cards = 3, detailRows = 3 }) => (
  <div className="record-grid">
    {[...Array(cards)].map((_, index) => (
      <div key={index} className="record-card">
        <div className="record-main">
          <div className="record-head">
            <SkeletonBox className="h-10 w-10 rounded-[10px]" />
            <div className="flex-1 space-y-2">
              <SkeletonBox className="h-5 w-3/4 rounded-md" />
              <SkeletonBox className="h-4 w-24 rounded-full" />
            </div>
          </div>
          <div className="space-y-3">
            {[...Array(detailRows)].map((__, row) => (
              <SkeletonBox key={row} className="h-4 w-full rounded-md" />
            ))}
          </div>
        </div>
        <div className="record-actions">
          <SkeletonBox className="h-8 rounded-lg" />
          <SkeletonBox className="h-8 rounded-lg" />
        </div>
      </div>
    ))}
  </div>
);

export const FormSkeleton = ({ sidePanel = true }) => (
  <div className="page">
    <SkeletonBox className="h-4 w-32 rounded-md" />
    <div className="form-shell">
      <div className="form-head">
        <SkeletonBox className="h-[46px] w-[46px] rounded-[11px]" />
        <div className="flex-1 space-y-2">
          <SkeletonBox className="h-8 w-72 max-w-[70vw] rounded-lg" />
          <SkeletonBox className="h-4 w-96 max-w-[80vw] rounded-md" />
        </div>
      </div>
      <div className={`form-grid ${sidePanel ? '' : '!grid-cols-1'}`}>
        <div className="form-main">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="space-y-2">
              <SkeletonBox className="h-4 w-32 rounded-md" />
              <SkeletonBox className="h-[42px] w-full rounded-lg" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <SkeletonBox className="h-[42px] rounded-[10px]" />
            <SkeletonBox className="h-[42px] rounded-[10px]" />
          </div>
        </div>
        {sidePanel ? (
          <div className="form-aside">
            <SkeletonBox className="h-5 w-32 rounded-md" />
            <SkeletonBox className="h-36 w-full rounded-xl" />
            <SkeletonBox className="h-44 w-full rounded-xl" />
          </div>
        ) : null}
      </div>
    </div>
  </div>
);
