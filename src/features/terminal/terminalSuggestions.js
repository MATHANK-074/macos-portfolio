import { commandRegistry } from "./commandRegistry.js";
import { normalizeInput } from "./commandNormalizer.js";
import { normalizedSimilarity } from "./fuzzyMatcher.js";

const SUGGESTION_POOL = commandRegistry.flatMap((entry) => [
  { text: entry.command, label: entry.label, commandId: entry.id },
  ...(entry.id !== "help" && entry.id !== "clear" && entry.id !== "whoami"
    ? [
        {
          text: `open ${entry.label.toLowerCase()}`,
          label: entry.label,
          commandId: entry.id,
        },
      ]
    : []),
]);

export function getCommandSuggestions(rawInput = "", limit = 5) {
  const query = normalizeInput(rawInput);
  if (!query) return [];

  const seen = new Set();
  const scored = [];

  for (const item of SUGGESTION_POOL) {
    if (seen.has(item.text)) continue;

    let score = 0;
    if (item.text.startsWith(query)) {
      score = 1.0 - (item.text.length - query.length) * 0.01;
    } else if (item.text.includes(query)) {
      score = 0.78;
    } else if (query.length >= 3) {
      const sim = normalizedSimilarity(query, item.text);
      if (sim >= 0.62) score = sim * 0.75;
    }

    if (score > 0) {
      seen.add(item.text);
      scored.push({ ...item, score });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
