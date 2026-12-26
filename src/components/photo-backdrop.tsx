import Image from "next/image";

import silverMountain from "@/assets/silver-mountain.jpg";
import { cn } from "@/lib/utils";

/** 화면에 고정된 배경 사진이다. 여러 곳에 놓아도 같은 위치에 겹쳐 보인다. */
export function PhotoBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("inset-x-0 top-0 -z-10 h-lvh bg-background", className)}
    >
      <Image
        data-lens-backdrop
        src={silverMountain}
        alt=""
        preload
        sizes="max(100vw, 150vh)"
        className="size-full object-cover object-[65%_100%]"
      />
      <div className="absolute inset-0 bg-(--photo-scrim)" />
    </div>
  );
}
