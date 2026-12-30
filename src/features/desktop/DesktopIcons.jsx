import React from "react";
import { useTranslation } from "react-i18next";

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", sans-serif';

const MyJourneyIcon = () => (
  <div className="relative">
    <img
      src="/images/my-journey.svg"
      alt=""
      draggable="false"
      className="h-11 w-11 select-none object-contain drop-shadow-[0_6px_16px_rgba(91,52,232,0.5)] transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14"
    />
    {/* Live indicator dot */}
    <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center">
      <span
        className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-50"
        style={{ animationDuration: "2.4s" }}
      />
      <span
        className="relative inline-flex h-2 w-2 rounded-full bg-violet-300"
        style={{ boxShadow: "0 0 0 0.5px rgba(255,255,255,0.5), 0 0 6px rgba(167,139,250,0.9)" }}
      />
    </span>
  </div>
);

const FolderIcon = () => (
  <img
    src="/images/projects-folder-icon.svg"
    alt=""
    draggable="false"
    className="h-11 w-11 select-none object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14"
  />
);

const DesktopIcons = ({ WindowState, setWindowState, setActiveWindow, onOpenStory }) => {
  const { t } = useTranslation();
  const openApp = (name) => {
    if (name === "myjourney") {
      onOpenStory?.();
      return;
    }
    setWindowState((prev) => ({ ...prev, [name]: true }));
    if (setActiveWindow) setActiveWindow(name);
    window.dispatchEvent(new CustomEvent("portfolio:restore-window", { detail: name }));
  };

  const icons = [
    {
      id: "myjourney",
      label: "My Journey",
      isPrimary: true,
      icon: <MyJourneyIcon />,
    },
    {
      id: "projects",
      label: t("projects"),
      badge: "13 Repos",
      icon: <FolderIcon />,
    },
  ];

  return (
    <div
      className="absolute left-3 top-11 z-10 flex select-none flex-col gap-2.5 sm:left-5 sm:top-12 sm:gap-3.5"
      style={{ fontFamily: FONT_STACK }}
    >
      {icons.map((item) => (
        <button
          key={item.id}
          type="button"
          data-tour-target={item.id === "myjourney" ? "my-journey" : item.id}
          onClick={() => openApp(item.id)}
          aria-label={item.label}
          className="group flex w-[76px] cursor-pointer flex-col items-center gap-1.5 rounded-[12px] p-1 text-center focus-visible:outline-none sm:w-[84px]"
        >
          {/* Icon tile: soft glass selection plate on hover / press / keyboard focus */}
          <span className="flex items-center justify-center rounded-[15px] p-1.5 ring-1 ring-transparent transition-all duration-150 group-hover:bg-white/[0.11] group-hover:ring-white/[0.14] group-active:bg-white/[0.2] group-focus-visible:bg-white/[0.18] group-focus-visible:ring-white/40">
            {item.icon}
          </span>

          {/* Label: white with crisp shadow, blue pill while pressed or focused */}
          <span
            className="line-clamp-2 max-w-full rounded-[5px] px-1.5 py-[1px] text-[11px] font-medium tracking-[-0.01em] leading-[14px] text-white/95 transition-colors duration-100 group-active:bg-[#0a84ff] group-focus-visible:bg-[#0a84ff] sm:text-[12px] sm:leading-[15px]"
            style={{ textShadow: "0 1px 4px rgba(0,0,0,0.75), 0 0 1px rgba(0,0,0,0.5)" }}
          >
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export default DesktopIcons;