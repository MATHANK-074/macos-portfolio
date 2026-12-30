import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MacWindow from "./MacWindow";
import { executeTerminalInput } from "../terminal/commandExecutor.js";
import { MAX_INPUT_LENGTH } from "../terminal/commandNormalizer.js";
import { navigateHistory, pushHistory } from "../terminal/terminalHistory.js";
import { createMainMenu } from "../terminal/terminalMenus.js";
import { getCommandSuggestions } from "../terminal/terminalSuggestions.js";
import { APP_CONFIG } from "../../config/appConfig.js";

const MONO_STACK =
  'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';
const PROMPT_LABEL = "mathank@portfolio ~ %";

function createInitialEntries() {
  const now = new Date();
  const day = now.toDateString().slice(0, 10);
  const time = now.toLocaleTimeString("en-GB");
  const mainMenu = createMainMenu();
  return {
    initialMenu: mainMenu,
    initialEntries: [
      {
        id: "welcome-1",
        type: "output",
        lines: [
          `Last login: ${day} ${time} on ttys001`,
          `Welcome to ${APP_CONFIG.fullName} Terminal.`,
          "",
        ],
        menu: mainMenu,
      },
    ],
  };
}

const Cli = ({
  windowName = "cli",
  WindowState,
  setWindowState,
  activeWindow,
  setActiveWindow,
  onOpenStory,
  onOpenSettings,
}) => {
  const [{ initialMenu, initialEntries }] = useState(createInitialEntries);
  const [entries, setEntries] = useState(initialEntries);
  const [activeMenu, setActiveMenu] = useState(initialMenu);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [draftInput, setDraftInput] = useState("");
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(-1);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const entryCounterRef = useRef(2);

  const openWindow = useCallback(
    (name) => {
      if (!name || !setWindowState) return false;
      setWindowState((state) => ({ ...state, [name]: true }));
      setActiveWindow?.(name);
      window.dispatchEvent(
        new CustomEvent("portfolio:restore-window", { detail: name })
      );
      return true;
    },
    [setWindowState, setActiveWindow]
  );

  const handlers = useMemo(
    () => ({
      openWindow,
      openStory: () => {
        if (!onOpenStory) return false;
        onOpenStory();
        return true;
      },
      openSettings: () => {
        if (!onOpenSettings) return false;
        onOpenSettings();
        return true;
      },
    }),
    [openWindow, onOpenStory, onOpenSettings]
  );

  const suggestions = useMemo(() => {
    if (suggestionsDismissed || !input.trim()) return [];
    return getCommandSuggestions(input, 5);
  }, [input, suggestionsDismissed]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, suggestions.length]);

  useEffect(() => {
    if (activeWindow === windowName) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [activeWindow, windowName]);

  const runCommand = useCallback(
    (rawText, menuOverride = activeMenu) => {
      const trimmed = String(rawText || "").slice(0, MAX_INPUT_LENGTH);
      const nextHistory = pushHistory(history, trimmed);
      setHistory(nextHistory);
      setHistoryIndex(-1);
      setDraftInput("");
      setInput("");
      setSuggestionIndex(-1);
      setSuggestionsDismissed(false);

      const result = executeTerminalInput({
        rawInput: trimmed,
        activeMenu: menuOverride,
        history: nextHistory,
        handlers,
      });

      if (result.clear) {
        setEntries([]);
        setActiveMenu(null);
        return;
      }

      const nextId = `entry-${entryCounterRef.current++}`;
      setEntries((prev) => [
        ...prev,
        {
          id: nextId,
          type: "command",
          commandText: trimmed,
          lines: result.lines || [],
          links: result.links || [],
          menu: result.menu || null,
        },
      ]);
      setActiveMenu(result.nextMenu ?? null);
    },
    [activeMenu, history, handlers]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (suggestionIndex >= 0 && suggestions[suggestionIndex]) {
      runCommand(suggestions[suggestionIndex].text);
      return;
    }
    if (!input.trim()) {
      setEntries((prev) => [
        ...prev,
        {
          id: `entry-${entryCounterRef.current++}`,
          type: "command",
          commandText: "",
          lines: [],
          links: [],
          menu: null,
        },
      ]);
      return;
    }
    runCommand(input);
  };

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setEntries([]);
      setActiveMenu(null);
      return;
    }

    if (e.key === "Escape") {
      if (suggestions.length > 0) {
        e.preventDefault();
        setSuggestionsDismissed(true);
        setSuggestionIndex(-1);
        return;
      }
      if (activeMenu && activeMenu.id !== "main") {
        e.preventDefault();
        setActiveMenu(null);
      }
      return;
    }

    if (e.key === "Tab") {
      if (suggestions.length > 0) {
        e.preventDefault();
        const chosen =
          suggestions[suggestionIndex >= 0 ? suggestionIndex : 0];
        if (chosen) {
          setInput(chosen.text);
          setSuggestionIndex(-1);
          setSuggestionsDismissed(true);
        }
      }
      return;
    }

    if (e.key === "ArrowDown") {
      if (suggestions.length > 0 && historyIndex === -1) {
        e.preventDefault();
        setSuggestionIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        return;
      }
      e.preventDefault();
      const nav = navigateHistory({
        direction: "down",
        history,
        historyIndex,
        currentInput: input,
        draftInput,
      });
      setHistoryIndex(nav.nextIndex);
      setInput(nav.nextInput);
      setDraftInput(nav.nextDraft);
      setSuggestionsDismissed(true);
      return;
    }

    if (e.key === "ArrowUp") {
      if (suggestionIndex > 0) {
        e.preventDefault();
        setSuggestionIndex((prev) => prev - 1);
        return;
      }
      if (suggestionIndex === 0) {
        e.preventDefault();
        setSuggestionIndex(-1);
        return;
      }
      e.preventDefault();
      const nav = navigateHistory({
        direction: "up",
        history,
        historyIndex,
        currentInput: input,
        draftInput,
      });
      setHistoryIndex(nav.nextIndex);
      setInput(nav.nextInput);
      setDraftInput(nav.nextDraft);
      setSuggestionsDismissed(true);
    }
  };

  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      WindowState={WindowState}
      activeWindow={activeWindow}
      setActiveWindow={setActiveWindow}
      title="mathank — zsh — 80×24"
      initialWidth={720}
      initialHeight={460}
    >
      <div
        ref={scrollRef}
        onClick={() => {
          const sel = window.getSelection?.();
          if (!sel || sel.isCollapsed) {
            inputRef.current?.focus();
          }
        }}
        className="h-full w-full overflow-x-hidden overflow-y-auto break-words select-text"
        style={{
          background:
            "linear-gradient(180deg, rgba(30,30,33,0.86) 0%, rgba(16,16,18,0.92) 100%)",
          backdropFilter: "blur(40px) saturate(180%)",
          WebkitBackdropFilter: "blur(40px) saturate(180%)",
          boxShadow: "inset 0 0.5px 0 rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.86)",
          fontFamily: MONO_STACK,
          fontSize: "12.5px",
          lineHeight: 1.55,
          padding: "14px 16px",
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(255,255,255,0.2) transparent",
        }}
      >
        {/* History & Output */}
        <div className="space-y-2">
          {entries.map((entry) => (
            <div key={entry.id} className="space-y-1">
              {entry.type === "command" && (
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span
                    className="shrink-0 font-medium"
                    style={{ color: "#30d158" }}
                  >
                    {PROMPT_LABEL}
                  </span>
                  <span className="break-all text-white">
                    {entry.commandText}
                  </span>
                </div>
              )}

              {entry.lines?.length > 0 && (
                <div
                  className="space-y-0.5 whitespace-pre-wrap"
                  style={{ color: "rgba(255,255,255,0.78)" }}
                >
                  {entry.lines.map((line, idx) => (
                    <div key={idx}>{line || "\u00A0"}</div>
                  ))}
                </div>
              )}

              {entry.links?.length > 0 && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
                  {entry.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#64b0ff] underline underline-offset-2 hover:text-[#9ccbff] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#64b0ff]"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              )}

              {entry.menu && (
                <div className="pt-1">
                  {entry.menu.title && (
                    <div style={{ color: "rgba(255,255,255,0.86)" }}>
                      {entry.menu.title}
                    </div>
                  )}
                  {entry.menu.subtitle && (
                    <div
                      className="mb-1.5"
                      style={{ color: "rgba(255,255,255,0.58)" }}
                    >
                      {entry.menu.subtitle}
                    </div>
                  )}
                  <div
                    role="menu"
                    aria-label={entry.menu.title || "Terminal options"}
                    className="mt-1 flex flex-col items-start"
                  >
                    {entry.menu.items.map((item) => (
                      <button
                        key={`${entry.id}-${item.key}`}
                        type="button"
                        role="menuitem"
                        aria-label={`Option ${item.key}: ${item.label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          runCommand(item.key, entry.menu);
                        }}
                        className="cursor-pointer rounded px-1 py-0.5 text-left text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:bg-white/[0.1] focus-visible:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#30d158]"
                      >
                        {"  "}
                        <span style={{ color: "#30d158" }}>[{item.key}]</span>{" "}
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Active Prompt */}
        <form
          onSubmit={handleSubmit}
          className="mt-2 flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <label
            htmlFor="terminal-command-input"
            className="shrink-0 font-medium"
            style={{ color: "#30d158" }}
          >
            {PROMPT_LABEL}
          </label>
          <input
            id="terminal-command-input"
            ref={inputRef}
            type="text"
            value={input}
            maxLength={MAX_INPUT_LENGTH}
            onChange={(e) => {
              setInput(e.target.value);
              setHistoryIndex(-1);
              setSuggestionIndex(-1);
              setSuggestionsDismissed(false);
            }}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Terminal command input"
            className="min-w-0 flex-1 bg-transparent text-white caret-white outline-none placeholder:text-white/30"
            style={{ fontFamily: MONO_STACK, fontSize: "12.5px" }}
          />
          {input.trim() && (
            <button
              type="submit"
              aria-label="Run command"
              className="shrink-0 cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium text-[#30d158] hover:bg-white/[0.08] sm:hidden"
            >
              Run
            </button>
          )}
        </form>

        {/* Live Autocomplete Suggestions (inline monospace text, max 5) */}
        {suggestions.length > 0 && (
          <div
            role="listbox"
            aria-label="Command suggestions"
            className="mt-1 flex flex-col items-start pl-2"
          >
            {suggestions.map((item, idx) => {
              const isSelected = idx === suggestionIndex;
              return (
                <button
                  key={item.text}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={(e) => {
                    e.stopPropagation();
                    runCommand(item.text);
                  }}
                  className={`cursor-pointer rounded px-1.5 py-0.5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#30d158] ${
                    isSelected
                      ? "bg-white/[0.12] text-white"
                      : "text-white/55 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {item.text}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </MacWindow>
  );
};

export default Cli;
