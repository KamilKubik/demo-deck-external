"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { DemoSection, MoonIcon, SunIcon } from "./DemoSection";
import { MobileMenuButton, Sidebar, useSidebarState } from "./Sidebar";
import { DEMOS } from "../demos";
import type { ColorTheme } from "./types";

export function DemoDeck({ initialTheme = "light" as ColorTheme }) {
  const [theme, setTheme] = useState<ColorTheme>(initialTheme);
  const [activeId, setActiveId] = useState<string>(DEMOS[0].id);
  const mainRef = useRef<HTMLElement>(null);
  const sidebar = useSidebarState();

  // Scroll-spy — keep sidebar highlight in sync as the user scrolls
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { root: main, threshold: 0.15 },
    );

    main
      .querySelectorAll<HTMLElement>("[data-demo-section]")
      .forEach((s) => observer.observe(s));

    return () => observer.disconnect();
  }, []);

  const handleSelect = useCallback((id: string) => {
    setActiveId(id);
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === "light" ? "dark" : "light")),
    [],
  );

  return (
    <div
      className={[
        "flex flex-col h-screen overflow-hidden",
        "bg-[#f2f1f4] dark:bg-[#0f0e13] text-[#18171c] dark:text-[#f2f1f4]",
        theme === "dark" ? "dark" : "",
      ].join(" ")}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-5 h-[52px] shrink-0 bg-white dark:bg-[#1a1920] border-b border-[#e8e7ec] dark:border-[#2a2836]">
        <div className="flex items-center gap-3">
          <svg
            width="28"
            height="28"
            viewBox="0 0 78 78"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Highcharts"
            className="shrink-0"
          >
            <polygon
              points="41.539,0 30.315,26.21 15.567,60.651 49.859,46.165 68.023,38.493"
              fill="#8087E8"
            />
            <polygon
              points="47.258,31.73 49.86,46.165 68.024,38.493"
              fill="#30426B"
            />
            <polygon
              points="41.539,0 47.258,31.731 68.023,38.493"
              fill="#6699A1"
            />
            <polygon
              points="47.258,31.73 68.024,38.493 30.316,26.209 15.567,60.651 49.86,46.165"
              fill="#78758C"
            />
            <polygon
              points="15.567,60.651 30.315,26.21 0,16.335"
              fill="#A3EDBA"
            />
            <polygon
              points="49.86,46.165 53.186,64.61 68.024,38.493"
              fill="#6699A1"
            />
            <polygon
              points="41.539,0 30.315,26.21 47.258,31.731"
              fill="#8087E8"
            />
          </svg>

          <span className="text-[14px] font-semibold tracking-tight text-[#18171c] dark:text-[#f2f1f4]">
            Highcharts React
          </span>

          <span
            className={[
              "hidden sm:inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-md",
              "bg-[#e1e0f4] text-[#5654a2] border border-[#c3c1ea]",
              "dark:bg-[#1e1b36] dark:text-[#9e9bdb] dark:border-[#302e6a]",
            ].join(" ")}
          >
            React Summit 2026
          </span>
        </div>

        <div className="flex items-center gap-2">
          <MobileMenuButton
            isOpen={sidebar.isMobileOpen}
            onToggle={sidebar.toggle}
          />

          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className={[
              "inline-flex items-center gap-1.5 text-[13px] font-medium",
              "px-3 py-[7px] rounded-lg cursor-pointer",
              "bg-white border border-[#d1d0d8] text-[#3c3a4a]",
              "hover:bg-[#f2f1f4] hover:border-[#b8b7c2] hover:text-[#18171c]",
              "dark:bg-[#2a2836] dark:border-[#3c3a4a] dark:text-[#b8b7c2]",
              "dark:hover:bg-[#332f42] dark:hover:border-[#4f4d5e] dark:hover:text-[#f2f1f4]",
              "transition-colors duration-150 focus-visible:outline-none",
              "focus-visible:ring-2 focus-visible:ring-[#5654a2] dark:focus-visible:ring-[#9e9bdb]",
            ].join(" ")}
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
            <span className="hidden sm:inline">
              {theme === "light" ? "Dark mode" : "Light mode"}
            </span>
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          demos={DEMOS}
          activeId={activeId}
          onSelect={handleSelect}
          isMobileOpen={sidebar.isMobileOpen}
          onMobileClose={sidebar.close}
        />

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto bg-white dark:bg-[#141220] [scrollbar-width:thin] [scrollbar-color:#d1d0d8_transparent]"
        >
          {DEMOS.map((demo, index) => (
            <DemoSection key={demo.id} {...demo} theme={theme} index={index} />
          ))}
        </main>
      </div>
    </div>
  );
}
