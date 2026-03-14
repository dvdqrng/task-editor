"use client";

import { useState, useMemo } from "react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function toISO(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function formatDisplay(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function DatePicker({ value, onChange }: DatePickerProps) {
  const initial = value ? new Date(value + "T00:00:00") : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const todayISO = useMemo(() => {
    const t = new Date();
    return toISO(t.getFullYear(), t.getMonth(), t.getDate());
  }, []);

  const days = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

    const cells: { day: number; month: number; year: number; current: boolean }[] = [];

    for (let i = startDay - 1; i >= 0; i--) {
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ day: daysInPrev - i, month: pm, year: py, current: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, month: viewMonth, year: viewYear, current: true });
    }

    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({ day: d, month: nm, year: ny, current: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };

  return (
    <Popover className="relative">
      <PopoverButton
        className={`inline-flex items-center gap-1 rounded bg-[#2a2a2a] px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors hover:bg-[#333] focus:outline-none focus:ring-1 focus:ring-[#555] ${
          value ? "text-[#999]" : "text-[#555]"
        }`}
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
        <svg className="h-3 w-3 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <rect x="2" y="3" width="12" height="11" rx="2" />
          <path d="M5 1v3M11 1v3M2 7h12" />
        </svg>
        {value ? formatDisplay(value) : "Date"}
      </PopoverButton>

      <PopoverPanel
        anchor="bottom start"
        className="z-50 mt-1 w-[252px] rounded-xl bg-[#222] border border-[#333] p-3 shadow-xl focus:outline-none [--anchor-gap:4px]"
      >
        {({ close }) => (
          <>
            {/* Month nav */}
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={prevMonth}
                className="inline-flex items-center justify-center h-6 w-6 rounded text-[#666] hover:bg-[#2a2a2a] hover:text-[#999] transition-colors"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M10 4L6 8l4 4" />
                </svg>
              </button>
              <span className="text-[11px] font-semibold text-[#ccc]">
                {MONTHS[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                className="inline-flex items-center justify-center h-6 w-6 rounded text-[#666] hover:bg-[#2a2a2a] hover:text-[#999] transition-colors"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 4l4 4-4 4" />
                </svg>
              </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-0.5">
              {DAYS.map((d) => (
                <div key={d} className="flex items-center justify-center h-6 text-[10px] font-medium text-[#555]">
                  {d}
                </div>
              ))}
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-7">
              {days.map((cell, i) => {
                const iso = toISO(cell.year, cell.month, cell.day);
                const isSelected = iso === value;
                const isToday = iso === todayISO;

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { onChange(iso); close(); }}
                    className={`flex items-center justify-center h-7 w-full rounded text-[11px] transition-colors ${
                      isSelected
                        ? "bg-[#e5a00d] text-[#1a1a1a] font-bold"
                        : isToday
                          ? "bg-[#2a2a2a] text-[#e5a00d] font-medium"
                          : cell.current
                            ? "text-[#999] hover:bg-[#2a2a2a]"
                            : "text-[#444] hover:bg-[#252525]"
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#333]">
              <button
                type="button"
                onClick={() => { onChange(todayISO); close(); }}
                className="text-[11px] font-medium text-[#e5a00d] hover:text-[#f0b429] transition-colors"
              >
                Today
              </button>
              {value && (
                <button
                  type="button"
                  onClick={() => { onChange(""); close(); }}
                  className="text-[11px] font-medium text-[#666] hover:text-[#999] transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </>
        )}
      </PopoverPanel>
    </Popover>
  );
}
