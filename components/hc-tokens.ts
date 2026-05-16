/**
 * hc-tokens.ts
 *
 * Highcharts brand design tokens extracted from highcharts.com.
 *
 * Neutral scale
 *   neutral-0   → #ffffff  (card / pure white)
 *   neutral-50  → #f2f1f4  (page background — confirmed via DevTools)
 *   neutral-100 → #e8e7ec
 *   neutral-200 → #d1d0d8
 *   neutral-300 → #b8b7c2
 *   neutral-400 → #908fa0
 *   neutral-500 → #6d6b7c
 *   neutral-600 → #4f4d5e
 *   neutral-700 → #3c3a4a
 *   neutral-800 → #2a2836
 *   neutral-900 → #18171c  (primary text — confirmed via DevTools)
 *   neutral-1000→ #0c0b10
 *
 * Brand scale  (purple/indigo — the "Try for Free" / "Submit" button)
 *   brand-50  → #f0eff9
 *   brand-100 → #e1e0f4
 *   brand-200 → #c3c1ea
 *   brand-300 → #9e9bdb
 *   brand-400 → #7a77cc
 *   brand-500 → #6b68c4  (hover state of brand button)
 *   brand-600 → #5654a2  (default brand button background)
 *   brand-700 → #42408a  (border / pressed)
 *   brand-800 → #302e6a
 *   brand-1000→ #1a1847
 *
 * Logo colours
 *   logo-navy → #1f1d3b
 *   logo-teal → #3ecac3
 */

// These are surfaced as JS constants so they can be used in arbitrary Tailwind
// values without repeating the hex string throughout the codebase.

export const HC = {
  // ── Neutral ──────────────────────────────────────────────────────────────
  n0: "#ffffff",
  n50: "#f2f1f4",
  n100: "#e8e7ec",
  n200: "#d1d0d8",
  n300: "#b8b7c2",
  n400: "#908fa0",
  n500: "#6d6b7c",
  n600: "#4f4d5e",
  n700: "#3c3a4a",
  n800: "#2a2836",
  n900: "#18171c",
  n1000: "#0c0b10",

  // ── Brand (purple / indigo) ───────────────────────────────────────────────
  b50: "#f0eff9",
  b100: "#e1e0f4",
  b200: "#c3c1ea",
  b300: "#9e9bdb",
  b400: "#7a77cc",
  b500: "#6b68c4",
  b600: "#5654a2", // ← default brand bg (button)
  b700: "#42408a", // ← brand border / pressed
  b800: "#302e6a",
  b1000: "#1a1847",

  // ── Logo ─────────────────────────────────────────────────────────────────
  logoNavy: "#1f1d3b",
  logoTeal: "#3ecac3",
} as const;
