"use client";

import React, { useRef, useEffect, useCallback, memo } from "react";
import { useEditorStore, isItemProject, Priority } from "@/store/useEditorStore";
import Tag from "./ui/Tag";
import PrioritySelect from "./ui/PrioritySelect";
import DatePicker from "./ui/DatePicker";

interface TaskItemProps {
  id: string;
  index: number;
}

const TaskItem = memo(function TaskItem({ id }: TaskItemProps) {
  const textRef = useRef<HTMLDivElement>(null);
  const textCache = useRef("");

  const item = useEditorStore((s) => s.items.find((i) => i.id === id));
  const isFocused = useEditorStore((s) => s.focusedId === id);
  const isProject = useEditorStore((s) => (item ? isItemProject(s.items, id) : false));
  const isDragSource = useEditorStore((s) => s.drag?.sourceId === id);
  const showMeta = useEditorStore((s) => s.showMeta);

  const actions = useRef(useEditorStore.getState());
  useEffect(() => {
    actions.current = useEditorStore.getState();
  });

  useEffect(() => {
    if (!textRef.current || !item) return;
    if (item.text !== textCache.current) {
      textCache.current = item.text;
      if (textRef.current.textContent !== item.text) {
        textRef.current.textContent = item.text;
      }
    }
  }, [item?.text]);

  useEffect(() => {
    if (isFocused && textRef.current) {
      textRef.current.focus();
      const sel = window.getSelection();
      if (sel) {
        sel.selectAllChildren(textRef.current);
        sel.collapseToEnd();
      }
    }
  }, [isFocused]);

  const handleInput = useCallback(() => {
    if (textRef.current) {
      const text = textRef.current.textContent || "";
      textCache.current = text;
      actions.current.updateText(id, text);
    }
  }, [id]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const { addItem, deleteItem, indent, outdent, setFocused } = actions.current;
      const store = useEditorStore.getState();
      const currentItem = store.items.find((i) => i.id === id);
      if (!currentItem) return;

      if (e.key === "Enter") {
        e.preventDefault();
        addItem(id, currentItem.level);
      } else if (e.key === "Backspace" && (textRef.current?.textContent || "") === "") {
        e.preventDefault();
        deleteItem(id);
      } else if (e.key === "Tab") {
        e.preventDefault();
        e.shiftKey ? outdent(id) : indent(id);
      } else if (e.key === "ArrowUp") {
        const idx = store.items.findIndex((i) => i.id === id);
        if (idx > 0) {
          e.preventDefault();
          setFocused(store.items[idx - 1].id);
        }
      } else if (e.key === "ArrowDown") {
        const idx = store.items.findIndex((i) => i.id === id);
        if (idx < store.items.length - 1) {
          e.preventDefault();
          setFocused(store.items[idx + 1].id);
        }
      }
    },
    [id]
  );

  const handleFocus = useCallback(() => {
    actions.current.setFocused(id);
  }, [id]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const el = document.querySelector(`[data-item-id="${id}"]`) as HTMLElement;
      if (!el) return;
      const startY = e.clientY;
      let started = false;

      const onMove = (me: PointerEvent) => {
        if (!started && Math.abs(me.clientY - startY) < 4) return;
        if (!started) {
          started = true;
          document.body.classList.add("dragging");
          el.style.opacity = "0.25";
          actions.current.setDrag({ sourceId: id, targetId: null, zone: null });
        }
        const target = document
          .elementFromPoint(me.clientX, me.clientY)
          ?.closest("[data-item-id]") as HTMLElement | null;
        if (!target) return;
        const targetId = target.dataset.itemId!;
        if (targetId === id) {
          actions.current.setDrag({ sourceId: id, targetId: null, zone: null });
          return;
        }
        const rect = target.getBoundingClientRect();
        const ratio = (me.clientY - rect.top) / rect.height;
        const zone = ratio < 0.25 ? "before" : ratio > 0.75 ? "after" : "child";
        actions.current.setDrag({ sourceId: id, targetId, zone });
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        document.body.classList.remove("dragging");
        el.style.opacity = "";
        if (started) actions.current.executeDrop();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [id]
  );

  if (!item) return null;

  const hasMeta = item.dueDate || item.category || item.priority !== "none";

  const handleStatusClick = useCallback(() => {
    actions.current.cycleStatus(id);
  }, [id]);

  // Project rows: bold header, no circle
  if (isProject) {
    return (
      <div
        data-item-id={id}
        className={`group flex items-center h-9 pr-4 ${isDragSource ? "opacity-25" : ""}`}
        style={{ paddingLeft: `${item.level * 24 + 8}px` }}
      >
        {/* Drag handle — hover only */}
        <div
          className="flex items-center justify-center w-5 h-5 mr-1 shrink-0 cursor-grab active:cursor-grabbing text-[#555] opacity-0 group-hover:opacity-100 transition-opacity duration-150 touch-none select-none"
          onPointerDown={handlePointerDown}
        >
          <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
            <circle cx="2.5" cy="2.5" r="1.2" />
            <circle cx="2.5" cy="7" r="1.2" />
            <circle cx="2.5" cy="11.5" r="1.2" />
            <circle cx="7.5" cy="2.5" r="1.2" />
            <circle cx="7.5" cy="7" r="1.2" />
            <circle cx="7.5" cy="11.5" r="1.2" />
          </svg>
        </div>

        <div
          ref={textRef}
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          className="flex-1 min-w-0 py-1 outline-none text-[13px] leading-5 font-bold text-[#e0e0e0] break-words cursor-text"
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          data-placeholder="Project name..."
        />
      </div>
    );
  }

  // Task rows: circle + text + right-aligned tags
  return (
    <div
      data-item-id={id}
      className={`group flex items-center h-9 pr-4 hover:bg-white/[0.02] transition-colors duration-100 ${isDragSource ? "opacity-25" : ""}`}
      style={{ paddingLeft: `${item.level * 24 + 8}px` }}
    >
      {/* Drag handle — hover only */}
      <div
        className="flex items-center justify-center w-5 h-5 mr-1 shrink-0 cursor-grab active:cursor-grabbing text-[#555] opacity-0 group-hover:opacity-100 transition-opacity duration-150 touch-none select-none"
        onPointerDown={handlePointerDown}
      >
        <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor">
          <circle cx="2.5" cy="2.5" r="1.2" />
          <circle cx="2.5" cy="7" r="1.2" />
          <circle cx="2.5" cy="11.5" r="1.2" />
          <circle cx="7.5" cy="2.5" r="1.2" />
          <circle cx="7.5" cy="7" r="1.2" />
          <circle cx="7.5" cy="11.5" r="1.2" />
        </svg>
      </div>

      {/* Status circle — click to cycle todo → in_progress → done */}
      <button
        type="button"
        className="flex items-center justify-center w-5 h-5 shrink-0 mr-2 cursor-pointer"
        onClick={handleStatusClick}
      >
        {item.status === "done" ? (
          <svg width="16" height="16" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6.5" fill="#22c55e" stroke="#22c55e" strokeWidth="1" />
            <path d="M5.5 8.5L7 10l3.5-4" fill="none" stroke="#1a1a1a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : item.status === "in_progress" ? (
          <svg width="16" height="16" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6" fill="none" stroke="#e5a00d" strokeWidth="1.5" />
            <path d="M8 8 L8 2" fill="none" stroke="none" />
            <path d={`M8 1.5 A6.5 6.5 0 0 1 14.5 8`} fill="none" stroke="#e5a00d" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6" fill="none" stroke="#444" strokeWidth="1.5" />
          </svg>
        )}
      </button>

      {/* Text */}
      <div
        ref={textRef}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        className={`flex-1 min-w-0 py-1 outline-none text-[13px] leading-5 break-words cursor-text ${
          item.status === "done" ? "text-[#555] line-through" : "text-[#ccc]"
        }`}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        data-placeholder="New task..."
      />

      {/* Right-aligned meta */}
      {showMeta ? (
        <div className="flex items-center gap-1.5 shrink-0 ml-3">
          <PrioritySelect
            value={item.priority}
            onChange={(v: Priority) => actions.current.updateMeta(id, { priority: v })}
          />
          <DatePicker
            value={item.dueDate}
            onChange={(v) => actions.current.updateMeta(id, { dueDate: v })}
          />
          <input
            type="text"
            className="w-[70px] rounded bg-[#2a2a2a] border-none px-2 py-1 text-[11px] text-[#999] placeholder:text-[#555] outline-none focus:ring-1 focus:ring-[#555] transition-colors"
            placeholder="Category"
            value={item.category}
            onChange={(e) => actions.current.updateMeta(id, { category: e.target.value })}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : (
        hasMeta && (
          <div className="flex items-center gap-1.5 shrink-0 ml-3">
            {item.priority !== "none" && (
              <Tag>{item.priority}</Tag>
            )}
            {item.dueDate && (
              <Tag>
                <CalendarIcon />
                {formatDate(item.dueDate)}
              </Tag>
            )}
            {item.category && (
              <Tag>{item.category}</Tag>
            )}
          </div>
        )
      )}
    </div>
  );
});

function CalendarIcon() {
  return (
    <svg className="w-3 h-3 mr-0.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <rect x="2" y="3" width="12" height="11" rx="2" />
      <path d="M5 1v3M11 1v3M2 7h12" />
    </svg>
  );
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default TaskItem;
