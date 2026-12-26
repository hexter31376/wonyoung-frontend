"use client";

import { Moon, Sun } from "lucide-react";

import { toggleTheme } from "@/lib/theme";

export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-lens-panel="clear"
      aria-label="화이트 블랙 테마 전환"
      title="화이트 블랙 테마 전환"
      className="ml-auto grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full bg-foreground/8 inset-ring inset-ring-foreground/30 outline-offset-2 outline-foreground focus-visible:outline-2 in-data-[lens=on]:bg-transparent in-data-[lens=on]:inset-ring-0 [@media(prefers-reduced-transparency:reduce)]:bg-card! [@media(prefers-reduced-transparency:reduce)]:inset-ring!"
    >
      <Moon aria-hidden="true" className="size-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-5 dark:block" />
    </button>
  );
}
