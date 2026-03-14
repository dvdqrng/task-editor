"use client";

import { useEffect, useState } from "react";
import { useEditorStore } from "@/store/useEditorStore";

export default function DropIndicator() {
  const drag = useEditorStore((s) => s.drag);
  const [style, setStyle] = useState<React.CSSProperties>({ display: "none" });
  const [isChild, setIsChild] = useState(false);

  useEffect(() => {
    if (!drag?.targetId || !drag.zone) {
      setStyle({ display: "none" });
      return;
    }

    const el = document.querySelector(`[data-item-id="${drag.targetId}"]`) as HTMLElement;
    if (!el) { setStyle({ display: "none" }); return; }

    const rect = el.getBoundingClientRect();
    const container = el.closest("[data-task-list]")?.getBoundingClientRect();
    if (!container) return;

    if (drag.zone === "child") {
      setIsChild(true);
      setStyle({
        display: "block",
        position: "absolute",
        top: `${rect.top - container.top}px`,
        left: `${rect.left - container.left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      });
    } else {
      setIsChild(false);
      const y = drag.zone === "before" ? rect.top - container.top : rect.bottom - container.top;
      setStyle({
        display: "block",
        position: "absolute",
        top: `${y - 1}px`,
        left: `${rect.left - container.left + 8}px`,
        width: `${rect.width - 16}px`,
        height: "2px",
      });
    }
  }, [drag?.targetId, drag?.zone]);

  if (!drag?.targetId || !drag.zone) return null;

  return (
    <div
      className={`pointer-events-none z-10 transition-all duration-[60ms] ease-out ${
        isChild
          ? "bg-[#e5a00d]/[0.06] border border-[#e5a00d]/30 rounded"
          : "bg-[#e5a00d] rounded-[1px]"
      }`}
      style={style}
    />
  );
}
