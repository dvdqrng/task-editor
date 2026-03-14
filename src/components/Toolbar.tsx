"use client";

import { Switch } from "@headlessui/react";
import { useEditorStore, GroupByField } from "@/store/useEditorStore";
import GroupByMenu from "./ui/GroupByMenu";

export default function Toolbar() {
  const showMeta = useEditorStore((s) => s.showMeta);
  const groupBy = useEditorStore((s) => s.groupBy);
  const toggleMeta = useEditorStore((s) => s.toggleMeta);
  const setGroupBy = useEditorStore((s) => s.setGroupBy);

  return (
    <div className="flex items-center gap-2">
      {/* Details toggle */}
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] font-medium text-[#555]">Details</span>
        <Switch
          checked={showMeta}
          onChange={toggleMeta}
          className="group relative inline-flex h-4 w-7 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-[#333] transition-colors duration-200 ease-in-out focus:outline-none focus:ring-1 focus:ring-[#555] data-[checked]:bg-[#e5a00d]"
        >
          <span className="pointer-events-none relative inline-block h-3 w-3 transform rounded-full bg-[#888] shadow transition duration-200 ease-in-out group-data-[checked]:translate-x-3 group-data-[checked]:bg-[#1a1a1a]" />
        </Switch>
      </div>

      {/* Divider */}
      <div className="h-3 w-px bg-[#333]" />

      {/* Group by menu */}
      <GroupByMenu
        value={groupBy}
        onChange={(v: GroupByField) => setGroupBy(v)}
      />
    </div>
  );
}
