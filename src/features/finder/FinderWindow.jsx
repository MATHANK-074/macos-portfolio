import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  LayoutGrid,
  List,
  Search,
  Folder,
  FileText,
  FileCode2,
  Link2,
  Clock,
  Download,
  Award,
  GraduationCap,
  FolderGit2,
  HardDrive,
  Eye,
  Info,
  PanelLeft,
  X,
} from "lucide-react";
import MacWindow from "../windows/MacWindow";
import {
  SIDEBAR_ITEMS,
  getBreadcrumbs,
  getChildren,
  getNodeById,
  getNodeShareUrl,
  searchFinderNodes,
} from "../../data/finderFileSystem.js";
import {
  copyToClipboard,
  formatFileSize,
  loadRecentIds,
  recordRecentId,
  sortFinderItems,
  triggerDownload,
} from "./finderUtils.js";
import FinderQuickLook from "./FinderQuickLook.jsx";
import FinderContextMenu from "./FinderContextMenu.jsx";
import FinderInfoPanel from "./FinderInfoPanel.jsx";
import IssuerBadgeIcon from "./IssuerBadgeIcon.jsx";

function SidebarIcon({ id, className = "w-4 h-4" }) {
  switch (id) {
    case "recents":
      return <Clock className={`${className} text-sky-400`} />;
    case "portfolio":
      return <HardDrive className={`${className} text-[#31a9f3]`} />;
    case "projects":
      return <FolderGit2 className={`${className} text-[#31a9f3]`} />;
    case "documents":
      return <FileText className={`${className} text-[#31a9f3]`} />;
    case "certificates":
      return <Award className={`${className} text-[#31a9f3]`} />;
    case "achievements":
      return <Award className={`${className} text-amber-400`} />;
    case "education":
      return <GraduationCap className={`${className} text-[#31a9f3]`} />;
    case "downloads":
      return <Download className={`${className} text-emerald-400`} />;
    default:
      return <Folder className={`${className} text-[#31a9f3]`} />;
  }
}

function ItemIcon({ item, size = "md" }) {
  const cls = size === "lg" ? "w-10 h-10" : "w-4 h-4 shrink-0";
  if (item.type === "folder") {
    if (item.brandKey && size === "lg") {
      return (
        <div className="relative inline-flex items-center justify-center">
          <Folder className={`${cls} text-[#31a9f3] fill-[#31a9f3]/20`} />
          <div className="absolute -bottom-1 -right-1 rounded-full bg-[#18181c] p-0.5 border border-white/10">
            <IssuerBadgeIcon brandKey={item.brandKey} className="w-4 h-4" />
          </div>
        </div>
      );
    }
    return <Folder className={`${cls} text-[#31a9f3] fill-[#31a9f3]/20`} />;
  }
  if (item.type === "external-credential") {
    return item.brandKey ? (
      <IssuerBadgeIcon brandKey={item.brandKey} className={cls} />
    ) : (
      <Award className={`${cls} text-amber-400`} />
    );
  }
  if (item.type === "external-link") return <Link2 className={`${cls} text-emerald-400`} />;
  if (item.mimeType === "application/pdf") return <FileText className={`${cls} text-rose-400`} />;
  return <FileCode2 className={`${cls} text-sky-300`} />;
}

export default function FinderWindow({
  setWindowState,
  activeWindow,
  setActiveWindow,
  onOpenApp,
}) {
  const [history, setHistory] = useState(["portfolio"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [quickLookItem, setQuickLookItem] = useState(null);
  const [infoItem, setInfoItem] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [recentIds, setRecentIds] = useState(() => loadRecentIds());
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 640 : true
  );
  const [statusNotice, setStatusNotice] = useState("");

  const searchInputRef = useRef(null);
  const containerRef = useRef(null);
  const currentFolderId = history[historyIndex] || "portfolio";
  const currentFolder = useMemo(() => getNodeById(currentFolderId), [currentFolderId]);

  const showNotice = useCallback((msg) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? "" : prev));
    }, 2200);
  }, []);

  const navigateTo = useCallback(
    (folderId) => {
      const target = getNodeById(folderId);
      if (!target || target.type !== "folder") return;
      setSearchQuery("");
      setSelectedId(null);
      setContextMenu(null);
      setHistory((prev) => {
        if (prev[historyIndex] === folderId) return prev;
        const sliced = prev.slice(0, historyIndex + 1);
        const next = [...sliced, folderId];
        setHistoryIndex(next.length - 1);
        return next;
      });
    },
    [historyIndex]
  );

  // Allow Terminal / Spotlight to open Finder at a specific folder or preview an item
  useEffect(() => {
    const handler = (e) => {
      const { folderId, itemId } = e.detail || {};
      if (folderId && getNodeById(folderId)) {
        navigateTo(folderId);
      }
      if (itemId) {
        const node = getNodeById(itemId);
        if (node) {
          if (node.parentId) navigateTo(node.parentId);
          setSelectedId(node.id);
          if (node.previewable) {
            setQuickLookItem(node);
            setRecentIds(recordRecentId(node.id));
          }
        }
      }
    };
    window.addEventListener("portfolio:open-finder", handler);
    return () => window.removeEventListener("portfolio:open-finder", handler);
  }, [navigateTo]);

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;
  const canGoUp = Boolean(currentFolder?.parentId);

  const goBack = useCallback(() => {
    if (!canGoBack) return;
    setHistoryIndex((i) => i - 1);
    setSelectedId(null);
  }, [canGoBack]);

  const goForward = useCallback(() => {
    if (!canGoForward) return;
    setHistoryIndex((i) => i + 1);
    setSelectedId(null);
  }, [canGoForward]);

  const goUp = useCallback(() => {
    if (!currentFolder?.parentId) return;
    navigateTo(currentFolder.parentId);
  }, [currentFolder, navigateTo]);

  const items = useMemo(() => {
    const base = searchQuery.trim()
      ? searchFinderNodes(searchQuery)
      : getChildren(currentFolderId, { recentIds });
    return sortFinderItems(base, sortBy, sortDir);
  }, [searchQuery, currentFolderId, recentIds, sortBy, sortDir]);

  const breadcrumbs = useMemo(() => getBreadcrumbs(currentFolderId), [currentFolderId]);

  const selectedItem = useMemo(
    () => items.find((it) => it.id === selectedId) || null,
    [items, selectedId]
  );

  const handleOpenItem = useCallback(
    (item) => {
      if (!item) return;
      if (item.type === "folder") {
        navigateTo(item.id);
        return;
      }
      setRecentIds(recordRecentId(item.id));
      if ((item.type === "external-link" || item.type === "external-credential") && (item.credentialUrl || item.assetUrl)) {
        window.open(item.credentialUrl || item.assetUrl, "_blank", "noopener,noreferrer");
        showNotice(`Opened ${item.name}`);
        return;
      }
      if (item.previewable) {
        setQuickLookItem(item);
      } else if (item.openAppId && onOpenApp) {
        onOpenApp(item.openAppId);
      }
    },
    [navigateTo, onOpenApp, showNotice]
  );

  const handleDownload = useCallback(
    (item) => {
      if (triggerDownload(item)) {
        setRecentIds(recordRecentId(item.id));
        showNotice(`Downloading ${item.name}`);
      }
    },
    [showNotice]
  );

  const handleCopyLink = useCallback(
    async (item) => {
      const url = getNodeShareUrl(item);
      const ok = await copyToClipboard(url);
      showNotice(ok ? "Link copied to clipboard" : "Unable to copy link");
      return ok;
    },
    [showNotice]
  );

  // Scoped keyboard shortcuts when Finder is active
  useEffect(() => {
    if (activeWindow !== "finder") return;

    const onKeyDown = (e) => {
      const isMod = e.metaKey || e.ctrlKey;
      const inInput =
        document.activeElement === searchInputRef.current ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);

      if (e.key === "Escape") {
        if (quickLookItem) {
          e.preventDefault();
          setQuickLookItem(null);
          return;
        }
        if (contextMenu) {
          setContextMenu(null);
          return;
        }
        if (infoItem) {
          setInfoItem(null);
          return;
        }
        if (searchQuery) {
          setSearchQuery("");
          searchInputRef.current?.blur();
          return;
        }
      }

      if (isMod && e.key.toLowerCase() === "f") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (inInput) return;

      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        goBack();
        return;
      }
      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        goForward();
        return;
      }

      if (isMod && e.key.toLowerCase() === "c" && selectedItem) {
        e.preventDefault();
        handleCopyLink(selectedItem);
        return;
      }

      if (!items.length) return;
      const idx = items.findIndex((it) => it.id === selectedId);

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        const next = idx < 0 ? 0 : Math.min(idx + 1, items.length - 1);
        setSelectedId(items[next].id);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = idx <= 0 ? 0 : idx - 1;
        setSelectedId(items[prev].id);
      } else if (e.key === "Enter" && selectedItem) {
        e.preventDefault();
        handleOpenItem(selectedItem);
      } else if (e.key === " " && selectedItem && selectedItem.type !== "folder") {
        e.preventDefault();
        setQuickLookItem((cur) => (cur?.id === selectedItem.id ? null : selectedItem));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeWindow,
    quickLookItem,
    contextMenu,
    infoItem,
    searchQuery,
    selectedItem,
    selectedId,
    items,
    goBack,
    goForward,
    handleCopyLink,
    handleOpenItem,
  ]);

  const sidebarGroups = ["Favorites", "Folders", "Collections"];

  return (
    <MacWindow
      windowName="finder"
      title={searchQuery.trim() ? `Finder — Search "${searchQuery.trim()}"` : `Finder — ${currentFolder?.name || "Portfolio"}`}
      setWindowState={setWindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      initialWidth={920}
      initialHeight={580}
      initialX={130}
      initialY={72}
    >
      <div
        ref={containerRef}
        className="flex flex-col h-full bg-[#18181c] text-white select-none overflow-hidden"
        onClick={() => setContextMenu(null)}
      >
        {/* Top Finder Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#232328] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle Sidebar"
              title="Toggle Sidebar"
              className="p-1.5 rounded-md hover:bg-white/10 text-white/75 hover:text-white transition-colors"
            >
              <PanelLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center bg-white/5 rounded-md border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={goBack}
                disabled={!canGoBack}
                aria-label="Back"
                className="p-1.5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goForward}
                disabled={!canGoForward}
                aria-label="Forward"
                className="p-1.5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors border-l border-white/10"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={goUp}
              disabled={!canGoUp}
              aria-label="Parent Folder"
              title="Enclosing Folder"
              className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>

            <span className="text-xs sm:text-sm font-semibold text-white/95 truncate ml-1">
              {searchQuery.trim() ? "Search Results" : currentFolder?.name || "Portfolio"}
            </span>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* View Toggle */}
            <div className="flex items-center bg-white/5 rounded-md border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid View"
                className={`p-1 rounded ${viewMode === "grid" ? "bg-[#31a9f3]/25 text-[#72c7fa]" : "text-white/65 hover:text-white"}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List View"
                className={`p-1 rounded ${viewMode === "list" ? "bg-[#31a9f3]/25 text-[#72c7fa]" : "text-white/65 hover:text-white"}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Sort */}
            <select
              aria-label="Sort items"
              value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [by, dir] = e.target.value.split(":");
                setSortBy(by);
                setSortDir(dir);
              }}
              className="bg-white/5 border border-white/10 rounded-md px-2 py-1 text-[11px] text-white/85 focus:outline-none focus:border-[#31a9f3]"
            >
              <option value="name:asc" className="bg-[#232328]">Name (A–Z)</option>
              <option value="name:desc" className="bg-[#232328]">Name (Z–A)</option>
              <option value="kind:asc" className="bg-[#232328]">Kind</option>
              <option value="size:desc" className="bg-[#232328]">Size</option>
            </select>

            {/* Quick Look & Info */}
            <button
              type="button"
              disabled={!selectedItem || selectedItem.type === "folder"}
              onClick={() => selectedItem && setQuickLookItem(selectedItem)}
              aria-label="Quick Look"
              title="Quick Look (Space)"
              className="p-1.5 rounded-md bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={!selectedItem}
              onClick={() =>
                selectedItem && setInfoItem((cur) => (cur?.id === selectedItem.id ? null : selectedItem))
              }
              aria-label="Get Info"
              title="Get Info"
              className={`p-1.5 rounded-md border transition-colors disabled:opacity-30 disabled:pointer-events-none ${
                infoItem ? "bg-[#31a9f3]/25 border-[#31a9f3]/40 text-[#72c7fa]" : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <Info className="w-3.5 h-3.5" />
            </button>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/45 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search portfolio files..."
                aria-label="Search portfolio files"
                className="w-36 sm:w-48 pl-8 pr-6 py-1 rounded-md bg-black/30 border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#31a9f3]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Split Area */}
        <div className="flex flex-1 min-h-0 overflow-hidden relative">
          {/* Sidebar */}
          {sidebarOpen && (
            <aside
              className="w-44 sm:w-48 shrink-0 bg-[#1e1e23]/95 border-r border-white/10 p-2.5 overflow-y-auto flex flex-col gap-3"
              aria-label="Finder Sidebar"
            >
              {sidebarGroups.map((group) => {
                const groupItems = SIDEBAR_ITEMS.filter((it) => it.group === group);
                return (
                  <div key={group}>
                    <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-wider text-white/40">
                      {group}
                    </div>
                    <div className="space-y-0.5">
                      {groupItems.map((nav) => {
                        const active = !searchQuery.trim() && currentFolderId === nav.id;
                        return (
                          <button
                            key={nav.id}
                            type="button"
                            onClick={() => navigateTo(nav.id)}
                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-colors text-left ${
                              active
                                ? "bg-[#31a9f3]/25 text-white"
                                : "text-white/75 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            <SidebarIcon id={nav.id} className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{nav.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </aside>
          )}

          {/* Content Area */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* Breadcrumb Bar */}
            {!searchQuery.trim() && (
              <div className="flex items-center gap-1 px-3 py-1.5 bg-[#1a1a1f] border-b border-white/5 text-[11px] text-white/55 overflow-x-auto shrink-0">
                {breadcrumbs.map((crumb, idx) => (
                  <div key={crumb.id} className="flex items-center gap-1 shrink-0">
                    {idx > 0 && <span className="text-white/30">/</span>}
                    <button
                      type="button"
                      onClick={() => navigateTo(crumb.id)}
                      className={`px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors ${
                        idx === breadcrumbs.length - 1 ? "text-white/90 font-medium" : "text-white/55"
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* File Canvas */}
            <div
              className="flex-1 overflow-y-auto p-3 sm:p-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) setSelectedId(null);
              }}
            >
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-2 py-12 px-4">
                  <Folder className="w-10 h-10 text-white/20" />
                  <p className="text-sm font-medium text-white/75">
                    {searchQuery.trim()
                      ? `No results for "${searchQuery.trim()}"`
                      : currentFolder?.emptyMessage || "This folder is empty."}
                  </p>
                  {currentFolderId === "certificates" && !searchQuery.trim() && (
                    <p className="text-xs text-white/45 max-w-sm">
                      Public certificate files will appear here when added to the portfolio assets.
                    </p>
                  )}
                </div>
              ) : viewMode === "grid" ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {items.map((item) => {
                    const selected = selectedId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(item.id);
                          setContextMenu(null);
                          if (e.nativeEvent.pointerType === "touch") {
                            handleOpenItem(item);
                          }
                        }}
                        onDoubleClick={() => handleOpenItem(item)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedId(item.id);
                          setContextMenu({ item, x: e.clientX, y: e.clientY });
                        }}
                        className={`group flex flex-col items-center text-center p-3 rounded-xl border transition-all ${
                          selected
                            ? "bg-[#31a9f3]/20 border-[#31a9f3]/50"
                            : "bg-white/[0.02] border-transparent hover:bg-white/[0.06] hover:border-white/10"
                        }`}
                      >
                        <div className="mb-2 transition-transform group-hover:scale-105">
                          <ItemIcon item={item} size="lg" />
                        </div>
                        <span className="text-xs font-medium text-white/90 line-clamp-2 break-words w-full">
                          {item.name}
                        </span>
                        <span className="text-[10px] text-white/45 mt-0.5 truncate w-full">
                          {item.kindLabel || item.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="divide-y divide-white/5 border border-white/10 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-12 gap-2 px-3 py-1.5 bg-white/[0.03] text-[10px] uppercase tracking-wider text-white/45 font-semibold">
                    <span className="col-span-6">Name</span>
                    <span className="col-span-4">Kind</span>
                    <span className="col-span-2 text-right">Size</span>
                  </div>
                  {items.map((item) => {
                    const selected = selectedId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(item.id);
                          setContextMenu(null);
                          if (e.nativeEvent.pointerType === "touch") {
                            handleOpenItem(item);
                          }
                        }}
                        onDoubleClick={() => handleOpenItem(item)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedId(item.id);
                          setContextMenu({ item, x: e.clientX, y: e.clientY });
                        }}
                        className={`w-full grid grid-cols-12 gap-2 items-center px-3 py-2 text-left text-xs transition-colors ${
                          selected ? "bg-[#31a9f3]/25 text-white" : "hover:bg-white/[0.05] text-white/85"
                        }`}
                      >
                        <span className="col-span-6 flex items-center gap-2 min-w-0">
                          <ItemIcon item={item} size="sm" />
                          <span className="truncate font-medium">{item.name}</span>
                        </span>
                        <span className="col-span-4 truncate text-white/55 text-[11px]">
                          {item.kindLabel || item.type}
                        </span>
                        <span className="col-span-2 text-right text-white/50 text-[11px]">
                          {formatFileSize(item.sizeBytes)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Inspector */}
          {infoItem && (
            <FinderInfoPanel
              item={infoItem}
              onClose={() => setInfoItem(null)}
              onDownload={handleDownload}
              onCopyLink={handleCopyLink}
            />
          )}
        </div>

        {/* Bottom Status Bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#202026] border-t border-white/10 text-[11px] text-white/55 shrink-0">
          <span>
            {items.length} {items.length === 1 ? "item" : "items"}
            {selectedItem ? ` · Selected: ${selectedItem.name}` : ""}
          </span>
          <span className="text-[#72c7fa] truncate">
            {statusNotice || "Read-only Portfolio Explorer"}
          </span>
        </div>
      </div>

      {/* Context Menu */}
      <FinderContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
        onOpen={handleOpenItem}
        onQuickLook={(item) => setQuickLookItem(item)}
        onDownload={handleDownload}
        onCopyLink={handleCopyLink}
        onGetInfo={(item) => setInfoItem(item)}
      />

      {/* Quick Look Modal */}
      <FinderQuickLook
        key={quickLookItem?.id || "none"}
        item={quickLookItem}
        onClose={() => setQuickLookItem(null)}
        onDownload={handleDownload}
        onCopyLink={handleCopyLink}
        onOpenApp={onOpenApp}
      />
    </MacWindow>
  );
}
