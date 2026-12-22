import type { FootballPlayer } from './types.ts';

/**
 * Normalizes Arabic and English names for smart matching:
 * - Unifies hamza variants (أ / إ / آ / ؤ / ئ -> ا)
 * - Unifies taa marbuta (ة -> ه)
 * - Unifies alif maqsura (ى -> ي)
 * - Removes Arabic diacritics (tashkeel) and tatweel
 * - Strips common definite article "ال" for flexible token comparison
 * - Lowercases English, removes punctuation, collapses spaces
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    // Remove Arabic diacritics and tatweel
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    // Normalize hamzas
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    // Normalize taa marbuta & alif maqsura
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    // Normalize Latin accents
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // Keep Arabic, Latin letters, digits, spaces
    .replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripLeadingAl(word: string): string {
  if (word.length >= 4 && word.startsWith('ال')) {
    return word.slice(2);
  }
  return word;
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

/**
 * Checks whether two normalized strings match, allowing minor typo tolerance
 * ONLY for longer names so short distinct names never collide:
 * - Exact match or alias match always passes
 * - Single-typo fuzzy match requires:
 *   length >= 6 with matching first character, OR length >= 7
 */
export function isSmartNameMatch(rawInput: string, rawTarget: string): boolean {
  const a = normalizeText(rawInput);
  const b = normalizeText(rawTarget);
  if (!a || !b) return false;
  if (a === b) return true;

  const aNoAl = a.split(' ').map(stripLeadingAl).join(' ');
  const bNoAl = b.split(' ').map(stripLeadingAl).join(' ');
  if (aNoAl === bNoAl) return true;

  // Compact comparison (ignores spaces e.g. "دي بروين" vs "ديبروين")
  const aCompact = aNoAl.replace(/\s+/g, '');
  const bCompact = bNoAl.replace(/\s+/g, '');
  if (aCompact === bCompact) return true;

  // Allow 1 typo only if long enough to avoid collisions
  const maxLen = Math.max(aCompact.length, bCompact.length);
  const minLen = Math.min(aCompact.length, bCompact.length);
  if (minLen >= 6 && Math.abs(aCompact.length - bCompact.length) <= 1) {
    const firstMatches = aCompact[0] === bCompact[0];
    if ((minLen >= 6 && firstMatches) || maxLen >= 7) {
      if (levenshteinDistance(aCompact, bCompact) <= 1) {
        return true;
      }
    }
  }

  return false;
}

export function getPlayerSearchTokens(player: FootballPlayer): string[] {
  const tokens = [
    player.nameAr,
    player.nameEn,
    ...player.aliases,
  ];
  // Also include surname / last word if length >= 4
  const arParts = normalizeText(player.nameAr).split(' ');
  if (arParts.length > 1) {
    const last = arParts[arParts.length - 1];
    if (last.length >= 4) tokens.push(last);
  }
  const enParts = normalizeText(player.nameEn).split(' ');
  if (enParts.length > 1) {
    const last = enParts[enParts.length - 1];
    if (last.length >= 4) tokens.push(last);
  }
  return Array.from(new Set(tokens.filter(Boolean)));
}

export function matchesPlayerQuery(player: FootballPlayer, query: string): boolean {
  const normQ = normalizeText(query);
  if (!normQ) return false;
  const candidates = getPlayerSearchTokens(player);
  for (const candidate of candidates) {
    if (isSmartNameMatch(normQ, candidate)) {
      return true;
    }
    const normC = normalizeText(candidate);
    if (normQ.length >= 3 && normC.includes(normQ)) {
      return true;
    }
  }
  return false;
}

/**
 * Finds exact or smart-typo duplicate player in a pool.
 */
export function findDuplicatePlayer(
  candidate: { nameAr: string; nameEn: string; aliases?: string[] },
  existing: FootballPlayer[]
): FootballPlayer | null {
  const namesToCheck = [candidate.nameAr, candidate.nameEn, ...(candidate.aliases ?? [])].filter(Boolean);
  for (const p of existing) {
    const existingNames = [p.nameAr, p.nameEn, ...p.aliases];
    for (const n1 of namesToCheck) {
      for (const n2 of existingNames) {
        if (isSmartNameMatch(n1, n2)) {
          return p;
        }
      }
    }
  }
  return null;
}

/**
 * Fisher-Yates shuffle returning a new array without mutating the input.
 */
export function fisherYatesShuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
