"use client";

import { useEditorStore, isItemProject, groupItems } from "@/store/useEditorStore";
import TaskItem from "./TaskItem";
import DropIndicator from "./DropIndicator";
import Toolbar from "./Toolbar";

export default function Editor() {
  const items = useEditorStore((s) => s.items);
  const groupBy = useEditorStore((s) => s.groupBy);
  const projectCount = useEditorStore((s) =>
    s.items.filter((i) => isItemProject(s.items, i.id)).length
  );

  const groups = groupItems(items, groupBy);
  const isGrouped = groupBy !== "none";

  let globalIndex = 0;

  return (
    <div className="w-full max-w-3xl mx-auto select-none">
      {/* Header */}
      <div className="mb-3 px-3 flex items-end justify-between gap-4">
        <div className="flex items-center gap-3 text-[11px] text-[#555]">
          <span>{projectCount} projects</span>
          <span>{items.length} items</span>
        </div>
        <Toolbar />
      </div>

      {/* List */}
      <div className="relative py-1" data-task-list>
        <DropIndicator />
        {groups.map((group) => (
          <div key={group.label}>
            {isGrouped && (
              <div className="flex items-center gap-2 px-3 pt-4 pb-1 [&:not(:first-child)]:mt-2 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-[#2a2a2a]">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#666]">
                  {group.label}
                </span>
                <span className="inline-flex items-center justify-center min-w-[18px] rounded-full bg-[#2a2a2a] px-1.5 text-[10px] font-medium text-[#555] leading-4">
                  {group.items.length}
                </span>
              </div>
            )}
            {group.items.map((item) => {
              const idx = globalIndex++;
              return <TaskItem key={item.id} id={item.id} index={idx} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
