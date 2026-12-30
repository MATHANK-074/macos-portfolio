/**
 * Damerau-Levenshtein (optimal string alignment) distance.
 * Handles insertions, deletions, substitutions, and adjacent transpositions.
 */
export function damerauLevenshtein(a = "", b = "") {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

export function normalizedSimilarity(a = "", b = "") {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - damerauLevenshtein(a, b) / maxLen;
}

export function tokenSimilarity(query = "", candidate = "") {
  const qTokens = query.split(" ").filter(Boolean);
  const cTokens = candidate.split(" ").filter(Boolean);
  if (qTokens.length === 0 || cTokens.length === 0) return 0;

  let total = 0;
  for (const qt of qTokens) {
    let best = 0;
    for (const ct of cTokens) {
      const sim = normalizedSimilarity(qt, ct);
      if (sim > best) best = sim;
    }
    total += best;
  }
  const avg = total / qTokens.length;
  const coverage =
    Math.min(qTokens.length, cTokens.length) /
    Math.max(qTokens.length, cTokens.length);
  return Math.max(0, avg * (0.6 + 0.4 * coverage));
}

export function scoreCandidate(query, candidateStrings = []) {
  if (!query) return { score: 0, matchedTerm: "" };
  let bestScore = 0;
  let matchedTerm = "";

  for (const rawTerm of candidateStrings) {
    const term = rawTerm.toLowerCase();
    if (query === term) {
      return { score: 1, matchedTerm: term };
    }

    // Strict guard for very short inputs (<= 3 chars)
    if (query.length <= 3) {
      if (term.startsWith(query)) {
        const prefixScore = 0.72;
        if (prefixScore > bestScore) {
          bestScore = prefixScore;
          matchedTerm = term;
        }
      }
      continue;
    }

    const directSim = normalizedSimilarity(query, term);
    const tokSim = tokenSimilarity(query, term);
    const sim = Math.max(directSim, tokSim * 0.96);

    if (sim > bestScore) {
      bestScore = sim;
      matchedTerm = term;
    }
  }

  return { score: bestScore, matchedTerm };
}
