import { FINDER_NODES, isSafePublicAssetUrl } from "../../data/finderFileSystem.js";

const RECENTS_STORAGE_KEY = "mathan-os-finder-recents-v1";
const MAX_RECENTS = 20;
const assetAvailabilityCache = new Map();

export function formatFileSize(bytes) {
  if (typeof bytes !== "number" || Number.isNaN(bytes) || bytes < 0) return "--";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function sortFinderItems(items, sortBy = "name", sortDir = "asc") {
  const dir = sortDir === "desc" ? -1 : 1;
  return [...items].sort((a, b) => {
    // Folders always appear before files when sorting by name or kind
    if (a.type === "folder" && b.type !== "folder") return -1;
    if (a.type !== "folder" && b.type === "folder") return 1;

    if (sortBy === "size") {
      const sa = typeof a.sizeBytes === "number" ? a.sizeBytes : -1;
      const sb = typeof b.sizeBytes === "number" ? b.sizeBytes : -1;
      if (sa !== sb) return (sa - sb) * dir;
    }

    if (sortBy === "kind") {
      const ka = (a.kindLabel || a.type || "").toLowerCase();
      const kb = (b.kindLabel || b.type || "").toLowerCase();
      const cmp = ka.localeCompare(kb);
      if (cmp !== 0) return cmp * dir;
    }

    return a.name.localeCompare(b.name) * dir;
  });
}

export function loadRecentIds() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string" && FINDER_NODES[id] && FINDER_NODES[id].type !== "folder");
  } catch {
    return [];
  }
}

export function recordRecentId(id) {
  if (!id || !FINDER_NODES[id] || FINDER_NODES[id].type === "folder") {
    return loadRecentIds();
  }
  const current = loadRecentIds().filter((item) => item !== id);
  const next = [id, ...current].slice(0, MAX_RECENTS);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export async function checkPublicAssetAvailable(assetUrl) {
  if (!isSafePublicAssetUrl(assetUrl) || !assetUrl.startsWith("/")) {
    return false;
  }
  if (assetAvailabilityCache.has(assetUrl)) {
    return assetAvailabilityCache.get(assetUrl);
  }
  try {
    const res = await fetch(assetUrl, { method: "HEAD" });
    const ok = res.ok;
    assetAvailabilityCache.set(assetUrl, ok);
    return ok;
  } catch {
    return false;
  }
}

export function triggerDownload(node) {
  if (!node?.downloadable || !isSafePublicAssetUrl(node.assetUrl)) return false;
  if (typeof document === "undefined") return false;
  const link = document.createElement("a");
  link.href = node.assetUrl;
  link.download = node.name;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export async function copyToClipboard(text) {
  if (!text) return false;
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  return false;
}
