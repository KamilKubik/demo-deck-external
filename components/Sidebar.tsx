"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { DemoMeta } from "./types";

const HamburgerIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

interface NavItemProps {
  demo: DemoMeta;
  index: number;
  isActive: boolean;
  onClick: (id: string) => void;
}

function NavItem({ demo, index, isActive, onClick }: NavItemProps) {
  return (
    <li>
      <button
        onClick={() => onClick(demo.id)}
        aria-current={isActive ? "page" : undefined}
        className={[
          "flex items-center gap-2.5 w-full pl-5 pr-4 py-2 text-left",
          "border-r-[2.5px] text-[13px]",
          "transition-all duration-150 cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset",
          "focus-visible:ring-[#5654a2] dark:focus-visible:ring-[#9e9bdb]",
          isActive
            ? "bg-[#f0eff9] dark:bg-[#1e1b36] text-[#5654a2] dark:text-[#9e9bdb] border-r-[#5654a2] dark:border-r-[#9e9bdb] font-semibold"
            : "bg-transparent text-[#3c3a4a] dark:text-[#908fa0] border-r-transparent hover:bg-[#f2f1f4] dark:hover:bg-[#231f30] hover:text-[#18171c] dark:hover:text-[#f2f1f4] font-medium",
        ].join(" ")}
      >
        <span
          className={[
            "text-[10px] font-mono min-w-[18px] shrink-0 tracking-wider",
            isActive
              ? "text-[#5654a2] dark:text-[#9e9bdb]"
              : "text-[#b8b7c2] dark:text-[#4f4d5e]",
          ].join(" ")}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="truncate leading-snug">{demo.title}</span>
      </button>
    </li>
  );
}

interface SidebarProps {
  demos: readonly DemoMeta[];
  activeId: string;
  onSelect: (id: string) => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  demos,
  activeId,
  onSelect,
  isMobileOpen,
  onMobileClose,
}: SidebarProps) {
  const handleSelect = useCallback(
    (id: string) => {
      onSelect(id);
      onMobileClose();
    },
    [onSelect, onMobileClose],
  );

  useEffect(() => {
    if (!isMobileOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onMobileClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isMobileOpen, onMobileClose]);

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  const navList = (
    <nav aria-label="Demo navigation">
      <ul className="list-none p-0 m-0 py-2">
        {demos.map((demo, i) => (
          <NavItem
            key={demo.id}
            demo={demo}
            index={i}
            isActive={activeId === demo.id}
            onClick={handleSelect}
          />
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      <aside
        className="hidden md:block w-[216px] shrink-0 bg-white dark:bg-[#1a1920] border-r border-[#e8e7ec] dark:border-[#2a2836] overflow-y-auto sticky top-0 h-screen self-start [scrollbar-width:thin]"
        aria-label="Demo list"
      >
        {navList}
      </aside>

      {isMobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#18171c]/50 z-[199] md:hidden backdrop-blur-[2px]"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            className="fixed top-0 left-0 bottom-0 w-[280px] z-[200] md:hidden bg-white dark:bg-[#1a1920] border-r border-[#e8e7ec] dark:border-[#2a2836] overflow-y-auto shadow-xl"
            role="dialog"
            aria-label="Demo navigation"
            aria-modal
          >
            {navList}
          </div>
        </>
      )}
    </>
  );
}

export interface SidebarState {
  isMobileOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export function useSidebarState(): SidebarState {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  return {
    isMobileOpen,
    open: useCallback(() => setIsMobileOpen(true), []),
    close: useCallback(() => setIsMobileOpen(false), []),
    toggle: useCallback(() => setIsMobileOpen((v) => !v), []),
  };
}

interface MobileMenuButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function MobileMenuButton({ isOpen, onToggle }: MobileMenuButtonProps) {
  return (
    <button
      className="md:hidden flex items-center justify-center w-9 h-9 shrink-0 rounded-lg border border-[#d1d0d8] dark:border-[#3c3a4a] bg-white dark:bg-[#2a2836] text-[#3c3a4a] dark:text-[#b8b7c2] hover:bg-[#f2f1f4] dark:hover:bg-[#332f42] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5654a2]"
      onClick={onToggle}
      aria-label={isOpen ? "Close navigation" : "Open navigation"}
      aria-expanded={isOpen}
      aria-controls="mobile-nav-drawer"
    >
      {isOpen ? <CloseIcon /> : <HamburgerIcon />}
    </button>
  );
}
