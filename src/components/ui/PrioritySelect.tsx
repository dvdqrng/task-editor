"use client";

import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import { PRIORITY_OPTIONS, Priority } from "@/store/useEditorStore";

const priorityColors: Record<Priority, string> = {
  none: "#555",
  low: "#666",
  medium: "#e5a00d",
  high: "#e5a00d",
  urgent: "#e5a00d",
};

interface PrioritySelectProps {
  value: Priority;
  onChange: (value: Priority) => void;
}

export default function PrioritySelect({ value, onChange }: PrioritySelectProps) {
  const current = PRIORITY_OPTIONS.find((o) => o.value === value)!;

  return (
    <Listbox value={value} onChange={onChange}>
      <div className="relative">
        <ListboxButton
          className="inline-flex items-center gap-1.5 rounded bg-[#2a2a2a] px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors hover:bg-[#333] focus:outline-none focus:ring-1 focus:ring-[#555]"
          style={{ color: priorityColors[value] }}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: priorityColors[value] }}
          />
          {current.label}
          <svg className="h-2.5 w-2.5 opacity-40" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 5l3 3 3-3" />
          </svg>
        </ListboxButton>

        <ListboxOptions
          anchor="bottom start"
          className="z-50 mt-1 w-[110px] rounded-lg bg-[#222] border border-[#333] p-1 shadow-xl focus:outline-none [--anchor-gap:4px]"
        >
          {PRIORITY_OPTIONS.map((opt) => (
            <ListboxOption
              key={opt.value}
              value={opt.value}
              className="flex items-center gap-2 cursor-pointer select-none rounded px-2 py-1.5 text-[11px] data-[focus]:bg-[#2a2a2a] transition-colors"
            >
              {({ selected }) => (
                <>
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: priorityColors[opt.value] }}
                  />
                  <span
                    className={`flex-1 ${selected ? "font-medium" : ""}`}
                    style={{ color: priorityColors[opt.value] }}
                  >
                    {opt.label}
                  </span>
                  {selected && (
                    <svg className="h-2.5 w-2.5 text-[#e5a00d]" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 7.5L6 10.5L11 4" />
                    </svg>
                  )}
                </>
              )}
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}
