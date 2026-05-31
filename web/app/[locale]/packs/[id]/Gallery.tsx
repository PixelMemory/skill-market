"use client";

import { useState } from "react";
import type { PackMediaItem } from "@/lib/packs";
import { getDict, type Locale } from "@/lib/i18n";

/**
 * App-Store-style media gallery: a horizontal scroll row of screenshots /
 * diagrams / preview clips, each click-to-enlarge in a lightbox. Images render
 * as <img> (GIFs animate); .mp4/.webm render as muted autoplay previews.
 */
export default function Gallery({
  items,
  packName,
  locale,
}: {
  items: PackMediaItem[];
  packName: string;
  locale: Locale;
}) {
  const t = getDict(locale);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x -mx-1 px-1">
        {items.map((it, i) => (
          <figure key={it.src} className="snap-start shrink-0 w-[280px] sm:w-[340px]">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="block w-full rounded-lg border border-stone-200 overflow-hidden bg-stone-100 hover:border-stone-400 transition-colors"
              aria-label={t.gallery.enlarge(
                it.caption ?? t.gallery.media(packName, i + 1),
              )}
            >
              {it.type === "video" ? (
                <video
                  src={it.src}
                  className="w-full h-auto block"
                  muted
                  loop
                  playsInline
                  autoPlay
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={it.src}
                  alt={it.caption ?? t.gallery.screenshot(packName, i + 1)}
                  className="w-full h-auto block"
                  loading="lazy"
                />
              )}
            </button>
            {it.caption && (
              <figcaption className="mt-2 text-xs text-stone-500 leading-snug">
                {it.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {open !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setOpen(null)}
            className="absolute top-4 right-5 text-white/70 hover:text-white text-3xl leading-none"
            aria-label={t.gallery.close}
          >
            ×
          </button>
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            {items[open].type === "video" ? (
              <video
                src={items[open].src}
                className="w-full max-h-[85vh] rounded-lg"
                controls
                autoPlay
                loop
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={items[open].src}
                alt={items[open].caption ?? packName}
                className="w-full max-h-[85vh] object-contain rounded-lg"
              />
            )}
            {items[open].caption && (
              <p className="mt-3 text-sm text-stone-200 text-center">
                {items[open].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
