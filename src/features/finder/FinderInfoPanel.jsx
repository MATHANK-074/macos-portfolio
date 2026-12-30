import { X, Download, Copy, ExternalLink, Folder, FileText, FileCode2, Link2, ShieldCheck } from "lucide-react";
import { getVirtualPath } from "../../data/finderFileSystem.js";
import { formatFileSize } from "./finderUtils.js";
import IssuerBadgeIcon from "./IssuerBadgeIcon.jsx";

function InfoIcon({ item }) {
  if (item.brandKey && item.type !== "folder") {
    return <IssuerBadgeIcon brandKey={item.brandKey} className="w-8 h-8" />;
  }
  if (item.type === "folder") return <Folder className="w-8 h-8 text-[#31a9f3]" />;
  if (item.type === "external-link") return <Link2 className="w-8 h-8 text-emerald-400" />;
  if (item.mimeType === "application/pdf") return <FileText className="w-8 h-8 text-rose-400" />;
  return <FileCode2 className="w-8 h-8 text-sky-300" />;
}

export default function FinderInfoPanel({ item, onClose, onDownload, onCopyLink }) {
  if (!item) return null;
  const virtualPath = getVirtualPath(item.id);

  return (
    <aside
      className="w-64 shrink-0 border-l border-white/10 bg-[#1c1c21] p-4 flex flex-col gap-4 overflow-y-auto text-xs text-white/85"
      aria-label="Get Info"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <InfoIcon item={item} />
          <div className="min-w-0">
            <h4 className="font-semibold text-white truncate">{item.name}</h4>
            <p className="text-[11px] text-white/50">{item.kindLabel || item.type}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Info"
          className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="space-y-2.5 border-t border-white/10 pt-3">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-white/40 block">Where</span>
          <span className="text-white/80 break-all">{virtualPath}</span>
        </div>

        {item.issuer && (
          <div>
            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Issuer</span>
            <span className="text-white/80">{item.issuer}</span>
          </div>
        )}

        {item.issueDateLabel && (
          <div>
            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Issued</span>
            <span className="text-white/80">{item.issueDateLabel}</span>
          </div>
        )}

        {item.expirationLabel && (
          <div>
            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Expiration</span>
            <span className="text-white/80">{item.expirationLabel}</span>
          </div>
        )}

        {typeof item.sizeBytes === "number" && (
          <div>
            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Size</span>
            <span className="text-white/80">{formatFileSize(item.sizeBytes)}</span>
          </div>
        )}

        {item.description && (
          <div>
            <span className="text-[10px] uppercase tracking-wider text-white/40 block">Description</span>
            <p className="text-white/75 leading-relaxed">{item.description}</p>
          </div>
        )}

        {item.tags?.length > 0 && (
          <div>
            <span className="text-[10px] uppercase tracking-wider text-white/40 block mb-1">Tags</span>
            <div className="flex flex-wrap gap-1">
              {item.tags.slice(0, 8).map((tag) => (
                <span
                  key={tag}
                  className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-white/75"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto pt-3 border-t border-white/10 flex flex-col gap-2">
        {item.downloadable && (
          <button
            type="button"
            onClick={() => onDownload(item)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-[#31a9f3]/20 hover:bg-[#31a9f3]/30 text-[#72c7fa] border border-[#31a9f3]/30 font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        )}

        {(item.type === "external-link" || item.type === "external-credential") && item.assetUrl && (
          <a
            href={item.assetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-[#31a9f3]/20 hover:bg-[#31a9f3]/30 text-[#72c7fa] border border-[#31a9f3]/30 font-medium transition-colors"
          >
            {item.type === "external-credential" ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                Verify Credential
              </>
            ) : (
              <>
                <ExternalLink className="w-3.5 h-3.5" />
                Open Link
              </>
            )}
          </a>
        )}

        <button
          type="button"
          onClick={() => onCopyLink(item)}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/15 text-white font-medium transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          Copy Link
        </button>
      </div>
    </aside>
  );
}
