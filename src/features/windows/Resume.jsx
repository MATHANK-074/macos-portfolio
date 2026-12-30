import { useEffect, useState } from "react";
import MacWindow from "./MacWindow";
import { ExternalLink, Download, FileWarning } from "lucide-react";
import { resumeConfig } from "../../data/resume.js";

const Resume = ({
  windowName,
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) => {
  const [pdfAvailable, setPdfAvailable] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch(resumeConfig.url, { method: "HEAD", cache: "no-store" })
      .then((res) => {
        const contentType = res.headers.get("content-type") || "";
        if (!cancelled) {
          setPdfAvailable(res.ok && contentType.toLowerCase().includes("pdf"));
        }
      })
      .catch(() => {
        if (!cancelled) setPdfAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      WindowState={WindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title={resumeConfig.title}
      initialWidth={750}
      initialHeight={550}
    >
      <div className="flex h-full w-full flex-col bg-[#10141a] text-[#dce2eb]">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#2a313c] bg-[#141922] px-3 py-2.5 text-xs text-[#a2adba] sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <img src="/doc-icons/pdf.svg" alt="" className="h-5 w-5 shrink-0" />
            <span className="truncate max-w-[160px] sm:max-w-none text-[11px] sm:text-xs">
              {resumeConfig.filename}
            </span>
          </div>
          {pdfAvailable && (
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={resumeConfig.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-[#343d49] bg-[#1a2029] px-3 py-2 text-xs font-medium text-[#c8d0db] transition-colors hover:bg-[#252d38] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a6b7ff]"
                title="Open in new tab"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in New Tab
              </a>
              <a
                href={resumeConfig.url}
                download={resumeConfig.filename}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg bg-[#d5defd] px-3 py-2 text-xs font-semibold text-[#19233a] transition-colors hover:bg-[#bdcbff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a6b7ff]"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            </div>
          )}
        </div>

        {pdfAvailable === false ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#303a47] bg-[#171d26] text-[#e0c989]">
              <FileWarning className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-white">
              Updated Resume PDF Not Found
            </h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9ba6b4]">
              Place{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#d5defd]">
                {resumeConfig.filename}
              </code>{" "}
              inside{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#d5defd]">
                public/documents/
              </code>{" "}
              to enable preview and download.
            </p>
          </div>
        ) : (
          <iframe
            className="min-h-0 w-full flex-1 bg-[#10141a]"
            src={resumeConfig.url}
            title={resumeConfig.title}
          />
        )}
      </div>
    </MacWindow>
  );
};

export default Resume;
