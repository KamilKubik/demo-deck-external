/**
 * tokenizer.ts
 *
 * A lightweight, dependency-free TSX/TypeScript syntax tokenizer.
 * Produces a flat list of tokens that CodePanel renders as coloured <span>s.
 * Handles the common patterns in Highcharts React demo code; not a full parser.
 */

export type TokenKind =
  | "keyword" // import, export, const, return, useMemo, …
  | "string" // 'hello', "world", `template`
  | "comment" // // line or /* block */
  | "number" // 42, 3.14, 0xff
  | "component" // CapitalisedIdentifier — React components & TS types
  | "plain" // regular identifiers and text
  | "punctuation"; // operators, brackets, all other characters

export interface Token {
  kind: TokenKind;
  text: string;
}

// Reserved words that should be highlighted as keywords
const KEYWORDS = new Set([
  "abstract",
  "any",
  "as",
  "async",
  "await",
  "boolean",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "debugger",
  "declare",
  "default",
  "delete",
  "do",
  "else",
  "enum",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "from",
  "function",
  "if",
  "implements",
  "import",
  "in",
  "infer",
  "instanceof",
  "interface",
  "keyof",
  "let",
  "namespace",
  "never",
  "new",
  "null",
  "of",
  "package",
  "private",
  "protected",
  "public",
  "readonly",
  "return",
  "satisfies",
  "static",
  "string",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "type",
  "typeof",
  "undefined",
  "unknown",
  "var",
  "void",
  "while",
  "yield",
]);

/**
 * Tokenise a single line (or multi-line block) of TSX/TypeScript source code.
 * Whitespace and newlines are emitted as `punctuation` tokens so callers don't
 * need to reconstruct spacing.
 */
export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const ch2 = source.slice(i, i + 2);

    // ── Single-line comment ────────────────────────────────────────────────
    if (ch2 === "//") {
      const nl = source.indexOf("\n", i);
      const text = nl === -1 ? source.slice(i) : source.slice(i, nl);
      tokens.push({ kind: "comment", text });
      i += text.length;
      continue;
    }

    // ── Block comment ──────────────────────────────────────────────────────
    if (ch2 === "/*") {
      const end = source.indexOf("*/", i + 2);
      const text = end === -1 ? source.slice(i) : source.slice(i, end + 2);
      tokens.push({ kind: "comment", text });
      i += text.length;
      continue;
    }

    // ── Template literal (simplified — ${ } treated as plain text) ─────────
    if (ch === "`") {
      let j = i + 1;
      while (j < len) {
        if (source[j] === "\\") {
          j += 2;
          continue;
        }
        if (source[j] === "`") {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: "string", text: source.slice(i, j) });
      i = j;
      continue;
    }

    // ── String literal ─────────────────────────────────────────────────────
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < len) {
        if (source[j] === "\\") {
          j += 2;
          continue;
        }
        if (source[j] === ch || source[j] === "\n") {
          if (source[j] !== "\n") j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: "string", text: source.slice(i, j) });
      i = j;
      continue;
    }

    // ── Number literal ─────────────────────────────────────────────────────
    if (
      (ch >= "0" && ch <= "9") ||
      (ch === "." &&
        i + 1 < len &&
        source[i + 1] >= "0" &&
        source[i + 1] <= "9")
    ) {
      let j = i;
      // Handles integers, decimals, hex, scientific notation
      while (j < len && /[0-9.eExXa-fA-F_]/.test(source[j])) j++;
      tokens.push({ kind: "number", text: source.slice(i, j) });
      i = j;
      continue;
    }

    // ── Identifier, keyword, or component/type name ────────────────────────
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i;
      while (j < len && /[a-zA-Z0-9_$]/.test(source[j])) j++;
      const text = source.slice(i, j);

      let kind: TokenKind;
      if (KEYWORDS.has(text)) {
        kind = "keyword";
      } else if (text[0] >= "A" && text[0] <= "Z") {
        // CapitalisedIdentifier → React component or TypeScript type
        kind = "component";
      } else {
        kind = "plain";
      }

      tokens.push({ kind, text });
      i = j;
      continue;
    }

    // ── Everything else: operators, brackets, punctuation, whitespace ───────
    tokens.push({ kind: "punctuation", text: ch });
    i++;
  }

  return tokens;
}
