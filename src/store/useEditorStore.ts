import { create } from "zustand";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Priority = "none" | "low" | "medium" | "high" | "urgent";
export type Status = "todo" | "in_progress" | "done";

export interface Item {
  id: string;
  text: string;
  level: number;
  status: Status;
  dueDate: string;      // ISO date string or ""
  category: string;
  priority: Priority;
}

export type GroupByField = "none" | "dueDate" | "category" | "priority";

export type DropZone = "before" | "after" | "child";

export interface DragState {
  sourceId: string;
  targetId: string | null;
  zone: DropZone | null;
}

interface EditorState {
  items: Item[];
  focusedId: string | null;
  drag: DragState | null;
  showMeta: boolean;
  groupBy: GroupByField;
}

interface EditorActions {
  addItem: (afterId: string | null, level?: number) => string;
  updateText: (id: string, text: string) => void;
  updateMeta: (id: string, patch: Partial<Pick<Item, "dueDate" | "category" | "priority">>) => void;
  cycleStatus: (id: string) => void;
  deleteItem: (id: string) => void;
  indent: (id: string) => void;
  outdent: (id: string) => void;
  setFocused: (id: string | null) => void;
  setDrag: (drag: DragState | null) => void;
  executeDrop: () => void;
  toggleMeta: () => void;
  setGroupBy: (field: GroupByField) => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let counter = 0;
const genId = () => `item-${Date.now()}-${++counter}`;

const newItem = (level: number): Item => ({
  id: genId(),
  text: "",
  level,
  status: "todo",
  dueDate: "",
  category: "",
  priority: "none",
});

const NEXT_STATUS: Record<Status, Status> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

function subtreeEnd(items: Item[], index: number): number {
  const base = items[index].level;
  let end = index + 1;
  while (end < items.length && items[end].level > base) end++;
  return end;
}

export function isItemProject(items: Item[], id: string): boolean {
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return false;
  return items[idx].level === 0 && idx + 1 < items.length && items[idx + 1].level > 0;
}

// Grouping helper: bucket items by a field value
export function groupItems(
  items: Item[],
  field: GroupByField
): { label: string; items: Item[] }[] {
  if (field === "none") return [{ label: "", items }];

  const map = new Map<string, Item[]>();
  const order: string[] = [];

  for (const item of items) {
    let key: string;
    if (field === "priority") {
      key = item.priority === "none" ? "" : item.priority;
    } else if (field === "dueDate") {
      key = item.dueDate || "";
    } else {
      key = item.category || "";
    }

    if (!map.has(key)) {
      map.set(key, []);
      order.push(key);
    }
    map.get(key)!.push(item);
  }

  // Sort: non-empty groups first, then empty
  order.sort((a, b) => {
    if (a === "" && b !== "") return 1;
    if (a !== "" && b === "") return -1;
    if (field === "priority") {
      const rank = { urgent: 0, high: 1, medium: 2, low: 3, "": 4 };
      return (rank[a as keyof typeof rank] ?? 4) - (rank[b as keyof typeof rank] ?? 4);
    }
    return a.localeCompare(b);
  });

  return order.map((key) => ({
    label: key || "No " + field,
    items: map.get(key)!,
  }));
}

export const PRIORITY_OPTIONS: { value: Priority; label: string; color: string }[] = [
  { value: "none", label: "—", color: "" },
  { value: "low", label: "Low", color: "#22c55e" },
  { value: "medium", label: "Med", color: "#f59e0b" },
  { value: "high", label: "High", color: "#f97316" },
  { value: "urgent", label: "Urgent", color: "#ef4444" },
];

export const GROUP_BY_OPTIONS: { value: GroupByField; label: string }[] = [
  { value: "none", label: "Hierarchy" },
  { value: "dueDate", label: "Due date" },
  { value: "category", label: "Category" },
  { value: "priority", label: "Priority" },
];

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useEditorStore = create<EditorState & EditorActions>()((set) => ({
  items: [newItem(0)],
  focusedId: null,
  drag: null,
  showMeta: false,
  groupBy: "none",

  addItem: (afterId, level) => {
    const fresh = newItem(level ?? 0);
    set((s) => {
      const items = [...s.items];
      if (afterId === null) {
        items.push(fresh);
      } else {
        const idx = items.findIndex((i) => i.id === afterId);
        if (idx === -1) return s;
        const end = subtreeEnd(items, idx);
        fresh.level = level ?? items[idx].level;
        items.splice(end, 0, fresh);
      }
      return { items, focusedId: fresh.id };
    });
    return fresh.id;
  },

  updateText: (id, text) =>
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, text } : i)),
    })),

  updateMeta: (id, patch) =>
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    })),

  cycleStatus: (id) =>
    set((s) => ({
      items: s.items.map((i) =>
        i.id === id ? { ...i, status: NEXT_STATUS[i.status] } : i
      ),
    })),

  deleteItem: (id) =>
    set((s) => {
      const idx = s.items.findIndex((i) => i.id === id);
      if (idx === -1) return s;
      const end = subtreeEnd(s.items, idx);
      const prev = idx > 0 ? s.items[idx - 1].id : end < s.items.length ? s.items[end].id : null;
      if (prev === null) return s;
      const items = [...s.items];
      items.splice(idx, end - idx);
      if (items.length === 0) {
        const fresh = newItem(0);
        return { items: [fresh], focusedId: fresh.id };
      }
      return { items, focusedId: prev };
    }),

  indent: (id) =>
    set((s) => {
      const idx = s.items.findIndex((i) => i.id === id);
      if (idx <= 0) return s;
      if (s.items[idx].level > s.items[idx - 1].level) return s;
      const items = [...s.items];
      items[idx] = { ...items[idx], level: items[idx].level + 1 };
      return { items };
    }),

  outdent: (id) =>
    set((s) => {
      const idx = s.items.findIndex((i) => i.id === id);
      if (idx === -1 || s.items[idx].level === 0) return s;
      const items = [...s.items];
      items[idx] = { ...items[idx], level: items[idx].level - 1 };
      return { items };
    }),

  setFocused: (id) => set({ focusedId: id }),
  setDrag: (drag) => set({ drag }),
  toggleMeta: () => set((s) => ({ showMeta: !s.showMeta })),
  setGroupBy: (field) => set({ groupBy: field }),

  executeDrop: () =>
    set((s) => {
      const { drag } = s;
      if (!drag || !drag.targetId || !drag.zone) return { drag: null };
      if (drag.sourceId === drag.targetId) return { drag: null };

      const items = [...s.items.map((i) => ({ ...i }))];
      const srcIdx = items.findIndex((i) => i.id === drag.sourceId);
      const tgtIdx = items.findIndex((i) => i.id === drag.targetId);
      if (srcIdx === -1 || tgtIdx === -1) return { drag: null };

      const srcEnd = subtreeEnd(items, srcIdx);
      if (tgtIdx >= srcIdx && tgtIdx < srcEnd) return { drag: null };

      const sub = items.splice(srcIdx, srcEnd - srcIdx);
      const newTgt = items.findIndex((i) => i.id === drag.targetId);
      if (newTgt === -1) return { drag: null, items };

      let insertAt: number;
      let newLevel: number;

      if (drag.zone === "before") {
        insertAt = newTgt;
        newLevel = items[newTgt].level;
      } else if (drag.zone === "after") {
        insertAt = subtreeEnd(items, newTgt);
        newLevel = items[newTgt].level;
      } else {
        insertAt = newTgt + 1;
        newLevel = items[newTgt].level + 1;
      }

      const delta = newLevel - sub[0].level;
      for (const n of sub) n.level += delta;
      items.splice(insertAt, 0, ...sub);

      return { items, drag: null };
    }),
}));
