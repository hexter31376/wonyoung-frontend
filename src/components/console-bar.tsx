import { ConsoleSearch } from "@/components/console-search";
import { LensCanvas } from "@/components/glass/lens-canvas";
import { PhotoBackdrop } from "@/components/photo-backdrop";
import { ThemeToggle } from "@/components/theme-toggle";

export function ConsoleBar() {
  return (
    <header
      data-lens-scene
      className="sticky top-0 z-20 isolate overflow-clip border-b text-foreground"
    >
      <PhotoBackdrop className="absolute" />
      <LensCanvas followPointer />
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-3 px-4 sm:gap-8 sm:px-6">
        <span translate="no" className="text-xl font-semibold tracking-tight">
          wonyoung
        </span>
        <ConsoleSearch />
        <ThemeToggle />
      </div>
    </header>
  );
}
