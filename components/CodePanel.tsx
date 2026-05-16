"use client";

/**
 * CodePanel.tsx
 *
 * Always-dark code viewer. Displays source files fetched from the StackBlitz
 * VM via getFsSnapshot(). Handles loading and error states from the parent.
 */

import React, { useCallback, useState } from "react";
import { tokenize } from "./tokenizer";
import type { TokenKind } from "./tokenizer";

// ---------------------------------------------------------------------------
// Token colour palette — dark editor theme with Highcharts brand accents
// ---------------------------------------------------------------------------

const TOKEN_COLORS: Record<TokenKind, string> = {
  keyword: "#c792ea", // purple — Highcharts brand-300
  string: "#c3e88d", // green
  comment: "#4a6278", // muted blue-gray
  number: "#f78c6c", // orange
  component: "#ffcb6b", // golden yellow — components & TS types
  plain: "#cdd3de", // near-white
  punctuation: "#7c7f93", // neutral gray
};

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

const CopyIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// ---------------------------------------------------------------------------
// Syntax line renderer
// ---------------------------------------------------------------------------

function SyntaxLine({ line }: { line: string }) {
  if (line === "") return <span>&nbsp;</span>;
  return (
    <>
      {tokenize(line).map((token, i) => (
        <span key={i} style={{ color: TOKEN_COLORS[token.kind] }}>
          {token.text}
        </span>
      ))}
    </>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface CodePanelProps {
  /** Source files fetched from StackBlitz VM. */
  files: Record<string, string>;
  /** Default file to show first. */
  defaultFile?: string;
  /** Show a loading spinner while getFsSnapshot() is in progress. */
  loading: boolean;
  /** Error message if getFsSnapshot() failed. */
  error: string | null;
}

export function CodePanel({
  files,
  defaultFile,
  loading,
  error,
}: CodePanelProps) {
  const fileNames = Object.keys(files);
  const [activeFile, setActiveFile] = useState<string>(
    defaultFile ?? fileNames[0] ?? "",
  );
  const [copied, setCopied] = useState(false);

  // Keep activeFile in sync if files arrive after mount
  const resolvedActive = fileNames.includes(activeFile)
    ? activeFile
    : (fileNames[0] ?? "");

  const code = files[resolvedActive] ?? "";
  const lines = code.split("\n");

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard API unavailable
    }
  }, [code]);

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-3 bg-[#16151e]">
        <div className="w-5 h-5 rounded-full border-2 border-[#9e9bdb] border-t-transparent animate-spin" />
        <p className="text-[11px] text-[#4a6278] font-sans tracking-wide">
          Fetching source files…
        </p>
      </div>
    );
  }

  // ── Error state ───────────────────────────────────────────────────────────
  if (error || fileNames.length === 0) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-2 bg-[#16151e] px-6 text-center">
        <p className="text-[12px] text-[#4f4d5e] font-sans">
          {error ?? "No source files available"}
        </p>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-[#16151e] overflow-hidden text-[12.5px] leading-none">
      {/* Tab bar */}
      <div className="flex items-stretch shrink-0 border-b border-[#252330] overflow-x-auto [scrollbar-width:none]">
        <div className="flex items-stretch">
          {fileNames.map((name) => {
            const isActive = name === resolvedActive;
            const shortName = name.split("/").pop() ?? name;
            return (
              <button
                key={name}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFile(name)}
                className={[
                  "px-3.5 py-2.5 text-[11px] whitespace-nowrap font-sans",
                  "border-b-2 transition-colors duration-100 cursor-pointer",
                  isActive
                    ? "border-b-[#9e9bdb] text-[#e8eaf0] bg-[#1e1c2a]"
                    : "border-b-transparent text-[#4f4d5e] hover:text-[#908fa0] bg-transparent",
                ].join(" ")}
              >
                {shortName}
              </button>
            );
          })}
        </div>

        <div className="flex-1" />
        <button
          onClick={handleCopy}
          aria-label={copied ? "Copied!" : "Copy to clipboard"}
          className={[
            "flex items-center gap-1.5 px-3.5 shrink-0",
            "text-[11px] font-sans transition-colors duration-150 cursor-pointer",
            copied ? "text-[#c3e88d]" : "text-[#3c3a4a] hover:text-[#908fa0]",
          ].join(" ")}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      {/* Code area */}
      <div
        className="flex-1 overflow-auto [scrollbar-width:thin] [scrollbar-color:#252330_transparent]"
        style={{ tabSize: 2 }}
      >
        <div className="flex min-h-full py-3.5">
          {/* Line numbers */}
          <div
            className="select-none text-right pr-4 pl-3.5 shrink-0 text-[#2e2c3e] font-mono leading-[1.7]"
            aria-hidden="true"
          >
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>

          {/* Source lines */}
          <div className="flex-1 pr-8 overflow-x-auto font-mono leading-[1.7]">
            {lines.map((line, i) => (
              <div key={i} className="whitespace-pre">
                <SyntaxLine line={line} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
