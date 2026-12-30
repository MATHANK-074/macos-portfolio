import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Eye, FolderOpen, Download, Copy, Info, ExternalLink, ShieldCheck } from "lucide-react";

export default function FinderContextMenu({
  menu,
  onClose,
  onOpen,
  onQuickLook,
  onDownload,
  onCopyLink,
  onGetInfo,
}) {
  useEffect(() => {
    if (!menu) return;
    const close = () => onClose();
    window.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menu, onClose]);

  if (!menu?.item) return null;
  const { item, x, y } = menu;

  const style = {
    left: Math.max(8, Math.min(x, (typeof window !== "undefined" ? window.innerWidth : 800) - 190)),
    top: Math.max(8, Math.min(y, (typeof window !== "undefined" ? window.innerHeight : 600) - 210)),
  };

  const menuEl = (
    <div
      style={style}
      className="fixed z-[9999] w-44 py-1.5 rounded-lg bg-[#2a2a30]/95 backdrop-blur-xl border border-white/15 shadow-2xl text-xs text-white/90"
      onClick={(e) => e.stopPropagation()}
      role="menu"
    >
      <button
        type="button"
        onClick={() => {
          onOpen(item);
          onClose();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-[#31a9f3] hover:text-white text-left transition-colors"
      >
        {item.type === "external-credential" ? (
          <ExternalLink className="w-3.5 h-3.5" />
        ) : (
          <FolderOpen className="w-3.5 h-3.5" />
        )}
        <span>{item.type === "external-credential" ? "View Credential" : "Open"}</span>
      </button>

      {item.credentialUrl && (
        <a
          href={item.credentialUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClose}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-[#31a9f3] hover:text-white text-left transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Verify Credential</span>
        </a>
      )}

      {item.type !== "folder" && item.previewable && (
        <button
          type="button"
          onClick={() => {
            onQuickLook(item);
            onClose();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-[#31a9f3] hover:text-white text-left transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Quick Look</span>
        </button>
      )}

      {item.downloadable && (
        <button
          type="button"
          onClick={() => {
            onDownload(item);
            onClose();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-[#31a9f3] hover:text-white text-left transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          onCopyLink(item);
          onClose();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-[#31a9f3] hover:text-white text-left transition-colors"
      >
        <Copy className="w-3.5 h-3.5" />
        <span>Copy Link</span>
      </button>

      <div className="my-1 border-t border-white/10" />

      <button
        type="button"
        onClick={() => {
          onGetInfo(item);
          onClose();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-[#31a9f3] hover:text-white text-left transition-colors"
      >
        <Info className="w-3.5 h-3.5" />
        <span>Get Info</span>
      </button>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(menuEl, document.body) : menuEl;
}
