export const MAX_HISTORY_ENTRIES = 100;

export function pushHistory(history = [], commandText = "") {
  const trimmed = commandText.trim();
  if (!trimmed) return history;
  const next =
    history[history.length - 1] === trimmed
      ? history
      : [...history, trimmed];
  return next.slice(-MAX_HISTORY_ENTRIES);
}

export function navigateHistory({
  direction,
  history = [],
  historyIndex = -1,
  currentInput = "",
  draftInput = "",
}) {
  if (history.length === 0) {
    return { nextIndex: -1, nextInput: currentInput, nextDraft: draftInput };
  }

  if (direction === "up") {
    const nextDraft = historyIndex === -1 ? currentInput : draftInput;
    const nextIndex =
      historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
    return {
      nextIndex,
      nextInput: history[nextIndex],
      nextDraft,
    };
  }

  if (direction === "down") {
    if (historyIndex === -1) {
      return { nextIndex: -1, nextInput: currentInput, nextDraft: draftInput };
    }
    if (historyIndex >= history.length - 1) {
      return {
        nextIndex: -1,
        nextInput: draftInput,
        nextDraft: "",
      };
    }
    const nextIndex = historyIndex + 1;
    return {
      nextIndex,
      nextInput: history[nextIndex],
      nextDraft: draftInput,
    };
  }

  return { nextIndex: historyIndex, nextInput: currentInput, nextDraft: draftInput };
}
