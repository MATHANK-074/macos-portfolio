import { commandRegistry } from "./commandRegistry.js";
import {
  isNegatedRequest,
  isUnsafeInput,
  normalizeInput,
  stripCommandPrefix,
} from "./commandNormalizer.js";
import { scoreCandidate } from "./fuzzyMatcher.js";

const NL_RULES = [
  {
    id: "start-tour",
    patterns: [/\b(start|restart|take|show)\b.*\btour\b/, /\bguided\s+tour\b/],
  },
  {
    id: "finder-documents",
    patterns: [/\b(open|show|view)\b.*\bdocuments\b/, /\bfind\b.*\bresume\s+file\b/],
  },
  {
    id: "finder-certificates",
    patterns: [/\b(show|open|view)\b.*\bcertificates\b/],
  },
  {
    id: "finder-downloads",
    patterns: [/\b(open|show|view)\b.*\bdownloads\b/],
  },
  {
    id: "finder-recents",
    patterns: [/\brecent\s+files\b/, /\b(open|show)\b.*\brecents\b/],
  },
  {
    id: "finder-projects",
    patterns: [/\bbrowse\b.*\bprojects\b/, /\bproject\s+files\b/],
  },
  {
    id: "finder",
    patterns: [
      /\bfinder\b/,
      /\bfile\s*explorer\b/,
      /\b(browse|show|open)\b.*\bfiles\b/,
    ],
  },
  {
    id: "cgpa",
    patterns: [/\bwhat\b.*\bcgpa\b/, /\byour\s+cgpa\b/, /\bshow\b.*\beducation\b/],
    directFact: true,
  },
  {
    id: "recruiter-hub",
    patterns: [
      /\b(recruiter|hire\s+me|candidate\s+profile|candidate\s+summary|internship|qualifications)\b/,
    ],
  },
  {
    id: "leetcode",
    patterns: [
      /\bhow many\b.*\bleetcode\b/,
      /\bleetcode\b.*\b(problems|solved|count|score)\b/,
      /\bproblems?\s+solved\b/,
    ],
    directFact: true,
  },
  {
    id: "skills",
    patterns: [
      /\bwhat\b.*\b(programming\s+languages|languages|skills|tech\s+stack|technologies)\b/,
      /\bwhat\s+do\s+you\s+know\b/,
    ],
  },
  {
    id: "contact",
    patterns: [
      /\bhow\b.*\b(contact|reach|email)\b/,
      /\bcontact\b.*\b(you|mathan|mathankumar)\b/,
    ],
  },
  {
    id: "projects",
    patterns: [
      /\b(show|see|view|explore)\b.*\bprojects?\b/,
      /\bwhat\s+projects\b/,
    ],
  },
  {
    id: "resume",
    patterns: [/\b(show|see|view|open)\b.*\b(resume|cv)\b/],
  },
  {
    id: "github",
    patterns: [/\b(where|find|show|open)\b.*\bgithub\b/],
  },
  {
    id: "achievements",
    patterns: [/\b(show|see|view)\b.*\b(achievements|awards|prizes)\b/],
  },
  {
    id: "journey",
    patterns: [
      /\b(tell\s+me\s+about|about)\s+(yourself|you)\b/,
      /\bwho\s+are\s+you\b/,
      /\bmy\s+journey\b/,
    ],
  },
];

const AMBIGUOUS_PHRASES = new Map([
  ["work", ["projects", "github", "journey"]],
  ["my work", ["projects", "github", "journey"]],
  ["portfolio", ["projects", "journey", "resume"]],
  ["code", ["projects", "github", "leetcode"]],
]);

export function resolveIntent(rawInput, activeMenu = null) {
  if (typeof rawInput !== "string" || !rawInput.trim()) {
    return { type: "EMPTY" };
  }

  if (isUnsafeInput(rawInput)) {
    return {
      type: "UNSAFE",
      message:
        "Simulated portfolio terminal: shell, script, and environment commands are disabled.",
    };
  }

  const normalized = normalizeInput(rawInput);

  if (isNegatedRequest(normalized)) {
    return {
      type: "NEGATED",
      message: "Understood — no action was executed.",
    };
  }

  // 1. Active menu number resolution
  if (/^\d+$/.test(normalized)) {
    if (activeMenu && Array.isArray(activeMenu.items)) {
      const matchedItem = activeMenu.items.find((item) => item.key === normalized);
      if (matchedItem) {
        return { type: "MENU_SELECTION", item: matchedItem };
      }
      return {
        type: "INVALID_MENU_NUMBER",
        entered: normalized,
        max: activeMenu.items.length,
      };
    }
    return { type: "LOW_CONFIDENCE", query: normalized };
  }

  // 2. Special bare "open" command
  if (normalized === "open") {
    return { type: "OPEN_PROMPT" };
  }

  const stripped = stripCommandPrefix(normalized);

  // 3. Exact command or alias match
  for (const entry of commandRegistry) {
    const terms = [entry.command, entry.label.toLowerCase(), ...entry.aliases];
    if (terms.includes(normalized) || (stripped && terms.includes(stripped))) {
      return {
        type: "HIGH_CONFIDENCE",
        command: entry,
        recognizedViaFuzzy: false,
      };
    }
  }

  // 4. Known ambiguous phrases (e.g., "show my work" -> "work")
  const ambiguousIds =
    AMBIGUOUS_PHRASES.get(normalized) || AMBIGUOUS_PHRASES.get(stripped);
  if (ambiguousIds) {
    const candidates = ambiguousIds
      .map((id) => commandRegistry.find((c) => c.id === id))
      .filter(Boolean);
    return { type: "AMBIGUOUS", candidates };
  }

  // 5. Natural language intent rules
  for (const rule of NL_RULES) {
    if (rule.patterns.some((re) => re.test(normalized))) {
      const entry = commandRegistry.find((c) => c.id === rule.id);
      if (entry) {
        return {
          type: "HIGH_CONFIDENCE",
          command: entry,
          recognizedViaFuzzy: false,
          directFact: Boolean(rule.directFact),
        };
      }
    }
  }

  // 6. Fuzzy matching against commands & aliases
  const queryForFuzzy = stripped || normalized;
  const scored = commandRegistry
    .map((entry) => {
      const candidates = [entry.command, entry.label, ...entry.aliases];
      const { score, matchedTerm } = scoreCandidate(queryForFuzzy, candidates);
      return { entry, score, matchedTerm };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored[0];
  const second = scored[1];

  if (top && top.score >= 0.8) {
    const margin = second ? top.score - second.score : 1;
    if (margin >= 0.05 || top.score >= 0.9) {
      return {
        type: "HIGH_CONFIDENCE",
        command: top.entry,
        recognizedViaFuzzy: true,
      };
    }
  }

  if (top && top.score >= 0.6) {
    const candidates = scored
      .filter((s) => s.score >= 0.55)
      .slice(0, 3)
      .map((s) => s.entry);
    return { type: "AMBIGUOUS", candidates };
  }

  return { type: "LOW_CONFIDENCE", query: normalized };
}
