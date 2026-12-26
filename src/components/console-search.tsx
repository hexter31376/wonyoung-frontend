"use client";

import { useEffect, useRef, useState } from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Search } from "lucide-react";

import { destinations, type Destination } from "@/lib/services";

function matches(item: Destination, query: string) {
  return `${item.name} ${item.description} ${item.keywords}`
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

export function ConsoleSearch() {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTyping(event.target)
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <Autocomplete.Root
      items={destinations}
      filter={matches}
      itemToStringValue={(item) => item.name}
      value={query}
      onValueChange={(value, { reason }) =>
        setQuery(reason === "item-press" ? "" : value)
      }
      autoHighlight
      openOnInputClick
    >
      <div
        ref={barRef}
        role="search"
        data-lens-panel="clear"
        className="relative h-11 min-w-0 flex-1 rounded-full bg-foreground/8 inset-ring inset-ring-foreground/30 outline-offset-2 outline-foreground focus-within:outline-2 in-data-[lens=on]:bg-transparent in-data-[lens=on]:inset-ring-0 sm:max-w-xl [@media(prefers-reduced-transparency:reduce)]:bg-card! [@media(prefers-reduced-transparency:reduce)]:inset-ring!"
      >
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2"
        />
        <Autocomplete.Input
          ref={inputRef}
          type="search"
          name="search"
          aria-label="서비스, 서버 검색"
          placeholder="검색…"
          spellCheck={false}
          className="absolute inset-0 size-full rounded-full bg-transparent pr-4 pl-11 text-base text-foreground outline-none placeholder:text-foreground/80 sm:pr-14 [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 hidden size-6 -translate-y-1/2 place-items-center rounded-md border border-foreground/50 font-sans text-xs sm:grid"
        >
          /
        </kbd>
      </div>
      <Autocomplete.Portal>
        <Autocomplete.Positioner
          anchor={barRef}
          sideOffset={20}
          collisionPadding={16}
          className="z-30 w-(--anchor-width) min-w-72 outline-none"
        >
          <Autocomplete.Popup className="glass max-h-(--available-height) overflow-y-auto overscroll-contain rounded-2xl p-2">
            <Autocomplete.Empty className="px-3 py-4 text-sm empty:hidden">
              검색 결과가 없습니다.
            </Autocomplete.Empty>
            <Autocomplete.List className="empty:hidden">
              {(item: Destination) => (
                <Autocomplete.Item
                  key={item.id}
                  value={item}
                  onClick={() => {
                    window.location.hash = item.id;
                  }}
                  className="flex cursor-default items-center gap-3 rounded-xl px-3 py-2.5 outline-none data-highlighted:bg-(--glass-foreground)/10"
                >
                  <item.icon aria-hidden="true" className="size-5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-medium">{item.name}</span>
                    <span className="block text-sm">{item.description}</span>
                  </span>
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}
