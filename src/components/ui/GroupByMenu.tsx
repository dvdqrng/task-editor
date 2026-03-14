"use client";

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { GROUP_BY_OPTIONS, GroupByField } from "@/store/useEditorStore";

interface GroupByMenuProps {
  value: GroupByField;
  onChange: (value: GroupByField) => void;
}

export default function GroupByMenu({ value, onChange }: GroupByMenuProps) {
  const current = GROUP_BY_OPTIONS.find((o) => o.value === value)!;
  const isActive = value !== "none";

  return (
    <Menu>
      <MenuButton
        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer transition-all duration-100 whitespace-nowrap focus:outline-none focus:ring-1 focus:ring-[#555] ${
          isActive
            ? "bg-[#2a2a2a] text-[#e5a00d]"
            : "text-[#555] hover:text-[#888] hover:bg-[#222]"
        }`}
      >
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M2 3.5h10M4 7h8M6 10.5h6" />
        </svg>
        {current.label}
        <svg className="h-2 w-2 opacity-50" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M1 2.5L4 5.5L7 2.5" />
        </svg>
      </MenuButton>

      <MenuItems
        anchor="bottom end"
        className="z-50 mt-1 w-[140px] rounded-lg bg-[#222] border border-[#333] p-1 shadow-xl focus:outline-none [--anchor-gap:4px]"
      >
        {GROUP_BY_OPTIONS.map((opt) => (
          <MenuItem key={opt.value}>
            <button
              className={`flex items-center gap-2 w-full rounded px-2 py-1.5 text-[11px] text-left transition-colors data-[focus]:bg-[#2a2a2a] ${
                value === opt.value
                  ? "text-[#e5a00d] font-medium"
                  : "text-[#999]"
              }`}
              onClick={() => onChange(opt.value)}
            >
              <span className="w-3 flex justify-center">
                {value === opt.value && (
                  <svg className="h-2.5 w-2.5 text-[#e5a00d]" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2 6.5L5 9.5L10 3" />
                  </svg>
                )}
              </span>
              {opt.label}
            </button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}
