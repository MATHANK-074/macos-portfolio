import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Download, ExternalLink, Copy, Check, FileWarning, ArrowUpRight, ShieldCheck } from "lucide-react";
import { isSafePublicAssetUrl } from "../../data/finderFileSystem.js";
import { checkPublicAssetAvailable, formatFileSize } from "./finderUtils.js";
import IssuerBadgeIcon from "./IssuerBadgeIcon.jsx";

export default function FinderQuickLook({
  item,
  onClose,
  onDownload,
  onCopyLink,
  onOpenApp,
}) {
  const [asyncResult, setAsyncResult] = useState({ itemId: null, status: "idle", text: null });
  const [copied, setCopied] = useState(false);

  const isVirtualDoc = item?.type === "virtual-doc";
  const isExternalLink = item?.type === "external-link";
  const isPublicAsset = Boolean(item?.sourceType === "public-asset" && item?.assetUrl);

  useEffect(() => {
    if (!item || isVirtualDoc || isExternalLink) return;
    if (!isPublicAsset || !isSafePublicAssetUrl(item.assetUrl)) return;

    let cancelled = false;

    if (item.mimeType?.startsWith("text/") || item.mimeType === "text/markdown") {
      fetch(item.assetUrl)
        .then((res) => {
          if (!res.ok) throw new Error("Missing asset");
          return res.text();
        })
        .then((txt) => {
          if (!cancelled) {
            setAsyncResult({ itemId: item.id, status: "ready", text: txt });
          }
        })
        .catch(() => {
          if (!cancelled) {
            setAsyncResult({ itemId: item.id, status: "missing", text: null });
          }
        });
    } else {
      checkPublicAssetAvailable(item.assetUrl).then((ok) => {
        if (!cancelled) {
          setAsyncResult({ itemId: item.id, status: ok ? "ready" : "missing", text: null });
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [item, isVirtualDoc, isExternalLink, isPublicAsset]);

  if (!item) return null;

  let assetStatus = "missing";
  let textContent = null;
  if (isVirtualDoc) {
    assetStatus = "ready";
    textContent = item.content || "";
  } else if (isExternalLink) {
    assetStatus = "ready";
  } else if (isPublicAsset && isSafePublicAssetUrl(item.assetUrl)) {
    if (asyncResult.itemId === item.id) {
      assetStatus = asyncResult.status;
      textContent = asyncResult.text;
    } else {
      assetStatus = "loading";
    }
  }

  const handleCopy = async () => {
    const ok = await onCopyLink(item);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick Look: ${item.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-xl bg-[#1e1e22] border border-white/15 shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 bg-[#26262b] border-b border-white/10">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white truncate">{item.name}</h3>
            <p className="text-[11px] text-white/55 truncate">
              {item.kindLabel || "Document"}
              {typeof item.sizeBytes === "number" ? ` · ${formatFileSize(item.sizeBytes)}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {item.openAppId && (
              <button
                type="button"
                onClick={() => {
                  onOpenApp?.(item.openAppId);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white/10 hover:bg-white/15 text-white transition-colors"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Open App</span>
              </button>
            )}

            {item.credentialUrl && item.type !== "external-credential" && (
              <a
                href={item.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Verify Credential</span>
              </a>
            )}

            {item.downloadable && (
              <button
                type="button"
                onClick={() => onDownload(item)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#31a9f3]/20 hover:bg-[#31a9f3]/30 text-[#72c7fa] border border-[#31a9f3]/30 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white/10 hover:bg-white/15 text-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copied ? "Copied" : "Copy Link"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Quick Look"
              className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-auto p-4 bg-[#16161a]">
          {assetStatus === "loading" && (
            <div className="flex items-center justify-center h-64 text-sm text-white/60">
              Loading preview...
            </div>
          )}

          {assetStatus === "missing" && (
            <div className="flex flex-col items-center justify-center h-64 text-center gap-2 px-4">
              <FileWarning className="w-8 h-8 text-amber-400" />
              <p className="text-sm font-medium text-white">Document could not be loaded</p>
              <p className="text-xs text-white/55 max-w-md">
                The requested public asset is unavailable or cannot be previewed inline.
              </p>
            </div>
          )}

          {assetStatus === "ready" && item.mimeType === "application/pdf" && (
            <div className="flex flex-col gap-3">
              <iframe
                src={item.assetUrl}
                title={item.name}
                className="w-full h-[55vh] rounded-lg border border-white/10 bg-white"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
                <span>If the inline PDF viewer is blocked on mobile, open it in a new tab.</span>
                <a
                  href={item.assetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#72c7fa] hover:underline"
                >
                  Open PDF in new tab <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {assetStatus === "ready" && item.mimeType?.startsWith("image/") && (
            <div className="flex items-center justify-center">
              <img
                src={item.assetUrl}
                alt={item.name}
                className="max-w-full max-h-[60vh] rounded-lg object-contain border border-white/10"
              />
            </div>
          )}

          {assetStatus === "ready" && textContent !== null && (
            <pre className="whitespace-pre-wrap break-words font-mono text-xs sm:text-[13px] leading-relaxed text-white/85 bg-[#1e1e23] p-4 rounded-lg border border-white/10">
              {textContent}
            </pre>
          )}

          {assetStatus === "ready" && item.type === "external-credential" && (
            <div className="flex flex-col gap-4 p-4 sm:p-5 rounded-xl bg-[#1e1e23] border border-white/10">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  {item.brandKey && <IssuerBadgeIcon brandKey={item.brandKey} className="w-8 h-8 shrink-0 mt-0.5" />}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-white/55">
                        {item.issuer}
                      </span>
                      {item.verified && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">
                          <ShieldCheck className="w-3 h-3" />
                          Verified Credential
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-semibold text-white mt-1">{item.name}</h4>
                    <p className="text-xs text-white/55 mt-0.5">{item.classification}</p>
                  </div>
                </div>

                {item.badgeImageUrl && (
                  <img
                    src={item.badgeImageUrl}
                    alt={`${item.name} badge`}
                    className="h-16 w-auto object-contain rounded-lg border border-white/10 bg-white/5 p-1"
                  />
                )}
              </div>

              {item.description && (
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">{item.description}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-black/25 p-3 rounded-lg border border-white/5">
                {item.issueDateLabel && (
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-white/40 block">Issued</span>
                    <span className="text-white/90 font-medium">{item.issueDateLabel}</span>
                  </div>
                )}
                {item.expirationLabel && (
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-white/40 block">Expiration</span>
                    <span className="text-white/90 font-medium">{item.expirationLabel}</span>
                  </div>
                )}
              </div>

              {item.skills?.length > 0 && (
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-white/40 block mb-1.5">
                    Verified Skills
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] text-white/85"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={item.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#31a9f3] hover:bg-[#2396dc] text-white text-xs font-semibold transition-colors"
                >
                  View &amp; Verify Credential <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {assetStatus === "ready" && item.type === "external-link" && (
            <div className="flex flex-col items-start gap-4 p-4 rounded-lg bg-[#1e1e23] border border-white/10">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/45 mb-1">External Reference</p>
                <p className="text-sm text-white/90">{item.description}</p>
              </div>
              <div className="w-full p-2.5 rounded bg-black/30 border border-white/10 text-xs font-mono text-[#72c7fa] break-all">
                {item.assetUrl}
              </div>
              <a
                href={item.assetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#31a9f3] hover:bg-[#2396dc] text-white text-xs font-semibold transition-colors"
              >
                Open External Link <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modal, document.body) : modal;
}
