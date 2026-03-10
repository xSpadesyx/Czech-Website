export interface SavedReviewItem {
  id: string;
  text: string;
  lemma: string;
  translation: string;
  source: "watch" | "read";
  grammar?: string;
}

const STORAGE_KEY = "czech-platform:saved-review-items";

function hasWindow() {
  return typeof window !== "undefined";
}

export function loadSavedItems(): SavedReviewItem[] {
  if (!hasWindow()) return [];

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as SavedReviewItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveItems(items: SavedReviewItem[]) {
  if (!hasWindow()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function upsertSavedItem(item: SavedReviewItem) {
  const current = loadSavedItems();
  if (current.some((x) => x.id === item.id)) return current;

  const next = [item, ...current];
  saveItems(next);
  return next;
}
