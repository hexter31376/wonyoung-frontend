"use client";

import { useEffect, useRef } from "react";

import {
  createLensRenderer,
  type LensPanel,
} from "@/components/glass/lens-renderer";
import { drawLensBackdrop, readColor } from "@/components/glass/lens-texture";
import { subscribeTheme } from "@/lib/theme";

const MAX_CANVAS_SIZE = 4096;

function measurePanel(
  panel: HTMLElement,
  origin: DOMRect,
  tintAmount: number,
): LensPanel {
  const box = panel.getBoundingClientRect();
  const surface = panel.dataset.lensPanel === "surface";
  return {
    x: box.left - origin.left,
    y: box.top - origin.top,
    width: box.width,
    height: box.height,
    radius: parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0,
    tintAmount: surface ? tintAmount : 0,
    blur: surface ? 1 : 0,
  };
}

/**
 * 가장 가까운 data-lens-scene 전체를 덮는 캔버스 하나에,
 * 그 안의 모든 data-lens-panel을 렌즈로 그린다.
 * data-lens-backdrop 사진을 굴절시키고, 그릴 수 있을 때만 장면에 data-lens="on"을 표시한다.
 */
export function LensCanvas({ followPointer = false }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = canvas?.closest<HTMLElement>("[data-lens-scene]");
    const backdrop = scene?.querySelector<HTMLImageElement>(
      "img[data-lens-backdrop]",
    );
    if (!canvas || !scene || !backdrop) return;
    const lens = createLensRenderer(canvas);
    if (!lens) return;

    const panels = Array.from(
      scene.querySelectorAll<HTMLElement>("[data-lens-panel]"),
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let revision = 0;
    let lost = false;

    let scrollFrame = 0;

    function measureOrigin() {
      if (!canvas || !backdrop) return { x: 0, y: 0 };
      const canvasBox = canvas.getBoundingClientRect();
      const backdropBox = backdrop.getBoundingClientRect();
      return {
        x: canvasBox.left - backdropBox.left,
        y: backdropBox.bottom - canvasBox.bottom,
      };
    }

    async function refresh() {
      if (!canvas || !scene || !backdrop || !lens || lost) return;
      const request = ++revision;
      const deviceRatio = Math.min(window.devicePixelRatio || 1, 2);
      const drawn = await drawLensBackdrop(backdrop, deviceRatio).catch(
        () => null,
      );
      if (request !== revision || !drawn) return;
      const box = canvas.getBoundingClientRect();
      const tintAmount = parseFloat(
        getComputedStyle(scene).getPropertyValue("--lens-tint-amount"),
      );
      lens.setBackdrop(drawn.sharp, drawn.soft);
      lens.paint({
        width: box.width,
        height: box.height,
        pixelRatio: Math.min(
          deviceRatio,
          MAX_CANVAS_SIZE / Math.max(box.width, box.height, 1),
        ),
        backdropWidth: drawn.width,
        backdropHeight: drawn.height,
        origin: measureOrigin(),
        panels: panels.map((panel) => measurePanel(panel, box, tintAmount)),
        rim: readColor("--lens-rim"),
        tint: readColor("--card"),
      });
      scene.dataset.lens = "on";
    }

    function followScroll() {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        if (!lost) lens?.moveOver(measureOrigin());
      });
    }

    function moveLight(event: PointerEvent) {
      if (!lens || lost || reducedMotion.matches) return;
      const box = panels[0]?.getBoundingClientRect();
      if (!box) return;
      lens.lightFrom(
        (event.clientX - box.left - box.width / 2) / box.width,
        (box.top + box.height / 2 - event.clientY) / box.height,
      );
    }

    function stop() {
      lost = true;
      revision += 1;
      if (scene) delete scene.dataset.lens;
    }

    const observer = new ResizeObserver(refresh);
    observer.observe(scene);
    observer.observe(backdrop);
    panels.forEach((panel) => observer.observe(panel));
    const unsubscribeTheme = subscribeTheme(refresh);
    canvas.addEventListener("webglcontextlost", stop);
    backdrop.addEventListener("load", refresh);
    window.addEventListener("scroll", followScroll, { passive: true });
    if (followPointer) scene.addEventListener("pointermove", moveLight);

    return () => {
      revision += 1;
      observer.disconnect();
      unsubscribeTheme();
      canvas.removeEventListener("webglcontextlost", stop);
      backdrop.removeEventListener("load", refresh);
      window.removeEventListener("scroll", followScroll);
      cancelAnimationFrame(scrollFrame);
      scene.removeEventListener("pointermove", moveLight);
      lens.dispose();
      delete scene.dataset.lens;
    };
  }, [followPointer]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none invisible absolute inset-0 -z-10 size-full in-data-[lens=on]:visible [@media(prefers-reduced-transparency:reduce)]:hidden"
    />
  );
}
