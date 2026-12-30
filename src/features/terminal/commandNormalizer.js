export const MAX_INPUT_LENGTH = 200;

const COMMAND_PREFIXES = [
  "can you please ",
  "could you please ",
  "would you please ",
  "can you ",
  "could you ",
  "please ",
  "i want to see ",
  "i want to open ",
  "i want to view ",
  "i want to ",
  "i would like to see ",
  "i would like to ",
  "tell me about ",
  "where can i find ",
  "where is ",
  "show me ",
  "show ",
  "open ",
  "view ",
  "launch ",
  "start ",
  "run ",
  "go to ",
  "visit ",
  "explore ",
];

const NEGATION_PATTERNS = [
  /\bdo not\b/,
  /\bdon'?t\b/,
  /\bnever\b/,
  /\bno need to\b/,
  /\bstop\b/,
  /\bwithout\b/,
];

const UNSAFE_PATTERNS = [
  /<\s*script\b/i,
  /javascript\s*:/i,
  /\brm\s+-rf\b/i,
  /\bsudo\b/i,
  /\bcat\s+\.env\b/i,
  /\bprocess\.env\b/i,
  /\beval\s*\(/i,
  /\bnew\s+function\b/i,
];

export function normalizeInput(raw = "") {
  if (typeof raw !== "string") return "";
  return raw
    .slice(0, MAX_INPUT_LENGTH)
    .replace(/["'`]/g, "")
    .replace(/[?!.,;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function stripCommandPrefix(normalized = "") {
  let current = normalized;
  let changed = true;
  while (changed) {
    changed = false;
    for (const prefix of COMMAND_PREFIXES) {
      if (current.startsWith(prefix)) {
        current = current.slice(prefix.length).trim();
        changed = true;
        break;
      }
    }
  }
  return current.replace(/^(your|my|the)\s+/i, "").trim();
}

export function isNegatedRequest(normalized = "") {
  return NEGATION_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function isUnsafeInput(raw = "") {
  return UNSAFE_PATTERNS.some((pattern) => pattern.test(raw));
}
