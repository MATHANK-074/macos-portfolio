import { useEffect, useMemo, useState } from "react";
import MacWindow from "./MacWindow";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Tag,
  CheckCircle2,
  ExternalLink,
  Check,
  X,
} from "lucide-react";
import {
  CALENDAR_CATEGORIES,
  CATEGORY_MAP,
  calendarEvents,
  formatEventLongDate,
  formatLocalDateStr,
  getUpcomingEvents,
} from "../../data/calendarEvents.js";
import { projects } from "../../data/projects.js";

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Helvetica Neue", sans-serif';
const RED = "#ff3b30"; // Calendar's accent
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const VIEWS = ["day", "week", "month"];

const pad = (n) => String(n).padStart(2, "0");
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => {
  const lastDay = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), lastDay));
};
const parseLocalDate = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const glass = {
  background: "rgba(255,255,255,0.05)",
  backdropFilter: "blur(30px) saturate(180%)",
  WebkitBackdropFilter: "blur(30px) saturate(180%)",
};

const EventChip = ({ ev, onSelect, compact }) => {
  const color = CATEGORY_MAP[ev.category]?.color || "#0A84FF";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(ev);
      }}
      className="block w-full cursor-pointer truncate rounded-[5px] py-[2px] pl-1.5 pr-1 text-left text-[11px] font-medium leading-[15px] text-white/95 transition-[filter] hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
      style={{ backgroundColor: `${color}38`, boxShadow: `inset 2.5px 0 0 ${color}` }}
      title={`${ev.displayTime} · ${ev.title}`}
    >
      {!compact && (
        <span className="mr-1 text-white/55">
          {ev.allDay ? "" : ev.displayTime.replace(" ", "")}
        </span>
      )}
      {ev.title}
    </button>
  );
};

export default function CalendarWindow({
  windowName = "calendar",
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
}) {
  const [currentDate] = useState(() => new Date());
  const [activeDate, setActiveDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState("month"); // "month" | "week" | "day"
  const [activeCategories, setActiveCategories] = useState(
    () => new Set(CALENDAR_CATEGORIES.map((c) => c.id))
  );
  const [selectedEvent, setSelectedEvent] = useState(null);

  const todayStr = useMemo(() => formatLocalDateStr(currentDate), [currentDate]);
  const activeStr = formatLocalDateStr(activeDate);

  const year = activeDate.getFullYear();
  const month = activeDate.getMonth();

  const monthName = useMemo(
    () => new Intl.DateTimeFormat("en-US", { month: "long" }).format(activeDate),
    [activeDate]
  );

  // Week of the active date (Sunday to Saturday)
  const weekDays = useMemo(() => {
    const start = addDays(activeDate, -activeDate.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      return { date: d, dateStr: formatLocalDateStr(d), day: d.getDate() };
    });
  }, [activeDate]);

  const titleParts = useMemo(() => {
    if (viewMode === "day") {
      return {
        main: new Intl.DateTimeFormat("en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }).format(activeDate),
        sub: String(year),
      };
    }
    if (viewMode === "week") {
      const first = weekDays[0].date;
      const last = weekDays[6].date;
      const fmt = (d, o) => new Intl.DateTimeFormat("en-US", o).format(d);
      const sameMonth = first.getMonth() === last.getMonth();
      return {
        main: sameMonth
          ? `${fmt(first, { month: "long" })} ${first.getDate()}–${last.getDate()}`
          : `${fmt(first, { month: "short" })} ${first.getDate()} – ${fmt(last, { month: "short" })} ${last.getDate()}`,
        sub: String(last.getFullYear()),
      };
    }
    return { main: monthName, sub: String(year) };
  }, [viewMode, activeDate, weekDays, monthName, year]);

  // Month grid
  const calendarGrid = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days = [];

    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const m = month === 0 ? 12 : month;
      const y = month === 0 ? year - 1 : year;
      days.push({ day: d, isCurrentMonth: false, dateStr: `${y}-${pad(m)}-${pad(d)}` });
    }

    for (let i = 1; i <= totalDays; i++) {
      days.push({ day: i, isCurrentMonth: true, dateStr: `${year}-${pad(month + 1)}-${pad(i)}` });
    }

    const totalCells = Math.ceil(days.length / 7) * 7;
    let nextDay = 1;
    while (days.length < totalCells) {
      const m = month + 2 > 12 ? 1 : month + 2;
      const y = month + 2 > 12 ? year + 1 : year;
      days.push({ day: nextDay, isCurrentMonth: false, dateStr: `${y}-${pad(m)}-${pad(nextDay)}` });
      nextDay++;
    }

    return days;
  }, [year, month]);

  const toggleCategory = (catId) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) {
        if (next.size > 1) next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
  };

  const handlePrev = () => {
    setActiveDate((d) =>
      viewMode === "month" ? addMonths(d, -1) : addDays(d, viewMode === "week" ? -7 : -1)
    );
  };

  const handleNext = () => {
    setActiveDate((d) =>
      viewMode === "month" ? addMonths(d, 1) : addDays(d, viewMode === "week" ? 7 : 1)
    );
  };

  const handleToday = () => {
    setActiveDate(new Date());
  };

  const filteredEvents = useMemo(
    () => calendarEvents.filter((ev) => activeCategories.has(ev.category)),
    [activeCategories]
  );

  // Max 3 upcoming events sorted chronologically
  const upcoming = useMemo(
    () => getUpcomingEvents(filteredEvents, currentDate, 3),
    [filteredEvents, currentDate]
  );

  const eventsOn = (dateStr) => filteredEvents.filter((e) => e.date === dateStr);

  // Escape closes event details
  useEffect(() => {
    if (!selectedEvent) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setSelectedEvent(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedEvent]);

  const segBtn = (active) =>
    `cursor-pointer rounded-[7px] px-3 py-[3px] text-[12px] font-medium capitalize transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff] ${
      active
        ? "bg-white/[0.18] text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
        : "text-white/55 hover:text-white"
    }`;

  const navBtn =
    "flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/[0.12] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]";

  const sheetClass = "w-full max-w-[22rem] rounded-[22px] p-5 text-white";
  const sheetStyle = {
    fontFamily: FONT_STACK,
    background: "rgba(40,40,45,0.82)",
    backdropFilter: "blur(60px) saturate(190%)",
    WebkitBackdropFilter: "blur(60px) saturate(190%)",
    boxShadow:
      "inset 0 0.5px 0 rgba(255,255,255,0.3), 0 0 0 0.5px rgba(255,255,255,0.14), 0 0 0 1px rgba(0,0,0,0.4), 0 24px 60px rgba(0,0,0,0.5)",
  };

  const linkedProject = selectedEvent?.projectId
    ? projects.find((p) => p.id === selectedEvent.projectId)
    : null;
  const linkedProjectUrl = linkedProject?.githubUrl || linkedProject?.liveUrl || null;

  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      WindowState={WindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title="Calendar"
      initialWidth={860}
      initialHeight={580}
      initialX={220}
      initialY={70}
    >
      <div
        className="relative flex h-full w-full select-none overflow-hidden text-white antialiased"
        style={{
          fontFamily: FONT_STACK,
          background: "linear-gradient(180deg, #17181c 0%, #0f1013 100%)",
        }}
      >
        {/* Sidebar */}
        <aside
          className="hidden w-[13.5rem] shrink-0 flex-col p-3 sm:flex"
          style={{ ...glass, boxShadow: "inset -0.5px 0 0 rgba(255,255,255,0.09)" }}
        >
          <p className="mb-2 px-2 text-[12px] font-semibold text-white/45">Calendars</p>

          <div className="space-y-0.5">
            {CALENDAR_CATEGORIES.map((cat) => {
              const isChecked = activeCategories.has(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => toggleCategory(cat.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left transition-colors hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                >
                  <span
                    className="flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-white transition-all"
                    style={{
                      backgroundColor: isChecked ? cat.color : "transparent",
                      boxShadow: isChecked ? "none" : `inset 0 0 0 1.5px ${cat.color}`,
                    }}
                  >
                    {isChecked && (
                      <Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden="true" />
                    )}
                  </span>
                  <span className="truncate text-[13px] text-white/90">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <p className="mb-2 mt-5 px-2 text-[12px] font-semibold text-white/45">Upcoming</p>
          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {upcoming.length === 0 && (
              <p className="px-2 text-[12px] text-white/35">No upcoming events</p>
            )}
            {upcoming.map((item) => {
              const color = CATEGORY_MAP[item.category]?.color || "#0A84FF";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedEvent(item)}
                  className="block w-full cursor-pointer rounded-[10px] p-2 pl-3 text-left transition-colors hover:bg-white/[0.1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                  style={{ backgroundColor: `${color}22`, boxShadow: `inset 3px 0 0 ${color}` }}
                >
                  <div className="truncate text-[12.5px] font-medium">{item.title}</div>
                  <div className="mt-0.5 truncate text-[11px] text-white/50">
                    {item.date} · {item.displayTime}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Toolbar */}
          <div
            className="flex shrink-0 items-center justify-between gap-2 px-4 py-2.5"
            style={{ ...glass, boxShadow: "inset 0 -0.5px 0 rgba(255,255,255,0.09)" }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <h2 className="truncate text-[17px] font-semibold tracking-[-0.02em]">
                {titleParts.main}{" "}
                <span className="font-normal text-white/45">{titleParts.sub}</span>
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div
                className="hidden rounded-[9px] bg-white/[0.07] p-0.5 ring-1 ring-inset ring-white/[0.08] sm:flex"
                role="tablist"
                aria-label="Calendar view"
              >
                {VIEWS.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="tab"
                    aria-selected={viewMode === mode}
                    onClick={() => setViewMode(mode)}
                    className={segBtn(viewMode === mode)}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="flex items-center rounded-[9px] bg-white/[0.07] p-0.5 ring-1 ring-inset ring-white/[0.08]">
                <button
                  type="button"
                  onClick={handlePrev}
                  className={navBtn}
                  title="Previous"
                  aria-label="Previous"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleToday}
                  className="h-6 cursor-pointer rounded-md px-2.5 text-[12px] font-medium text-white/85 transition-colors hover:bg-white/[0.12] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className={navBtn}
                  title="Next"
                  aria-label="Next"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* ── Month view ── */}
          {viewMode === "month" && (
            <>
              <div
                className="grid shrink-0 grid-cols-7 py-1.5 text-center text-[11.5px] font-medium text-white/40"
                style={{ boxShadow: "inset 0 -0.5px 0 rgba(255,255,255,0.08)" }}
              >
                {WEEKDAYS.map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div className="grid flex-1 grid-cols-7 grid-rows-5 gap-px overflow-y-auto bg-white/[0.07] sm:grid-rows-6">
                {calendarGrid.map((cell) => {
                  const isToday = cell.dateStr === todayStr;
                  const isSelected = cell.dateStr === activeStr;
                  const cellEvents = eventsOn(cell.dateStr);

                  return (
                    <div
                      key={cell.dateStr}
                      onClick={() => {
                        setActiveDate(parseLocalDate(cell.dateStr));
                        if (cellEvents.length > 0) {
                          setSelectedEvent(cellEvents[0]);
                        }
                      }}
                      className={`flex min-h-[64px] cursor-pointer flex-col p-1 transition-colors hover:bg-[#1b1c21] sm:min-h-[75px] sm:p-1.5 ${
                        isSelected ? "bg-[#1b1c21]" : "bg-[#15161a]"
                      } ${!cell.isCurrentMonth ? "opacity-40" : ""}`}
                    >
                      <div className="mb-1 flex justify-end">
                        <span
                          className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1 text-[12px] font-medium tabular-nums"
                          style={
                            isToday
                              ? {
                                  backgroundColor: RED,
                                  color: "#fff",
                                  boxShadow: "0 2px 8px rgba(255,59,48,0.4)",
                                }
                              : { color: "rgba(255,255,255,0.85)" }
                          }
                        >
                          {cell.day}
                        </span>
                      </div>

                      <div className="flex-1 space-y-[3px] overflow-hidden">
                        {cellEvents.slice(0, 2).map((ev) => (
                          <EventChip key={ev.id} ev={ev} onSelect={setSelectedEvent} compact />
                        ))}
                        {cellEvents.length > 2 && (
                          <p className="px-1 text-[10.5px] font-medium text-white/45">
                            +{cellEvents.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── Week view ── */}
          {viewMode === "week" && (
            <div className="grid min-h-0 flex-1 grid-cols-7 gap-px overflow-y-auto bg-white/[0.07]">
              {weekDays.map(({ dateStr, day }, i) => {
                const isToday = dateStr === todayStr;
                const dayEvents = eventsOn(dateStr);
                return (
                  <div
                    key={dateStr}
                    onClick={() => setActiveDate(parseLocalDate(dateStr))}
                    className="flex min-h-full cursor-pointer flex-col bg-[#15161a] p-1.5 transition-colors hover:bg-[#1b1c21]"
                  >
                    <div className="mb-2 flex flex-col items-center gap-1">
                      <span className="text-[11.5px] font-medium text-white/40">
                        {WEEKDAYS[i]}
                      </span>
                      <span
                        className="flex h-6 min-w-[24px] items-center justify-center rounded-full px-1 text-[13px] font-semibold tabular-nums"
                        style={
                          isToday
                            ? { backgroundColor: RED, color: "#fff" }
                            : { color: "rgba(255,255,255,0.9)" }
                        }
                      >
                        {day}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {dayEvents.map((ev) => (
                        <EventChip key={ev.id} ev={ev} onSelect={setSelectedEvent} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Day view ── */}
          {viewMode === "day" && (
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {eventsOn(activeStr).length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-[13px] text-white/45">No events scheduled.</p>
                </div>
              ) : (
                <div className="mx-auto max-w-xl space-y-2">
                  {eventsOn(activeStr).map((ev) => {
                    const color = CATEGORY_MAP[ev.category]?.color || "#0A84FF";
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className="flex w-full cursor-pointer items-start gap-4 rounded-[14px] p-3.5 pl-4 text-left transition-colors hover:bg-white/[0.1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                        style={{
                          backgroundColor: `${color}24`,
                          boxShadow: `inset 3.5px 0 0 ${color}`,
                        }}
                      >
                        <span className="w-16 shrink-0 text-[12.5px] font-medium text-white/60">
                          {ev.displayTime}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14px] font-semibold tracking-[-0.01em]">
                            {ev.title}
                          </span>
                          <span className="mt-0.5 block text-[12px] text-white/50">
                            {CATEGORY_MAP[ev.category]?.label || ev.category}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Read-only Event detail sheet */}
        {selectedEvent && (
          <div
            className="absolute inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(0,0,0,0.4)",
              backdropFilter: "blur(5px)",
              WebkitBackdropFilter: "blur(5px)",
            }}
            onClick={() => setSelectedEvent(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="event-title"
              className={sheetClass}
              style={sheetStyle}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className="mt-[5px] h-3 w-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: CATEGORY_MAP[selectedEvent.category]?.color || "#0A84FF",
                    }}
                  />
                  <h3
                    id="event-title"
                    className="text-[17px] font-semibold leading-snug tracking-[-0.015em]"
                  >
                    {selectedEvent.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  aria-label="Close"
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/[0.1] text-white/70 transition-colors hover:bg-white/[0.18] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 divide-y divide-white/[0.09] overflow-hidden rounded-[14px] bg-white/[0.06] text-[13px] ring-1 ring-inset ring-white/[0.09]">
                <div className="flex items-center gap-2.5 px-3.5 py-2.5">
                  <CalendarIcon className="h-4 w-4 shrink-0 text-white/45" aria-hidden="true" />
                  <span>{formatEventLongDate(selectedEvent.date)}</span>
                </div>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-white/45" aria-hidden="true" />
                  <span>{selectedEvent.displayTime}</span>
                </div>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5">
                  <Tag className="h-4 w-4 shrink-0 text-white/45" aria-hidden="true" />
                  <span>
                    Category: {CATEGORY_MAP[selectedEvent.category]?.label || selectedEvent.category}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 px-3.5 py-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-white/45" aria-hidden="true" />
                  <span className="capitalize">Status: {selectedEvent.status}</span>
                </div>
              </div>

              {selectedEvent.description && (
                <p className="mt-3 text-[12.5px] leading-relaxed text-white/60">
                  {selectedEvent.description}
                </p>
              )}

              <div className="mt-5 flex items-center justify-end gap-2">
                {linkedProjectUrl && (
                  <a
                    href={linkedProjectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/[0.08] px-4 text-[12.5px] font-medium text-white/90 ring-1 ring-inset ring-white/[0.12] transition-colors hover:bg-white/[0.15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                  >
                    {linkedProject.name}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="h-8 cursor-pointer rounded-full bg-white/[0.1] px-5 text-[13px] font-medium text-white/90 ring-1 ring-inset ring-white/[0.12] transition-colors hover:bg-white/[0.17] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#64b0ff]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MacWindow>
  );
}
