"use client";

import React from "react";

interface TagProps {
  children: React.ReactNode;
  onRemove?: () => void;
}

export default function Tag({ children, onRemove }: TagProps) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-[4px] bg-[#2a2a2a] px-2 py-[2px] text-[11px] font-medium text-[#999] whitespace-nowrap">
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 -mr-0.5 inline-flex items-center justify-center rounded-sm p-0.5 hover:bg-white/10 transition-colors"
        >
          <svg className="h-2.5 w-2.5" viewBox="0 0 6 6" fill="currentColor">
            <path d="M.293.293a1 1 0 011.414 0L3 1.586 4.293.293a1 1 0 111.414 1.414L4.414 3l1.293 1.293a1 1 0 01-1.414 1.414L3 4.414 1.707 5.707A1 1 0 01.293 4.293L1.586 3 .293 1.707a1 1 0 010-1.414z" />
          </svg>
        </button>
      )}
    </span>
  );
}
