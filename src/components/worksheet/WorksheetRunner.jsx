import React, { useState, useEffect } from 'react';
import StoryAddWorksheet from './StoryAddWorksheet';
import ConnectDotsWorksheet from './ConnectDotsWorksheet';
import MazeDrawWorksheet from './MazeDrawWorksheet';
import ClockReadWorksheet from './ClockReadWorksheet';
import TraceCurveWorksheet from './TraceCurveWorksheet';
import Match3LineWorksheet from './Match3LineWorksheet';
import ShadowLineWorksheet from './ShadowLineWorksheet';
import CircleCountWorksheet from './CircleCountWorksheet';

export default function WorksheetRunner({
  moduleData,
  levelNum = 1,
  childName = 'Teman',
  onProgressChange,
  onComplete,
}) {
  const pages = moduleData?.pages || [];
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    setPageIdx(0);
  }, [moduleData?.id]);

  useEffect(() => {
    if (onProgressChange && pages.length > 0) {
      onProgressChange(((pageIdx + 1) / pages.length) * 100);
    }
  }, [pageIdx, pages.length, onProgressChange]);

  const currentPage = pages[pageIdx] || null;
  if (!currentPage) return null;

  const handlePageComplete = () => {
    if (pageIdx + 1 < pages.length) {
      setPageIdx((i) => i + 1);
    } else if (onComplete) {
      onComplete(3);
    }
  };

  const renderPage = () => {
    switch (currentPage.type) {
      case 'story-add':
        return (
          <StoryAddWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      case 'connect-dots':
        return (
          <ConnectDotsWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      case 'maze-draw':
        return (
          <MazeDrawWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      case 'clock-read':
        return (
          <ClockReadWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      case 'trace-curve':
        return (
          <TraceCurveWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      case 'match3-line':
        return (
          <Match3LineWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      case 'shadow-line':
        return (
          <ShadowLineWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      case 'circle-count':
        return (
          <CircleCountWorksheet
            page={currentPage}
            levelNum={levelNum}
            childName={childName}
            onPageComplete={handlePageComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Page Indicator Pills */}
      <div className="flex items-center justify-center gap-2">
        {pages.map((p, idx) => (
          <div
            key={p.id || idx}
            className={`h-2.5 rounded-full transition-all ${
              idx < pageIdx
                ? 'w-8 bg-emerald-400'
                : idx === pageIdx
                ? 'w-12 bg-amber-400 ring-2 ring-amber-200'
                : 'w-6 bg-white/80 border border-sky-200'
            }`}
          />
        ))}
        <span className="ml-1 text-xs font-extrabold text-sky-800 bg-white/90 border border-sky-200 rounded-full px-2.5 py-0.5">
          Halaman {pageIdx + 1}/{pages.length}
        </span>
      </div>

      {renderPage()}
    </div>
  );
}
