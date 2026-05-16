"use client";

/**
 * DemoSection.tsx — StackBlitz SDK embedding
 *
 * Uses sdk.embedProjectId() per the official embedding docs:
 * https://developer.stackblitz.com/guides/integration/embedding
 *
 * Options used:
 *   view: 'default'        — editor (left) + live preview (right) side by side
 *   forceEmbedLayout: true — removes the StackBlitz top navigation bar
 *   hideNavigation: true   — removes the URL bar above the preview panel
 *   openFile               — opens the file specified in the ?file= URL param
 *   theme                  — matches the app's current colour theme
 *
 * Lazy loading: the SDK embed only boots once the section scrolls near the
 * viewport. Without this all 8 WebContainers would start simultaneously.
 *
 * Theme changes trigger a clean re-embed: the container is cleared and
 * sdk.embedProjectId() is called again with the updated theme option.
 *
 * Fullscreen: a React portal renders a second embed in a full-viewport
 * overlay. It has its own container and lifecycle — no second boot needed
 * if the section embed already ran (same project, separate iframe).
 */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import sdk from "@stackblitz/sdk";
import type { EmbedOptions } from "@stackblitz/sdk";
import type { Demo, ColorTheme } from "./types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function extractProjectId(url: string): string {
  const match = url.match(/stackblitz\.com\/edit\/([^/?#]+)/);
  if (!match?.[1])
    throw new Error(`Cannot parse StackBlitz project ID from: ${url}`);
  return match[1];
}

function extractOpenFile(url: string): string | undefined {
  try {
    // URL constructor automatically decodes percent-encoding
    // e.g. src%2FApp.tsx → src/App.tsx
    return new URL(url).searchParams.get("file") ?? undefined;
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

export const MoonIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

export const SunIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const ExpandIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

const CollapseIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="10" y1="14" x2="21" y2="3" />
    <line x1="3" y1="21" x2="14" y2="10" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

// ---------------------------------------------------------------------------
// Button styles
// ---------------------------------------------------------------------------

const ghostBtn = [
  "inline-flex items-center gap-1.5 text-xs font-medium",
  "px-3 py-[7px] rounded-lg cursor-pointer whitespace-nowrap",
  "bg-white border border-[#d1d0d8] text-[#3c3a4a]",
  "hover:bg-[#f2f1f4] hover:border-[#b8b7c2] hover:text-[#18171c]",
  "dark:bg-[#2a2836] dark:border-[#3c3a4a] dark:text-[#b8b7c2]",
  "dark:hover:bg-[#332f42] dark:hover:border-[#4f4d5e] dark:hover:text-[#f2f1f4]",
  "transition-colors duration-150 focus-visible:outline-none",
  "focus-visible:ring-2 focus-visible:ring-[#5654a2] focus-visible:ring-offset-1",
].join(" ");

const primaryBtn = [
  "inline-flex items-center gap-1.5 text-xs font-semibold",
  "px-3 py-[7px] rounded-lg cursor-pointer whitespace-nowrap",
  "bg-[#5654a2] hover:bg-[#6b68c4] active:bg-[#42408a]",
  "text-white border border-[#42408a]",
  "transition-colors duration-150 focus-visible:outline-none",
  "focus-visible:ring-2 focus-visible:ring-[#5654a2] focus-visible:ring-offset-2",
].join(" ");

// ---------------------------------------------------------------------------
// Loading spinner (shown while WebContainer boots)
// ---------------------------------------------------------------------------

function Spinner() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 bg-[#f2f1f4] dark:bg-[#1a1920]">
      <div className="w-5 h-5 rounded-full border-2 border-[#d1d0d8] dark:border-[#3c3a4a] border-t-[#5654a2] dark:border-t-[#9e9bdb] animate-spin" />
      <p className="text-[12px] text-[#908fa0] dark:text-[#4f4d5e]">Loading…</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// DemoSection
// ---------------------------------------------------------------------------

interface DemoSectionProps extends Demo {
  theme: ColorTheme;
  index: number;
}

export function DemoSection({
  id,
  title,
  subtitle,
  stackblitzUrl,
  description,
  tags,
  theme,
  index,
}: DemoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const embedRef = useRef<HTMLDivElement>(null);
  const fsEmbedRef = useRef<HTMLDivElement>(null);

  const [shouldEmbed, setShouldEmbed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const ordinal = String(index + 1).padStart(2, "0");

  // ── Core embed factory ───────────────────────────────────────────────────
  //
  // Calls sdk.embedProjectId() — the official SDK method for embedding an
  // existing StackBlitz project into a container element.
  //
  // forceEmbedLayout: true  removes the StackBlitz top navigation bar
  //                         (project name, Fork button, Sign-in button)
  // hideNavigation: true    removes the URL bar shown above the preview panel
  // view: 'default'         renders editor (left) + preview (right)
  // openFile                opens the file from the ?file= URL param (if any)
  // theme                   matches the app's current light/dark mode

  const createEmbed = useCallback(
    async (container: HTMLDivElement) => {
      const projectId = extractProjectId(stackblitzUrl);
      const openFile = extractOpenFile(stackblitzUrl);

      const options: EmbedOptions = {
        view: "default",
        forceEmbedLayout: true,
        hideNavigation: true,
        theme,
        ...(openFile ? { openFile } : {}),
      };

      try {
        await sdk.embedProjectId(container, projectId, options);
      } catch (err) {
        console.error("[DemoSection] StackBlitz embed failed:", err);
      }
    },
    [stackblitzUrl, theme],
  );

  // ── Lazy load ────────────────────────────────────────────────────────────
  // Trigger the embed only when the section scrolls within 400 px of the
  // viewport. Prevents all 8 WebContainers from booting on page load.

  useEffect(() => {
    if (shouldEmbed) return;
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShouldEmbed(true);
      },
      { rootMargin: "0px 0px 400px 0px", threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [shouldEmbed]);

  // ── Section embed lifecycle ──────────────────────────────────────────────
  // Runs when lazy load fires, and re-runs if theme changes (createEmbed
  // has theme in its dependency array, so a new function reference is created
  // on theme toggle, which triggers this effect to clean up and re-embed).

  useEffect(() => {
    const container = embedRef.current;
    if (!shouldEmbed || !container) return;

    container.innerHTML = ""; // clear previous embed before re-embedding
    createEmbed(container);

    return () => {
      if (container) container.innerHTML = "";
    };
  }, [shouldEmbed, createEmbed]);

  // ── Fullscreen embed lifecycle ───────────────────────────────────────────
  // Runs each time fullscreen opens. Uses its own container and iframe so
  // it doesn't interfere with the section embed already running.

  useEffect(() => {
    const container = fsEmbedRef.current;
    if (!isFullscreen || !container) return;

    container.innerHTML = "";
    createEmbed(container);

    return () => {
      if (container) container.innerHTML = "";
    };
  }, [isFullscreen, createEmbed]);

  // ── Fullscreen scroll lock + Escape key ──────────────────────────────────

  useEffect(() => {
    document.body.style.overflow = isFullscreen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <>
      <section
        ref={sectionRef}
        id={id}
        className="px-8 pt-9 border-b border-[#e8e7ec] dark:border-[#2a2836] last:border-b-0 last:pb-12 scroll-mt-4"
        data-demo-section
        aria-hidden={isFullscreen}
      >
        {/* Header */}
        <header className="flex items-start gap-3 mb-5">
          <span
            className="text-[10.5px] font-mono font-medium text-[#908fa0] dark:text-[#4f4d5e] mt-[5px] shrink-0 tracking-wider select-none"
            aria-hidden="true"
          >
            {ordinal}
          </span>

          <div className="flex-1 min-w-0">
            <h2 className="text-[19px] font-semibold tracking-tight leading-snug text-[#18171c] dark:text-[#f2f1f4] mb-0.5">
              {title}
            </h2>
            <p className="text-[13px] text-[#6d6b7c] dark:text-[#908fa0] leading-snug">
              {subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 mt-0.5 flex-wrap justify-end">
            <ul
              className="hidden xl:flex gap-1.5 list-none p-0 m-0"
              aria-label="Technologies"
            >
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="text-[10.5px] font-medium px-2.5 py-0.5 rounded-md bg-[#18171c] dark:bg-[#f2f1f4] text-white dark:text-[#18171c] tracking-wide"
                >
                  {tag}
                </li>
              ))}
            </ul>

            <a
              href={stackblitzUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={primaryBtn}
            >
              Open in StackBlitz
              <ExternalLinkIcon />
            </a>

            <button
              onClick={() => setIsFullscreen(true)}
              aria-label={`Open ${title} in full screen`}
              className={ghostBtn}
            >
              <ExpandIcon />
              Full screen
            </button>
          </div>
        </header>

        {/* Embed container
         * The SDK replaces this div's content with an <iframe>.
         * [&>iframe] targets the injected iframe so it always fills the box.
         * The spinner is shown until shouldEmbed becomes true (lazy load). */}
        <div className="h-[600px] rounded-xl border border-[#d1d0d8] dark:border-[#3c3a4a] overflow-hidden mb-5 shadow-sm">
          {shouldEmbed ? (
            <div
              ref={embedRef}
              className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0 [&>iframe]:block"
            />
          ) : (
            <Spinner />
          )}
        </div>

        {/* Description */}
        <footer className="pb-10">
          <h3 className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#908fa0] dark:text-[#4f4d5e] mb-3">
            What this demo covers
          </h3>
          <ul className="space-y-2 list-none p-0 m-0">
            {description.map((point, i) => (
              <li
                key={i}
                className="flex items-baseline gap-2.5 text-[13px] text-[#3c3a4a] dark:text-[#908fa0] leading-relaxed"
              >
                <span
                  className="w-[5px] h-[5px] rounded-full bg-[#5654a2] dark:bg-[#9e9bdb] shrink-0 mt-[5px]"
                  aria-hidden="true"
                />
                {point}
              </li>
            ))}
          </ul>
        </footer>
      </section>

      {/* Fullscreen portal
       * Rendered into document.body to escape any overflow:hidden ancestor.
       * The dark class is forwarded so Tailwind dark: variants work here. */}
      {isFullscreen &&
        createPortal(
          <div
            className={`fixed inset-0 z-[9000] flex flex-col ${theme === "dark" ? "dark" : ""} bg-white dark:bg-[#0f0e13]`}
            role="dialog"
            aria-modal
            aria-label={`${title} — full screen`}
          >
            <header className="flex items-center gap-3 px-5 h-[52px] shrink-0 bg-white dark:bg-[#1a1920] border-b border-[#e8e7ec] dark:border-[#2a2836]">
              <span className="text-[10.5px] font-mono font-medium text-[#908fa0] dark:text-[#4f4d5e] tracking-wider select-none">
                {ordinal}
              </span>
              <h2 className="flex-1 text-[15px] font-semibold tracking-tight truncate text-[#18171c] dark:text-[#f2f1f4] m-0">
                {title}
              </h2>
              <a
                href={stackblitzUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryBtn}
              >
                Open in StackBlitz
                <ExternalLinkIcon />
              </a>
              <button
                onClick={() => setIsFullscreen(false)}
                aria-label="Exit full screen"
                className={ghostBtn}
              >
                <CollapseIcon />
                Exit
              </button>
            </header>

            {/* Full-viewport SDK embed container */}
            <div
              ref={fsEmbedRef}
              className="flex-1 min-h-0 [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0 [&>iframe]:block"
            />
          </div>,
          document.body,
        )}
    </>
  );
}
